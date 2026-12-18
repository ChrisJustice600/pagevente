import { test as setup, expect } from "@playwright/test";
import { ADMIN_STATE, adminLogin } from "./helpers";

// Signs the admin in once; other tests reuse the session (sign-in is rate limited to 5/min).
setup("admin session", async ({ page }) => {
  await adminLogin(page);
  await page.waitForURL("**/admin");
  await expect(page.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();
  await page.context().storageState({ path: ADMIN_STATE });
});
