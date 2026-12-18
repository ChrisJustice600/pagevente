// Usage: npm run db:seed — idempotent: skips rows that already exist.
process.loadEnvFile(".env.local");

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as s from "../src/db/schema";

const client = postgres(process.env.DATABASE_URL!, { max: 1, fetch_types: false });
const db = drizzle(client, { schema: s });

async function main() {
  // Admin user — sign-up is disabled in the app, so create it through a seed-only auth instance.
  const email = process.env.ADMIN_EMAIL!, password = process.env.ADMIN_PASSWORD!;
  if (!email || !password || password.length < 10) throw new Error("ADMIN_EMAIL / ADMIN_PASSWORD (10+ chars) required");
  const existing = await db.select().from(s.user).where(eq(s.user.email, email));
  if (!existing.length) {
    const seedAuth = betterAuth({
      database: drizzleAdapter(db, { provider: "pg", schema: { user: s.user, session: s.session, account: s.account, verification: s.verification } }),
      emailAndPassword: { enabled: true, minPasswordLength: 10 },
    });
    await seedAuth.api.signUpEmail({ body: { email, password, name: "Boutique Abidjan" } });
    console.log("admin created:", email);
  }
  await db.update(s.user).set({ role: "admin" }).where(eq(s.user.email, email));

  let [product] = await db.select().from(s.products).where(eq(s.products.slug, "freshblend-pro"));
  if (!product) {
    [product] = await db.insert(s.products).values({
      slug: "freshblend-pro",
      name: "Mixeur Portable Sans Fil FreshBlend Pro",
      description: "Smoothies frais en 30 secondes, partout. Moteur turbo, charge USB-C, auto-nettoyant, sans BPA.",
      category: "Cuisine & Maison",
      basePrice: 19900,
      comparePrice: 32000,
      extraUnitPrice: 15900,
      colors: [
        { name: "Émeraude", swatch: "#0E5C4A" },
        { name: "Ivoire", swatch: "#FBF7F2" },
        { name: "Noir Mat", swatch: "#14110F" },
      ],
      capacities: [
        { name: "380 ml", priceDelta: 0 },
        { name: "450 ml", priceDelta: 0 },
        { name: "600 ml Pro", priceDelta: 0 },
      ],
      images: [
        { src: "/products/dca2fdf4ac6d.webp", alt: "Mixeur Portable Sans Fil FreshBlend Pro" },
        { src: "/products/102a2330c9fb.webp", alt: "Détail lames et fruits" },
        { src: "/products/cd25662d11ea.webp", alt: "Coloris disponibles" },
      ],
      paymentMode: "cod",
      whatsappNumber: "2250700000000",
      announcement: "Livraison GRATUITE à Abidjan & Dakar • Paiement à la livraison",
      stock: 120,
    }).returning();
    await db.insert(s.bundles).values([
      { productId: product.id, qty: 1, price: 19900, label: "1 mixeur" },
      { productId: product.id, qty: 2, price: 34900, label: "Pack Duo", popular: true },
      { productId: product.id, qty: 3, price: 47900, label: "Pack Famille" },
    ]);
    console.log("product seeded");
  }

  if (!(await db.select().from(s.couriers)).length) {
    await db.insert(s.couriers).values([
      { name: "Moussa Konaté", zone: "Abidjan • Cocody / Plateau", phone: "2250700000001" },
      { name: "Kader Ouédraogo", zone: "Abidjan • Yopougon", phone: "2250700000002" },
      { name: "Cheikh Diop", zone: "Dakar • Almadies / Mermoz", phone: "221770000003" },
      { name: "Paul Fotso", zone: "Douala • Bonapriso / Akwa", phone: "237600000004" },
    ]);
  }

  // Demo orders so the backoffice isn't empty (fictional customers, from the Stitch mockups).
  if (!(await db.select().from(s.orders)).length) {
    const demo = [
      { name: "Aïcha Touré", phone: "2250745128900", city: "Abidjan — Cocody Angré", country: "CI", color: "Émeraude", qty: 2, status: "a_confirmer", source: "meta" },
      { name: "Ibrahima Sarr", phone: "221773204419", city: "Dakar — Les Almadies", country: "SN", color: "Noir Mat", qty: 1, status: "en_livraison", source: "whatsapp" },
      { name: "Clarisse Mbarga", phone: "237699184210", city: "Douala — Bonapriso", country: "CM", color: "Ivoire", qty: 3, status: "nouvelle", source: "tiktok" },
      { name: "Fatou Ndiaye", phone: "221784120933", city: "Dakar — Mermoz", country: "SN", color: "Émeraude", qty: 1, status: "livree", source: "meta" },
      { name: "Seydou Traoré", phone: "22376142905", city: "Bamako — ACI 2000", country: "ML", color: "Noir Mat", qty: 1, status: "injoignable", source: "direct" },
    ] as const;
    const prices: Record<number, number> = { 1: 19900, 2: 34900, 3: 47900 };
    for (const [i, d] of demo.entries()) {
      const [c] = await db.insert(s.customers).values({ name: d.name, phone: d.phone, city: d.city, country: d.country }).returning();
      const [o] = await db.insert(s.orders).values({
        customerName: d.name, city: d.city,
        publicId: randomBytes(12).toString("base64url"),
        customerId: c.id, productId: product.id, color: d.color, capacity: "450 ml",
        qty: d.qty, total: prices[d.qty], status: d.status, source: d.source,
        createdAt: new Date(Date.now() - i * 86_400_000),
      }).returning();
      await db.insert(s.orderEvents).values({ orderId: o.id, label: `Commande reçue (${d.source})` });
    }
    console.log("demo orders seeded");
  }

  if (!(await db.select().from(s.campaigns)).length) {
    await db.insert(s.campaigns).values([
      { name: "Meta Ads — Décembre", slug: "meta-dec", source: "facebook", medium: "cpc", utm: { utm_campaign: "freshblend_dec" } },
      { name: "Statut WhatsApp", slug: "wa-statut", source: "whatsapp", medium: "status", utm: { utm_campaign: "freshblend_wa" } },
    ]);
  }
}

main().then(() => client.end()).catch(async (e) => { console.error(e); await client.end(); process.exit(1); });
