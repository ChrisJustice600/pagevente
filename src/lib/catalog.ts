import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bundles, products } from "@/db/schema";

export const PRODUCT_TAG = "product";
export const DEFAULT_SLUG = "freshblend-pro";

async function loadProduct(slug: string) {
  const [product] = await db.select().from(products).where(eq(products.slug, slug));
  if (!product || !product.active) return null;
  const productBundles = await db.select().from(bundles).where(eq(bundles.productId, product.id)).orderBy(asc(bundles.qty));
  return { ...product, bundles: productBundles };
}

/** Cached for the public page; the editor calls updateTag(PRODUCT_TAG) on save. */
export async function getProduct(slug = DEFAULT_SLUG) {
  "use cache";
  cacheTag(PRODUCT_TAG);
  cacheLife("hours");
  return loadProduct(slug);
}

/** Uncached read for pricing an order: never price from a stale cache. */
export const getProductFresh = loadProduct;

export type Product = NonNullable<Awaited<ReturnType<typeof loadProduct>>>;
