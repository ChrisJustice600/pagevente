import Link from "next/link";
import { WhatsAppIcon } from "./whatsapp-icon";

export function SiteHeader({ whatsapp }: { whatsapp: string }) {
  return (
    <header className="bg-surface border-b border-border">
      <div className="max-w-[1200px] mx-auto px-sm md:px-md py-3 md:py-sm flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2 md:gap-xs min-h-11">
          <span className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-primary text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">blender</span>
          </span>
          <span className="font-headline text-headline-sm text-on-surface">FreshBlend</span>
        </a>
        <div className="flex items-center gap-2 md:gap-xs">
        <Link href="/compte" aria-label="Mon compte" title="Mon compte"
          className="w-11 h-11 rounded-full border border-border bg-surface hover:bg-surface-alt flex items-center justify-center text-on-surface">
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">person</span>
        </Link>
        <a
          href={`https://wa.me/${whatsapp}`}
          aria-label="Contacter sur WhatsApp"
          className="inline-flex items-center gap-1.5 md:gap-xs px-3 md:px-sm min-h-11 rounded-full bg-whatsapp text-whatsapp-text font-label text-label-sm md:shadow-sm"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span>
            WhatsApp
          </span>
        </a>
        </div>
      </div>
    </header>
  );
}
