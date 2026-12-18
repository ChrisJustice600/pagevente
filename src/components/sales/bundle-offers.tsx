"use client";

import { formatFCFA } from "@/lib/pricing";
import { useOrder } from "./order-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function BundleOffers() {
  const { product, qty, setQty } = useOrder();
  const last = product.bundles.length > 1 ? product.bundles[product.bundles.length - 1] : null;

  return (
    <section id="bundles" className="bg-transparent md:bg-surface md:border-y border-border py-xl md:py-2xl">
      <div className="max-w-[1200px] mx-auto px-sm md:px-md flex flex-col gap-md md:gap-lg">
        <div className="flex flex-col gap-1 md:text-center">
          <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-background md:text-on-surface text-balance">Choisissez votre offre</h2>
          <p className="font-body text-body-sm md:text-body-md text-muted-foreground">Économisez davantage en commandant pour vos proches</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-sm md:gap-md items-stretch">
          {product.bundles.map((b) => {
            const selected = b.qty === qty;
            const full = product.basePrice * b.qty;
            const saving = full - b.price;
            const badge = b.popular ? "Le plus populaire" : b === last ? "Meilleure économie" : null;
            return (
              <Button
                key={b.qty}
                type="button"
                variant="ghost"
                aria-pressed={selected}
                onClick={() => setQty(b.qty)}
                className={`relative h-auto w-full text-left font-normal whitespace-normal bg-surface md:bg-background hover:bg-surface md:hover:bg-background rounded-card p-sm md:p-md shadow-[0_8px_24px_rgba(20,17,15,0.08)] md:shadow-none flex md:flex-col items-center md:items-stretch justify-between gap-sm md:gap-md ${
                  selected || b.popular ? "border-2 border-gold" : "border border-border"
                } ${selected ? "md:bg-surface md:shadow-[0_8px_24px_rgba(20,17,15,0.08)]" : ""}`}
              >
                {badge && (
                  <Badge
                    variant={b.popular ? "warning" : "tint"}
                    className={`absolute -top-3 left-4 md:left-6 px-sm ${b.popular ? "border-gold/40" : ""}`}
                  >{badge}</Badge>
                )}
                <div className={badge ? "pt-1 md:pt-xs" : ""}>
                  <span className="font-headline text-headline-sm text-on-surface block">{b.qty} pièce{b.qty > 1 ? "s" : ""}</span>
                  <span className="font-label text-label-sm text-primary">
                    {saving > 0 ? `Économisez ${formatFCFA(saving)}` : b.label}
                  </span>
                </div>
                <div className={`text-right md:text-left ${badge ? "pt-1 md:pt-0" : ""}`}>
                  <span className="font-price text-price-md md:text-price-lg text-on-surface tabular-nums block">{formatFCFA(b.price)}</span>
                  {product.comparePrice && (
                    <span className="font-body text-body-sm text-muted-foreground line-through tabular-nums">{formatFCFA(product.comparePrice * b.qty)}</span>
                  )}
                </div>
              </Button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
