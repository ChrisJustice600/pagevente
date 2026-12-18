import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
  }),
  // No public sign-up: admins are created by `npm run db:seed`.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
  // shortcut: in-memory limiter, per instance; use storage: "database" when running several instances
  rateLimit: { enabled: true, window: 60, max: 100, customRules: { "/sign-in/email": { window: 60, max: 5 } } },
  // The rate limiter keys on client IP. In production set AUTH_IP_HEADERS to a header your proxy
  // overwrites (e.g. "cf-connecting-ip" or "x-real-ip"); the default x-forwarded-for can be spoofed.
  advanced: process.env.AUTH_IP_HEADERS
    ? { ipAddress: { ipAddressHeaders: process.env.AUTH_IP_HEADERS.split(",").map((h) => h.trim()) } }
    : undefined,
  plugins: [nextCookies()],
});

/** Data-access guard: every admin page and Server Action calls this. */
export const requireAdmin = cache(async () => {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) redirect("/admin/login");
  return { id: s.user.id, name: s.user.name, email: s.user.email };
});
