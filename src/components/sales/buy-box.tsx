"use client";

import { formatFCFA, MAX_QTY } from "@/lib/pricing";
import { useOrder } from "./order-context";
import { WhatsAppIcon } from "./whatsapp-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const BENEFITS = [
  "Smoothies et jus frais en 30 secondes, sans fil",
  "6 lames acier inoxydable : broie la glace facilement",
  "Batterie USB-C : jusqu'à 15 préparations par charge",
];

const TRUST = [
  ["payments", "Paiement à la livraison"],
  ["local_shipping", "Livraison 24–48h"],
  ["verified_user", "Garantie 7 jours"],
] as const;

export function BuyBox() {
  const { product, color, setColor, capacity, setCapacity, qty, setQty, total, openModal } = useOrder();
  const compare = product.comparePrice ? product.comparePrice * qty : null;
  const discount = product.comparePrice ? Math.round((1 - product.basePrice / product.comparePrice) * 100) : 0;

  return (
    <div className="flex flex-col gap-sm lg:gap-md">
      <div className="flex flex-col gap-sm lg:gap-xs">
        <div className="flex items-center gap-xs">
          <div role="img" className="flex items-center text-gold" aria-label="4,8 sur 5 étoiles">
            {["star", "star", "star", "star", "star_half"].map((s, i) => (
              <span key={i} className="material-symbols-outlined text-[18px] lg:text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">{s}</span>
            ))}
          </div>
          <span className="font-body text-body-sm text-muted-foreground tabular-nums">4,8/5 (1 248 avis)</span>
        </div>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-background text-balance">{product.name}</h1>
        <div className="flex flex-wrap items-center gap-xs lg:gap-sm lg:pt-xs">
          <span className="font-price text-price-lg text-on-background tabular-nums">{formatFCFA(total)}</span>
          {compare && <span className="font-body text-body-md text-muted-foreground line-through tabular-nums">{formatFCFA(compare)}</span>}
          {discount > 0 && (
            <Badge variant="warning" role="status" className="px-sm py-1 tabular-nums">-{discount}%</Badge>
          )}
        </div>
      </div>

      <ul className="flex flex-col gap-xs py-1 lg:py-0">
        {BENEFITS.map((b) => (
          <li key={b} className="flex items-center gap-xs font-body text-body-sm lg:text-body-md text-on-background">
            <span className="material-symbols-outlined text-[20px] lg:text-[22px] text-primary shrink-0" aria-hidden="true">check_circle</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <Card className="bg-surface p-sm lg:p-md gap-sm lg:shadow-[0_8px_24px_rgba(20,17,15,0.08)]">
        <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-start lg:justify-between gap-sm">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-muted-foreground">Couleur : <strong className="text-on-surface">{color}</strong></span>
            <ToggleGroup type="single" value={color} onValueChange={(v) => v && setColor(v)} spacing={1} aria-label="Couleur">
              {product.colors.map((c) => (
                <ToggleGroupItem
                  key={c.name}
                  value={c.name}
                  aria-label={`Couleur ${c.name}`}
                  className="size-11 h-11 min-w-11 p-0 rounded-full bg-transparent hover:bg-transparent data-[state=on]:bg-transparent"
                >
                  <span
                    className={`block w-9 h-9 rounded-full border border-border ${c.name === color ? "ring-2 ring-offset-2 ring-primary" : ""}`}
                    style={{ backgroundColor: c.swatch }}
                  />
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-muted-foreground">Capacité : <strong className="text-on-surface">{capacity}</strong></span>
            <ToggleGroup type="single" value={capacity} onValueChange={(v) => v && setCapacity(v)} spacing={2} className="flex-wrap max-w-full" aria-label="Capacité">
              {product.capacities.map((c) => (
                <ToggleGroupItem
                  key={c.name}
                  value={c.name}
                  className={`px-sm h-auto min-h-11 rounded-input ${
                    c.name === capacity
                      ? "border-2 border-primary bg-primary-tint text-on-primary-tint hover:bg-primary-tint hover:text-on-primary-tint data-[state=on]:bg-primary-tint data-[state=on]:text-on-primary-tint"
                      : "border border-border bg-surface text-on-surface hover:bg-surface-alt hover:text-on-surface"
                  }`}
                >
                  {c.name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>
        <div className="flex items-center justify-between pt-1 lg:pt-xs lg:border-t lg:border-border">
          <span className="font-label text-label-sm text-muted-foreground">Quantité</span>
          <div className="inline-flex items-center border border-border rounded-input bg-background">
            <Button type="button" variant="ghost" size="icon" aria-label="Diminuer la quantité" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className="text-on-surface disabled:opacity-40">−</Button>
            <span aria-live="polite" className="w-10 text-center font-label text-label-lg tabular-nums">{qty}</span>
            <Button type="button" variant="ghost" size="icon" aria-label="Augmenter la quantité" disabled={qty >= MAX_QTY} onClick={() => setQty(qty + 1)} className="text-on-surface disabled:opacity-40">+</Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-sm">
        <Button
          type="button"
          variant="cta"
          size="lg"
          onClick={openModal}
          className="cta-pulse w-full h-auto min-h-14 px-sm lg:px-md font-body whitespace-normal gap-xs"
        >
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">shopping_bag</span>
          <span>Commander maintenant – Paiement à la livraison</span>
        </Button>
        <Button asChild variant="whatsapp" className="w-full h-auto min-h-[52px] px-sm lg:px-md gap-xs shadow-[0_8px_24px_rgba(20,17,15,0.08)]">
          <a href={`https://wa.me/${product.whatsappNumber}?text=${encodeURIComponent(`Bonjour, je souhaite commander ${product.name}`)}`}>
            <WhatsAppIcon className="size-5" />
            <span>Commander sur WhatsApp</span>
          </a>
        </Button>
      </div>

      <Separator />
      <div className="grid grid-cols-3 gap-xs lg:gap-sm text-center lg:text-left">
        {TRUST.map(([icon, label]) => (
          <div key={label} className="flex flex-col lg:flex-row items-center gap-1 lg:gap-xs">
            <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">{icon}</span>
            <span className="font-label text-label-sm text-on-background">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
