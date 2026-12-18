"use client";

import { formatFCFA, MAX_QTY } from "@/lib/pricing";
import { useOrder } from "./order-context";
import { WhatsAppIcon } from "./whatsapp-icon";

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
          <span className="font-body text-body-sm text-muted tabular-nums">4,8/5 (1 248 avis)</span>
        </div>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-background text-balance">{product.name}</h1>
        <div className="flex flex-wrap items-center gap-xs lg:gap-sm lg:pt-xs">
          <span className="font-price text-price-lg text-on-background tabular-nums">{formatFCFA(total)}</span>
          {compare && <span className="font-body text-body-md text-muted line-through tabular-nums">{formatFCFA(compare)}</span>}
          {discount > 0 && (
            <span role="status" className="inline-flex items-center px-sm py-1 bg-gold-tint text-on-gold-tint rounded-full font-label text-label-sm tabular-nums">-{discount}%</span>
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

      <div className="bg-surface border border-border rounded-card p-sm lg:p-md flex flex-col gap-sm lg:shadow-[0_8px_24px_rgba(20,17,15,0.08)]">
        <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-start lg:justify-between gap-sm">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-muted">Couleur : <strong className="text-on-surface">{color}</strong></span>
            <div className="flex items-center gap-1">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  aria-label={`Couleur ${c.name}`}
                  aria-pressed={c.name === color}
                  onClick={() => setColor(c.name)}
                  className="w-11 h-11 flex items-center justify-center"
                >
                  <span
                    className={`block w-9 h-9 rounded-full border border-border ${c.name === color ? "ring-2 ring-offset-2 ring-primary" : ""}`}
                    style={{ backgroundColor: c.swatch }}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-muted">Capacité : <strong className="text-on-surface">{capacity}</strong></span>
            <div className="flex flex-wrap items-center gap-xs">
              {product.capacities.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={c.name === capacity}
                  onClick={() => setCapacity(c.name)}
                  className={`px-sm min-h-11 rounded-input font-label text-label-sm ${
                    c.name === capacity
                      ? "border-2 border-primary bg-primary-tint text-on-primary-tint"
                      : "border border-border bg-surface text-on-surface"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between pt-1 lg:pt-xs lg:border-t lg:border-border">
          <span className="font-label text-label-sm text-muted">Quantité</span>
          <div className="inline-flex items-center border border-border rounded-input bg-background">
            <button type="button" aria-label="Diminuer la quantité" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className="w-11 h-11 flex items-center justify-center text-on-surface font-label text-label-lg disabled:opacity-40">−</button>
            <span aria-live="polite" className="w-10 text-center font-label text-label-lg tabular-nums">{qty}</span>
            <button type="button" aria-label="Augmenter la quantité" disabled={qty >= MAX_QTY} onClick={() => setQty(qty + 1)} className="w-11 h-11 flex items-center justify-center text-on-surface font-label text-label-lg disabled:opacity-40">+</button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-sm">
        <button
          type="button"
          onClick={openModal}
          className="cta-pulse w-full min-h-[56px] px-sm lg:px-md bg-cta hover:bg-cta-hover text-cta-text rounded-button font-body text-body-lg shadow-[0_8px_24px_rgba(20,17,15,0.08)] flex items-center justify-center gap-xs transition-colors duration-150"
        >
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">shopping_bag</span>
          <span>Commander maintenant – Paiement à la livraison</span>
        </button>
        <a
          href={`https://wa.me/${product.whatsappNumber}?text=${encodeURIComponent(`Bonjour, je souhaite commander ${product.name}`)}`}
          className="w-full min-h-[52px] px-sm lg:px-md bg-whatsapp text-whatsapp-text rounded-button font-label text-label-lg shadow-[0_8px_24px_rgba(20,17,15,0.08)] flex items-center justify-center gap-xs"
        >
          <WhatsAppIcon className="w-5 h-5" />
          <span>Commander sur WhatsApp</span>
        </a>
      </div>

      <div className="grid grid-cols-3 gap-xs lg:gap-sm pt-xs lg:pt-sm border-t border-border text-center lg:text-left">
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
