import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { sendMail } from "@/lib/mail";

const google = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  ? { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }
  : null;
/** Shown on the sign-in page only when Google credentials are configured. */
export const googleEnabled = google !== null;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
  }),
  // Password sign-in is for admins only, and they are created by `npm run db:seed`.
  // Customers sign up through a magic link or Google and always get role "customer".
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
  socialProviders: google ? { google } : {},
  user: { additionalFields: { role: { type: "string", defaultValue: "customer", input: false } } },
  // shortcut: in-memory limiter, per instance; use storage: "database" when running several instances
  rateLimit: { enabled: true, window: 60, max: 100, customRules: { "/sign-in/email": { window: 60, max: 5 } } },
  // The rate limiter keys on client IP. In production set AUTH_IP_HEADERS to a header your proxy
  // overwrites (e.g. "cf-connecting-ip" or "x-real-ip"); the default x-forwarded-for can be spoofed.
  advanced: process.env.AUTH_IP_HEADERS
    ? { ipAddress: { ipAddressHeaders: process.env.AUTH_IP_HEADERS.split(",").map((h) => h.trim()) } }
    : undefined,
  plugins: [
    magicLink({
      storeToken: "hashed",
      sendMagicLink: async ({ email, url }) => {
        await sendMail({
          to: email,
          subject: "Votre lien de connexion",
          text: `Bonjour,\n\nCliquez sur ce lien pour vous connecter (valable 5 minutes) :\n${url}\n\nSi vous n'avez rien demandé, ignorez cet email.`,
          html: `<p>Bonjour,</p><p><a href="${url}">Se connecter</a> (lien valable 5 minutes).</p><p>Si vous n'avez rien demandé, ignorez cet email.</p>`,
        });
      },
    }),
    nextCookies(), // must stay last
  ],
});

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/** Data-access guard: every admin page and Server Action calls this. Customers are sent to their account. */
export const requireAdmin = cache(async () => {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  if (s.user.role !== "admin") redirect("/compte");
  return { id: s.user.id, name: s.user.name, email: s.user.email };
});

/** Guard for the customer area: any signed-in user. */
export const requireUser = cache(async () => {
  const s = await getSession();
  if (!s) redirect("/connexion");
  return { id: s.user.id, name: s.user.name, email: s.user.email, role: s.user.role };
});
