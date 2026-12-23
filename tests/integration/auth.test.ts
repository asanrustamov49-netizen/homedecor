import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  GET as getProfile,
  PATCH as patchProfile,
} from "@/app/api/v1/account/profile/route";
import { POST as demo } from "@/app/api/v1/auth/demo/route";
import { POST as login } from "@/app/api/v1/auth/login/route";
import { POST as logout } from "@/app/api/v1/auth/logout/route";
import { GET as me } from "@/app/api/v1/auth/me/route";
import { POST as forgot } from "@/app/api/v1/auth/password/forgot/route";
import { POST as reset } from "@/app/api/v1/auth/password/reset/route";
import { POST as register } from "@/app/api/v1/auth/register/route";
import { closePool, query } from "@/lib/db";
import type { EmailMessage } from "@/lib/email";
import { getServerEnv } from "@/lib/env/server";
import { resetDatabase } from "./helpers";
import {
  clearCookies,
  finishScheduled,
  jsonRequest,
  rememberCookies,
} from "./request-mocks";

const outbox = vi.hoisted(() => [] as EmailMessage[]);

vi.mock("@/lib/email", () => ({
  getEmailTransport: () => async (message: EmailMessage) => {
    outbox.push(message);
  },
}));

const aida = {
  name: "Аида",
  email: "aida@example.com",
  password: "correct horse",
};

const send = (
  handler: (request: Request, context: unknown) => Promise<Response>,
  body?: unknown,
  headers?: Record<string, string>,
) => handler(jsonRequest("POST", "/api/v1/test", body, headers), undefined);

const currentUser = () => me(jsonRequest("GET", "/api/v1/auth/me"), undefined);

async function errorCode(response: Response) {
  return (await response.json()).error.code;
}

beforeEach(async () => {
  await resetDatabase();
  clearCookies();
  outbox.length = 0;
});

afterAll(closePool);

describe("registration", () => {
  it("signs in a new customer and hides the password hash", async () => {
    const response = await send(register, { ...aida, role: "admin" });
    const user = await response.json();

    expect(response.status).toBe(201);
    expect(user).toEqual({
      id: 1,
      name: "Аида",
      email: "aida@example.com",
      phone: null,
      role: "customer",
    });
    expect(await (await currentUser()).json()).toEqual(user);
  });

  it("treats another letter case as the same email", async () => {
    await send(register, aida);
    const response = await send(register, {
      ...aida,
      email: " AIDA@Example.com ",
    });

    expect(response.status).toBe(409);
    expect(await errorCode(response)).toBe("email_taken");
  });

  it("reports weak input by field", async () => {
    const response = await send(register, {
      name: " ",
      email: "aida",
      password: "1234567",
    });

    expect((await response.json()).error.fields).toEqual({
      name: ["required"],
      email: ["email"],
      password: ["password_short"],
    });
  });
});

describe("login", () => {
  beforeEach(async () => {
    await send(register, aida);
    clearCookies();
  });

  it("opens a session and stores only the token hash", async () => {
    const response = await send(login, { ...aida, email: "Aida@example.com" });
    expect(response.status).toBe(200);
    expect((await currentUser()).status).toBe(200);

    const [session] = await query<{ size: number }>(
      "SELECT length(token_hash) AS size FROM sessions LIMIT 1",
    );
    expect(session.size).toBe(32);
  });

  it("answers the same for a wrong password and an unknown email", async () => {
    const wrong = await send(login, { ...aida, password: "wrong password" });
    const unknown = await send(login, { ...aida, email: "none@example.com" });

    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(await wrong.text()).toBe(await unknown.text());
  });

  it("stops guessing after ten attempts", async () => {
    const wrong = { ...aida, password: "wrong password" };
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await send(login, wrong)).status).toBe(401);
    }

    const response = await send(login, aida);
    expect(response.status).toBe(429);
    expect(await errorCode(response)).toBe("too_many_attempts");

    await query(
      "UPDATE login_attempts SET created_at = now() - interval '1 h'",
    );
    expect((await send(login, aida)).status).toBe(200);
  });

  it("limits one address that tries many emails", async () => {
    await query(
      `INSERT INTO login_attempts (action, email, ip)
       SELECT 'login', 'user' || n, '203.0.113.7' FROM generate_series(1, 50) n`,
    );
    const response = await send(login, aida, { "x-real-ip": "203.0.113.7" });
    expect(response.status).toBe(429);
  });

  it("rejects requests from another site or without an origin", async () => {
    const foreign = await send(login, aida, { origin: "https://evil.example" });
    const missing = await login(
      new Request("http://localhost/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify(aida),
      }),
      undefined,
    );

    expect(await errorCode(foreign)).toBe("invalid_origin");
    expect(missing.status).toBe(403);
  });
});

describe("session", () => {
  beforeEach(async () => {
    await send(register, aida);
  });

  it("cannot be used after logout", async () => {
    const restoreCookies = rememberCookies();
    expect((await send(logout)).status).toBe(204);
    expect((await currentUser()).status).toBe(401);

    restoreCookies();
    expect((await currentUser()).status).toBe(401);
  });

  it("expires", async () => {
    await query("UPDATE sessions SET expires_at = now()");
    expect((await currentUser()).status).toBe(401);
  });
});

describe("password reset", () => {
  const newPassword = "another horse";
  const askForLetter = async (email: string) => {
    const response = await send(forgot, { email, locale: "ky" });
    await finishScheduled();
    return response;
  };

  beforeEach(async () => {
    await send(register, aida);
  });

  it("sends a one-time link, changes the password and ends sessions", async () => {
    expect((await askForLetter(aida.email)).status).toBe(204);
    expect(outbox).toHaveLength(1);
    expect(outbox[0].to).toBe(aida.email);
    expect(outbox[0].text).toContain("/ky/reset-password#");

    const token = outbox[0].text.match(/#(\S+)/)?.[1];
    const body = { token, password: newPassword };
    expect((await send(reset, body)).status).toBe(204);
    expect((await currentUser()).status).toBe(401);
    expect((await send(login, aida)).status).toBe(401);
    expect((await send(login, { ...aida, password: newPassword })).status).toBe(
      200,
    );
    expect(await errorCode(await send(reset, body))).toBe(
      "invalid_reset_token",
    );
  });

  it("does not reveal an unknown email", async () => {
    expect((await askForLetter("none@example.com")).status).toBe(204);
    expect(outbox).toHaveLength(0);
  });

  it("rejects an expired link", async () => {
    await askForLetter(aida.email);
    await query("UPDATE password_reset_tokens SET expires_at = now()");
    const token = outbox[0].text.match(/#(\S+)/)?.[1];
    const response = await send(reset, { token, password: newPassword });
    expect(response.status).toBe(400);
  });
});

describe("profile", () => {
  const patch = (body: unknown) =>
    patchProfile(jsonRequest("PATCH", "/api/v1/account/profile", body), {});

  it("is closed for a guest", async () => {
    const response = await getProfile(jsonRequest("GET", "/"), {});
    expect(response.status).toBe(401);
    expect((await patch({ name: "Гость", phone: "" })).status).toBe(401);
  });

  it("changes the name and phone but not the role or email", async () => {
    await send(register, aida);
    const response = await patch({
      name: "Аида К.",
      phone: "0555 123 456",
      role: "admin",
      email: "other@example.com",
    });

    expect(await response.json()).toMatchObject({
      name: "Аида К.",
      phone: "+996555123456",
      role: "customer",
      email: "aida@example.com",
    });
    expect(
      await (await patch({ name: "Аида", phone: "" })).json(),
    ).toMatchObject({ phone: null });
  });
});

describe("demo sign-in", () => {
  // Environment variables are read once, so the switch itself is replaced.
  // The developer may have switched it on in .env.local.
  beforeEach(() => {
    getServerEnv().DEMO_LOGIN = undefined;
  });

  it("does not exist until it is switched on", async () => {
    const response = await send(demo, { role: "admin" });
    expect(response.status).toBe(404);
    expect(await query("SELECT id FROM users")).toEqual([]);
  });

  it("opens the shared account of the chosen role", async () => {
    getServerEnv().DEMO_LOGIN = "true";
    try {
      expect((await send(demo, { role: "owner" })).status).toBe(400);
      for (const role of ["customer", "admin", "admin"]) {
        expect((await send(demo, { role })).status).toBe(200);
        expect(await (await currentUser()).json()).toMatchObject({ role });
      }
      expect(await query("SELECT id FROM users")).toHaveLength(2);
    } finally {
      getServerEnv().DEMO_LOGIN = undefined;
    }
  });
});
