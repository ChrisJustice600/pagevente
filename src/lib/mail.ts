import "server-only";
import { appendFile } from "node:fs/promises";

/** Local outbox used when no email provider is configured (dev and e2e tests read it). */
export const DEV_OUTBOX = ".mail-outbox.log";

type Mail = { to: string; subject: string; text: string; html: string };

/** Sends through Resend when RESEND_API_KEY is set; otherwise, outside production, writes to the local outbox. */
export async function sendMail(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM ?? "Afrique Élite <onboarding@resend.dev>", ...mail }),
    });
    if (!res.ok) throw new Error(`email not sent (${res.status})`);
    return;
  }
  if (process.env.NODE_ENV === "production" && !process.env.MAIL_DEV_OUTBOX) {
    throw new Error("RESEND_API_KEY is not set: cannot send email");
  }
  console.log(`[mail] to=${mail.to} subject="${mail.subject}"\n${mail.text}`);
  await appendFile(DEV_OUTBOX, JSON.stringify({ to: mail.to, subject: mail.subject, text: mail.text, at: new Date().toISOString() }) + "\n");
}
