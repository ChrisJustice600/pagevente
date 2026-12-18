import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;

// `npm run e2e` builds and starts the app against DATABASE_URL (.env.local), unless a server already runs on :3000.
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1, // one shared database and auth rate limits: run serially
  // reduced motion: the CTA pulses forever otherwise, so Playwright never sees it as "stable"
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure", contextOptions: { reducedMotion: "reduce" } },
  webServer: {
    command: "npm run build && npm start",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 300_000,
    env: {
      MAIL_DEV_OUTBOX: "1", // magic links go to .mail-outbox.log, where the tests read them
      // Fake Google app: enough to check the redirect to Google, never completes a sign-in.
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "e2e-google-client-id",
      GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? "e2e-google-client-secret",
    },
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    { name: "mobile", dependencies: ["setup"], use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "desktop", dependencies: ["setup"], use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
  ],
});
