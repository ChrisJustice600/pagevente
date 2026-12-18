"use server";

import { randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { customers, orderEvents, orders } from "@/db/schema";
import { getProductFresh, DEFAULT_SLUG } from "@/lib/catalog";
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
  website: z.string().max(0).optional(), // honeypot: bots fill it
});

export type OrderState = { error?: string; fieldErrors?: Partial<Record<"name" | "phone" | "city", string>> };

export async function createOrder(_prev: OrderState, formData: FormData): Promise<OrderState> {
  const parsed = OrderInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fe = z.flattenError(parsed.error).fieldErrors;
    if (fe.website) return { error: "Requête refusée." };
    return {
      error: "Vérifiez les champs en rouge.",
      fieldErrors: { name: fe.name?.[0], phone: fe.phone?.[0], city: fe.city?.[0] },
    };
  }
  const input = parsed.data;

  const product = await getProductFresh(DEFAULT_SLUG);
  if (!product) return { error: "Produit indisponible." };
  if (!product.colors.some((c) => c.name === input.color)) return { error: "Couleur invalide." };

  let total: number;
  try {
    total = computeTotal(product, product.bundles, input.qty, input.capacity); // never trust a client price
  } catch {
    return { error: "Sélection invalide." };
  }

  const utm: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const v = formData.get(k);
    if (typeof v === "string" && v) utm[k] = v.slice(0, 100);
  }

  const publicId = randomBytes(12).toString("base64url");
  const created = await db.transaction(async (tx) => {
    const [customer] = await tx.insert(customers)
      .values({ name: input.name, phone: input.phone, city: input.city })
      .onConflictDoUpdate({ target: customers.phone, set: { name: input.name, city: input.city } })
      .returning({ id: customers.id });

    // Double-submit guard: same customer, same product, within 60 s.
    const [recent] = await tx.select({ publicId: orders.publicId }).from(orders).where(and(
      eq(orders.customerId, customer.id),
      eq(orders.productId, product.id),
      gt(orders.createdAt, new Date(Date.now() - 60_000)),
    ));
    if (recent) return recent.publicId;

    const source = utm.utm_source ?? "direct";
    const [order] = await tx.insert(orders).values({
      publicId, customerId: customer.id, productId: product.id,
      color: input.color, capacity: input.capacity, qty: input.qty, total, source, utm,
    }).returning({ id: orders.id });
    await tx.insert(orderEvents).values({ orderId: order.id, label: `Commande reçue (${source})` });
    return publicId;
  });

  redirect(`/commande/${created}`);
}
