"use client";

import { formatFCFA } from "@/lib/pricing";
import { useOrder } from "./order-context";
import { WhatsAppIcon } from "./whatsapp-icon";
import { Button } from "@/components/ui/button";

export function StickyBar() {
  const { product, total, openModal } = useOrder();
  return (
    <>
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border px-sm py-2.5 flex items-center justify-between gap-sm shadow-[0_-4px_16px_rgba(20,17,15,0.08)]">
        <div className="shrink-0">
          <span className="font-label text-label-sm text-muted-foreground block">Total</span>
          <span className="font-price text-price-md text-on-surface tabular-nums">{formatFCFA(total)}</span>
        </div>
        <Button
          type="button"
          variant="cta"
          onClick={openModal}
          className="flex-1 min-w-0 h-auto min-h-12 whitespace-normal font-body text-body-md font-bold gap-1.5 shadow-none"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
          <span>Commander maintenant</span>
        </Button>
      </div>
      <Button
        asChild
        variant="whatsapp"
        size="icon-lg"
        className="fixed right-4 bottom-[84px] md:right-6 md:bottom-6 z-30 size-14 rounded-full shadow-[0_8px_24px_rgba(20,17,15,0.2)]"
      >
        <a href={`https://wa.me/${product.whatsappNumber}`} aria-label="Discuter sur WhatsApp">
          <WhatsAppIcon className="size-7" />
        </a>
      </Button>
    </>
  );
}
