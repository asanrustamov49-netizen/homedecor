import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getServerEnv } from "@/lib/env/server";
import { AppError } from "@/lib/http/app-error";

export type EmailMessage = { to: string; subject: string; text: string };
type Transport = (message: EmailMessage) => Promise<void>;

const LOCAL_MAILBOX = path.join("node_modules", ".cache", "homedecor-mail");

/** Keeps the letter on this computer: nothing is sent. */
async function saveLocally(message: EmailMessage): Promise<void> {
  const file = path.join(LOCAL_MAILBOX, `${Date.now()}.json`);
  await mkdir(LOCAL_MAILBOX, { recursive: true });
  await writeFile(file, JSON.stringify(message, null, 2));
}

function resendTransport(apiKey: string, from: string): Transport {
  return async (message) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "homedecor/1.0",
      },
      body: JSON.stringify({ from, ...message, to: [message.to] }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`Email provider answered ${response.status}`);
    }
  };
}

/** Throws when production has no way to deliver a letter. */
export function getEmailTransport(): Transport {
  const { EMAIL_TRANSPORT, RESEND_API_KEY, EMAIL_FROM } = getServerEnv();

  if (EMAIL_TRANSPORT !== "local" && RESEND_API_KEY && EMAIL_FROM) {
    return resendTransport(RESEND_API_KEY, EMAIL_FROM);
  }

  if (EMAIL_TRANSPORT === "local" || process.env.NODE_ENV !== "production") {
    return saveLocally;
  }

  throw new AppError("email_unavailable", 503, "Отправка писем не настроена");
}
