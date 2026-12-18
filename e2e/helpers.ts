import { readFileSync, existsSync } from "node:fs";
import { expect, type Page } from "@playwright/test";

process.loadEnvFile(".env.local");
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD!;
export const ADMIN_STATE = "e2e/.auth/admin.json";

export const randomPhone = () => `22507${Math.floor(10_000_000 + Math.random() * 89_999_999)}`;
export const randomEmail = (tag: string) => `e2e-${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

export async function adminLogin(page: Page, password = ADMIN_PASSWORD) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

/** Latest magic link the app "sent" to this address (dev outbox written by src/lib/mail.ts). */
export async function readMagicLink(email: string): Promise<string> {
  let link = "";
  await expect.poll(() => {
    if (!existsSync(".mail-outbox.log")) return "";
    const mails = readFileSync(".mail-outbox.log", "utf8").trim().split("\n").map((l) => JSON.parse(l));
    const mail = mails.reverse().find((m) => m.to === email);
    link = mail?.text.match(/https?:\/\/\S+/)?.[0] ?? "";
    return link;
  }, { message: `magic link for ${email}` }).not.toBe("");
  return link;
}

/** Sales page → order modal → confirmation page. Returns the order number shown on confirmation. */
export async function placeOrder(page: Page, name: string, phone: string) {
  await page.goto("/?utm_source=e2e&utm_campaign=e2e_run");
  await expect(page.getByText("19 900 FCFA").first()).toBeVisible();

  await page.getByRole("button", { name: "Augmenter la quantité" }).first().click();
  await expect(page.getByText("34 900 FCFA").first()).toBeVisible(); // bundle price for 2

  await page.getByRole("button", { name: /Commander maintenant/ }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("34 900 FCFA")).toBeVisible();

  // invalid phone: error shown, typed values kept
  await dialog.getByLabel("Nom complet").fill(name);
  await dialog.getByLabel("Téléphone / WhatsApp").fill("12");
  await dialog.getByLabel(/Ville/).fill("Abidjan, Cocody Angré");
  await dialog.getByRole("button", { name: /Confirmer/ }).click();
  await expect(dialog.getByRole("alert").first()).toBeVisible();
  await expect(dialog.getByLabel("Nom complet")).toHaveValue(name);

  await dialog.getByLabel("Téléphone / WhatsApp").fill(phone);
  await dialog.getByRole("button", { name: /Confirmer/ }).click();
  await page.waitForURL("**/commande/**");
  await expect(page.getByText("34 900 FCFA").first()).toBeVisible();
  await expect(page.getByText(name.split(" ")[0]).first()).toBeVisible();
  return (await page.getByText(/AF-\d+/).first().textContent())!.match(/AF-\d+/)![0];
}
