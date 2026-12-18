"use server";

import { randomBytes } from "node:crypto";
import { and, count, eq, gt, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { customers, orderEvents, orders } from "@/db/schema";
import { getProductFresh, DEFAULT_SLUG } from "@/lib/catalog";
import { getSession } from "@/lib/auth";
import { computeTotal, MAX_QTY } from "@/lib/pricing";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

const OrderInput = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom complet").max(80),
  phone: z.string().trim()
    .transform((v) => v.replace(/[^\d]/g, "").replace(/^00/, ""))
    .pipe(z.string().min(8, "Numéro invalide").max(15, "Numéro invalide")),
  city: z.string().trim().min(2, "Indiquez votre ville et quartier").max(120),
  color: z.string().max(40),
  capacity: z.string().max(40),
  qty: z.coerce.number().int().min(1).max(MAX_QTY),
  idempotencyKey: z.uuid(),
  website: z.string().max(0).optional(), // honeypot: bots fill it
});

const MAX_ORDERS_PER_PHONE_PER_HOUR = 5;

type Field = "name" | "phone" | "city";
export type OrderState = {
  error?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  values?: Partial<Record<Field, string>>; // echoed back so a failed submit keeps what was typed
};

export async function createOrder(_prev: OrderState, formData: FormData): Promise<OrderState> {
  const raw = Object.fromEntries(formData);
  const values = { name: String(raw.name ?? ""), phone: String(raw.phone ?? ""), city: String(raw.city ?? "") };
  const parsed = OrderInput.safeParse(raw);
  if (!parsed.success) {
    const fe = z.flattenError(parsed.error).fieldErrors;
    if (fe.website) return { error: "Requête refusée." };
    return {
      error: "Vérifiez les champs en rouge.",
      fieldErrors: { name: fe.name?.[0], phone: fe.phone?.[0], city: fe.city?.[0] },
      values,
    };
  }
  const fail = (error: string): OrderState => ({ error, values });
  const input = parsed.data;

  const product = await getProductFresh(DEFAULT_SLUG);
  if (!product) return fail("Produit indisponible.");
  if (!product.colors.some((c) => c.name === input.color)) return fail("Couleur invalide.");

  let total: number;
  try {
    total = computeTotal(product, product.bundles, input.qty, input.capacity); // never trust a client price
  } catch {
    return fail("Sélection invalide.");
  }

  const utm: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const v = formData.get(k);
    if (typeof v === "string" && v) utm[k] = v.slice(0, 100);
  }

  // Same form submitted twice (double tap, retry): return the order it already created.
  const existing = await findByIdempotencyKey(input.idempotencyKey);
  if (existing) redirect(`/commande/${existing}`);

  // Existing customers are never modified from the public form; name/city are snapshotted on the order.
  await db.insert(customers).values({ name: input.name, phone: input.phone, city: input.city })
    .onConflictDoNothing({ target: customers.phone });
  const [customer] = await db.select({ id: customers.id }).from(customers).where(eq(customers.phone, input.phone));

  // shortcut: per-phone limit only; add a per-IP limit once the deploy proxy sets a trusted client-IP header
  const [{ recent }] = await db.select({ recent: count() }).from(orders).where(and(
    eq(orders.customerId, customer.id),
    gt(orders.createdAt, sql`now() - interval '1 hour'`),
  ));
  if (recent >= MAX_ORDERS_PER_PHONE_PER_HOUR) return fail("Trop de commandes pour ce numéro. Contactez-nous sur WhatsApp.");

  const source = utm.utm_source ?? "direct";
  const userId = (await getSession())?.user.id ?? null; // guests can still order
  const publicId = randomBytes(12).toString("base64url");
  const created = await db.transaction(async (tx) => {
    const [order] = await tx.insert(orders).values({
      publicId, idempotencyKey: input.idempotencyKey, customerId: customer.id, userId, productId: product.id,
      customerName: input.name, city: input.city,
      color: input.color, capacity: input.capacity, qty: input.qty, total, source, utm,
    }).onConflictDoNothing({ target: orders.idempotencyKey }).returning({ id: orders.id });
    if (!order) return null; // a concurrent submit with the same key won the race
    await tx.insert(orderEvents).values({ orderId: order.id, label: `Commande reçue (${source})` });
    return publicId;
  });

  redirect(`/commande/${created ?? (await findByIdempotencyKey(input.idempotencyKey))}`);
}

async function findByIdempotencyKey(key: string) {
  const [row] = await db.select({ publicId: orders.publicId }).from(orders).where(eq(orders.idempotencyKey, key));
  return row?.publicId ?? null;
}
