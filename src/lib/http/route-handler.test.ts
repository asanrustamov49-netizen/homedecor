import { afterEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AppError } from "./app-error";
import { readJson, routeHandler } from "./route-handler";

const bodySchema = z.object({ address: z.object({ city: z.string() }) });

function post(body: string) {
  return new Request("http://localhost/api/v1/test", {
    method: "POST",
    body,
    headers: { origin: "http://localhost" },
  });
}

const echo = routeHandler(async (request) =>
  Response.json(await readJson(request, bodySchema)),
);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("routeHandler", () => {
  it("passes a successful response through", async () => {
    const body = { address: { city: "Бишкек" } };
    const response = await echo(post(JSON.stringify(body)), undefined);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(body);
  });

  it("returns an expected error with its code and status", async () => {
    const handler = routeHandler(async () => {
      throw new AppError("out_of_stock", 409, "Товара нет в наличии");
    });
    const response = await handler(post(""), undefined);

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: { code: "out_of_stock", message: "Товара нет в наличии" },
    });
  });

  it("reports the invalid field by its path", async () => {
    const response = await echo(post('{"address":{}}'), undefined);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("validation_error");
    expect(Object.keys(body.error.fields)).toEqual(["address.city"]);
  });

  it("rejects a body that is not JSON", async () => {
    const response = await echo(post("{"), undefined);

    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("invalid_json");
  });

  it("hides the details of an unexpected error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const handler = routeHandler(async () => {
      throw Object.assign(new Error("SELECT secret FROM users"), {
        detail: "Key (email)=(a@b.kg) already exists.",
      });
    });
    const response = await handler(post(""), undefined);

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("SELECT");
    expect(JSON.stringify(log.mock.calls)).not.toContain("a@b.kg");
  });

  it("does not turn a Next.js redirect into an error response", async () => {
    const handler = routeHandler(async () => redirect("/ru"));

    await expect(handler(post(""), undefined)).rejects.toMatchObject({
      digest: expect.stringContaining("NEXT_REDIRECT"),
    });
  });
});
