import { test, expect } from "@playwright/test";
import { ADMIN_STATE, placeOrder, randomPhone } from "./helpers";

test("COD purchase: sales page → order → confirmation → visible in backoffice", async ({ page, browser }) => {
  const phone = randomPhone();
  const name = `E2E Client ${phone.slice(-4)}`;
  await placeOrder(page, name, phone);

  const admin = await browser.newPage({ storageState: ADMIN_STATE });
  await admin.goto(`/admin/commandes?q=${phone}`);
  const row = admin.getByRole("row").filter({ hasText: name });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("34 900 FCFA");
  await expect(row).toContainText("e2e");
  await admin.close();
});

test.describe("backoffice", () => {
  test.use({ storageState: ADMIN_STATE });

  test("every backoffice page renders", async ({ page }) => {
    for (const path of ["/admin", "/admin/commandes", "/admin/produits", "/admin/clients", "/admin/livraisons", "/admin/campagnes"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page.locator("h1").first(), path).toBeVisible();
      await expect(page.getByText("Une erreur est survenue"), path).toHaveCount(0);
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `e2e/screens/${test.info().project.name}${path.replaceAll("/", "_")}.png`, fullPage: true });
    }
  });

  test("CSV export is served to the admin", async ({ page }) => {
    const res = await page.request.get("/admin/commandes/export");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/csv");
  });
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
