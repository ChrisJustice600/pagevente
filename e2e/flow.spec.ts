import { test, expect, type Page } from "@playwright/test";

process.loadEnvFile(".env.local");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD!;

const randomPhone = () => `22507${Math.floor(10_000_000 + Math.random() * 89_999_999)}`;

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Mot de passe").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL("**/admin");
}

test("COD purchase: sales page → order → confirmation → visible in backoffice", async ({ page }) => {
  const phone = randomPhone();
  const name = `E2E Client ${phone.slice(-4)}`;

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

  await login(page);
  await page.goto(`/admin/commandes?q=${phone}`);
  const row = page.getByRole("row").filter({ hasText: name });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("34 900 FCFA");
  await expect(row).toContainText("e2e");
});

test("admin is protected and every backoffice page renders", async ({ page }) => {
  await page.goto("/admin/commandes");
  await expect(page).toHaveURL(/\/admin\/login$/);

  await login(page);
  for (const path of ["/admin", "/admin/commandes", "/admin/produits", "/admin/clients", "/admin/livraisons", "/admin/campagnes"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.locator("h1").first(), path).toBeVisible();
    await expect(page.getByText("Une erreur est survenue"), path).toHaveCount(0);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `e2e/screens/${test.info().project.name}${path.replaceAll("/", "_")}.png`, fullPage: true });
  }
});

test("short link counts the click and redirects with UTM params", async ({ request }) => {
  const res = await request.get("/l/meta-dec", { maxRedirects: 0 });
  expect(res.status()).toBe(302);
  const location = res.headers()["location"];
  expect(location).toMatch(/^\/\?/);
  expect(location).toContain("utm_campaign=freshblend_dec");
  expect((await request.get("/l/nope-404", { maxRedirects: 0 })).status()).toBe(404);
});

test("sales page screenshot", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `e2e/screens/${test.info().project.name}_sales.png`, fullPage: true });
});
