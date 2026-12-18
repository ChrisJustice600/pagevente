import { test, expect } from "@playwright/test";
import { adminLogin, placeOrder, randomEmail, randomPhone, readMagicLink } from "./helpers";

test.describe("admin authentication", () => {
  // Password sign-in is limited to 5/min per IP: run these on one device only.
  test.skip(({ isMobile }) => isMobile, "rate-limited endpoint: desktop only");

  test("wrong password is refused", async ({ page }) => {
    await adminLogin(page, "not-the-password-123");
    await expect(page.getByRole("main").getByRole("alert")).toContainText("Email ou mot de passe incorrect");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("sign in, then sign out closes the backoffice", async ({ page }) => {
    await adminLogin(page);
    await page.waitForURL("**/admin");
    await expect(page.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();
    await page.getByRole("button", { name: "Se déconnecter" }).first().click();
    await page.waitForURL("**/admin/login");
    await page.goto("/admin/commandes");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});

test("guests are sent to the right sign-in page", async ({ page, request }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/compte");
  await expect(page).toHaveURL(/\/connexion$/);
  const csv = await request.get("/admin/commandes/export", { maxRedirects: 0 });
  expect(csv.status()).toBe(307);
});

async function requestLink(page: import("@playwright/test").Page, email: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Recevoir un lien de connexion" }).click();
  await expect(page.getByRole("status")).toContainText(email);
  return readMagicLink(email);
}

test("customer: magic link sign-in, order linked to the account, no backoffice access", async ({ page, isMobile }) => {
  // Magic link endpoints are limited to 5/min per IP and this test uses 3: run it on one device only.
  test.skip(isMobile, "rate-limited endpoint: desktop only");
  const email = randomEmail(test.info().project.name);

  await page.goto("/");
  await page.getByRole("link", { name: "Mon compte" }).click();
  await expect(page).toHaveURL(/\/connexion$/);
  const link = await requestLink(page, email);
  await page.goto(link);
  await expect(page).toHaveURL(/\/compte$/);
  await expect(page.getByTestId("account-email")).toHaveText(email);
  await expect(page.getByText("Aucune commande pour l'instant")).toBeVisible();

  // A magic link works once.
  await page.context().clearCookies();
  await page.goto(link);
  await expect(page).toHaveURL(/\/connexion\?error=/);
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await page.goto("/connexion");
  await page.goto(await requestLink(page, email));
  await expect(page).toHaveURL(/\/compte$/);

  // Orders placed while signed in show up in the account.
  const number = await placeOrder(page, "Client Magic Link", randomPhone());
  await page.goto("/compte");
  await expect(page.getByRole("link", { name: new RegExp(number) })).toBeVisible();

  // A customer session must not open the backoffice, its pages or its export.
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/compte$/);
  await page.goto("/admin/commandes");
  await expect(page).toHaveURL(/\/compte$/);
  const csv = await page.request.get("/admin/commandes/export", { maxRedirects: 0 });
  expect(csv.status()).not.toBe(200);

  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await page.waitForURL("**/connexion");
  await page.goto("/compte");
  await expect(page).toHaveURL(/\/connexion$/);
});

test("customer: Google sign-in sends the user to Google", async ({ page }) => {
  await page.goto("/connexion");
  const google = page.getByRole("button", { name: "Continuer avec Google" });
  await page.getByLabel("Email").waitFor();
  test.skip(!(await google.isVisible()), "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not set on the server");
  await page.route("https://accounts.google.com/**", (route) => route.fulfill({ status: 200, body: "google" }));
  await google.click();
  await page.waitForURL(/accounts\.google\.com/);
  const url = new URL(page.url());
  expect(url.searchParams.get("client_id")).toBeTruthy();
  expect(url.searchParams.get("redirect_uri")).toBe("http://localhost:3000/api/auth/callback/google");
});
