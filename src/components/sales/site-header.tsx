import Link from "next/link";
import { WhatsAppIcon } from "./whatsapp-icon";
import { Button } from "@/components/ui/button";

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
        <Button asChild variant="outline" size="icon" className="rounded-full text-on-surface">
          <Link href="/compte" aria-label="Mon compte" title="Mon compte">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">person</span>
          </Link>
        </Button>
        <Button asChild variant="whatsapp" className="rounded-full gap-1.5 md:gap-xs px-3 md:px-sm text-label-sm md:shadow-sm">
          <a href={`https://wa.me/${whatsapp}`} aria-label="Contacter sur WhatsApp">
            <WhatsAppIcon className="size-4" />
            <span>WhatsApp</span>
          </a>
        </Button>
        </div>
      </div>
    </header>
  );
}
