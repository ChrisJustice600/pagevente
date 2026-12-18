"use client";

import Image from "next/image";
import { formatFCFA } from "@/lib/pricing";
import { useOrder } from "./order-context";

export function FinalCta() {
  const { product, total, openModal } = useOrder();
  return (
    <section className="bg-primary text-on-primary py-xl md:py-2xl">
      <div className="max-w-[1200px] mx-auto px-sm md:px-md flex flex-col md:flex-row items-center text-center md:text-left justify-between gap-md md:gap-xl">
        <div className="flex flex-col md:flex-row items-center gap-md md:gap-lg">
          <Image
            src={product.images[0]?.src ?? "/products/dca2fdf4ac6d.webp"}
            alt={product.name}
            width={288}
            height={288}
            sizes="(min-width: 768px) 144px, 160px"
            className="w-40 h-40 md:w-36 md:h-36 rounded-image object-cover border-2 border-gold shadow-lg shrink-0"
          />
          <div className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-primary text-balance">Commandez aujourd&apos;hui, payez à la réception</h2>
            <p className="font-body text-body-md text-on-primary/90 max-w-prose">
              Stock limité — Livraison gratuite à Abidjan et expédition express partout en Afrique francophone.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="w-full md:w-auto shrink-0 min-h-[56px] px-sm md:px-lg bg-cta hover:bg-cta-hover text-cta-text rounded-button font-body text-body-lg shadow-[0_8px_24px_rgba(20,17,15,0.16)] flex items-center justify-center gap-xs"
        >
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">shopping_bag</span>
          <span>Commander maintenant – {formatFCFA(total)}</span>
        </button>
      </div>
    </section>
  );
}
