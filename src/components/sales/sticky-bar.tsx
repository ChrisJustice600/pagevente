"use client";

import { formatFCFA } from "@/lib/pricing";
import { useOrder } from "./order-context";
import { WhatsAppIcon } from "./whatsapp-icon";

export function StickyBar() {
  const { product, total, openModal } = useOrder();
  return (
    <>
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border px-sm py-2.5 flex items-center justify-between gap-sm shadow-[0_-4px_16px_rgba(20,17,15,0.08)]">
        <div className="shrink-0">
          <span className="font-label text-label-sm text-muted block">Total</span>
          <span className="font-price text-price-md text-on-surface tabular-nums">{formatFCFA(total)}</span>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="flex-1 min-h-[48px] px-sm bg-cta hover:bg-cta-hover text-cta-text rounded-button font-body text-body-md font-bold flex items-center justify-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
          <span>Commander maintenant</span>
        </button>
      </div>
      <a
        href={`https://wa.me/${product.whatsappNumber}`}
        aria-label="Discuter sur WhatsApp"
        className="fixed right-4 bottom-[84px] md:right-6 md:bottom-6 z-30 w-14 h-14 rounded-full bg-whatsapp text-whatsapp-text shadow-[0_8px_24px_rgba(20,17,15,0.2)] flex items-center justify-center"
      >
        <WhatsAppIcon className="w-7 h-7" />
      </a>
    </>
  );
}
