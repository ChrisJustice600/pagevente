import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { requireAdmin } from "@/lib/auth";
import { getProductFresh, DEFAULT_SLUG } from "@/lib/catalog";
import { Card } from "@/components/ui/card";
import { ProductForm } from "./product-form";

export const metadata: Metadata = { title: "Produits" };

export default function ProductsPage() {
  return (
    <>
      <div>
        <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">Éditeur de page produit</h1>
        <p className="font-body text-body-sm text-muted-foreground">Les changements sont publiés immédiatement sur la page de vente.</p>
      </div>
      <Suspense fallback={<Card className="h-96 animate-pulse" />}>
        <Editor />
      </Suspense>
    </>
  );
}

async function Editor() {
  await requireAdmin();
  const product = await getProductFresh(DEFAULT_SLUG);
  if (!product) return <p className="font-body text-body-sm text-muted-foreground">Aucun produit actif. Lancez <code>npm run db:seed</code>.</p>;
  const bundle = (qty: number) => product.bundles.find((b) => b.qty === qty)?.price ?? 0;

  return (
    <ProductForm
      initial={{
        productId: product.id,
        name: product.name,
        category: product.category,
        basePrice: product.basePrice,
        comparePrice: product.comparePrice,
        bundle2: bundle(2),
        bundle3: bundle(3),
        colors: product.colors.map((c) => c.name).join(", "),
        capacities: product.capacities.map((c) => c.name).join(", "),
        announcement: product.announcement,
        whatsappNumber: product.whatsappNumber,
      }}
      gallery={
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-xs">
          {product.images.map((img) => (
            <Image key={img.src} src={img.src} alt={img.alt} width={160} height={160}
              className="aspect-square w-full object-cover rounded-input border border-border" />
          ))}
        </div>
      }
    />
  );
}
