"use server";

import { and, eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { bundles, products, type CapacityOption, type ColorOption } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { PRODUCT_TAG } from "@/lib/catalog";

const fcfa = z.string().transform((v) => Number(v.replace(/\D/g, ""))).pipe(z.number().int().min(100).max(10_000_000));
const list = z.string().transform((v) => [...new Set(v.split(",").map((s) => s.trim()).filter(Boolean))])
  .pipe(z.array(z.string().min(1).max(30)).min(1).max(8));

const ProductInput = z.object({
  productId: z.coerce.number().int().positive(),
  name: z.string().trim().min(3).max(120),
  category: z.string().trim().max(60),
  basePrice: fcfa,
  comparePrice: z.string().transform((v) => (v.replace(/\D/g, "") ? Number(v.replace(/\D/g, "")) : null))
    .pipe(z.number().int().min(100).max(10_000_000).nullable()),
  bundle2: fcfa,
  bundle3: fcfa,
  colors: list,
  capacities: list,
  announcement: z.string().trim().max(160),
  whatsappNumber: z.string().transform((v) => v.replace(/\D/g, "").replace(/^00/, "")).pipe(z.string().min(8).max(15)),
}).refine((p) => p.comparePrice === null || p.comparePrice > p.basePrice, { message: "Le prix barré doit être supérieur au prix promo.", path: ["comparePrice"] });

export type ProductFormState = { ok?: boolean; error?: string; values?: Record<string, string> };

const FALLBACK_SWATCH = "#E8DFD3";

export async function updateProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = ProductInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    // echoed back: React resets the form after the action, this keeps the admin's edits
    const values = Object.fromEntries([...formData].flatMap(([k, v]) => (typeof v === "string" ? [[k, v.slice(0, 200)]] : [])));
    return { error: `${issue.path.join(".") || "Formulaire"} : ${issue.message}`, values };
  }
  const p = parsed.data;

  const [current] = await db.select().from(products).where(eq(products.id, p.productId));
  if (!current) return { error: "Produit introuvable." };

  // Keep existing swatches / price deltas for names that still exist.
  const colors: ColorOption[] = p.colors.map((name) => ({
    name, swatch: current.colors.find((c) => c.name === name)?.swatch ?? FALLBACK_SWATCH,
  }));
  const capacities: CapacityOption[] = p.capacities.map((name) => ({
    name, priceDelta: current.capacities.find((c) => c.name === name)?.priceDelta ?? 0,
  }));

  await db.transaction(async (tx) => {
    await tx.update(products).set({
      name: p.name, category: p.category, basePrice: p.basePrice, comparePrice: p.comparePrice,
      colors, capacities, announcement: p.announcement, whatsappNumber: p.whatsappNumber, updatedAt: new Date(),
    }).where(eq(products.id, p.productId));
    for (const [qty, price] of [[1, p.basePrice], [2, p.bundle2], [3, p.bundle3]] as const) {
      await tx.update(bundles).set({ price }).where(and(eq(bundles.productId, p.productId), eq(bundles.qty, qty)));
    }
  });

  updateTag(PRODUCT_TAG); // public sales page picks up the change immediately
  refresh();
  return { ok: true };
}
