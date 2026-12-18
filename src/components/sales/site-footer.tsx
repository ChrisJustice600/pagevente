import { Button } from "@/components/ui/button";

export function SiteFooter({ whatsapp }: { whatsapp: string }) {
  return (
    <footer className="bg-on-background text-surface py-lg md:py-xl">
      <div className="max-w-[1200px] mx-auto px-sm md:px-md flex flex-col md:flex-row md:items-center justify-between gap-sm md:gap-md">
        <div className="flex flex-col gap-1">
          <span className="font-headline text-headline-sm">FreshBlend</span>
          <span className="font-label text-label-sm text-surface/80 tabular-nums">WhatsApp : +{whatsapp}</span>
          <p className="font-body text-body-sm text-surface/75">
            Service client disponible 7j/7 de 8h à 21h • Abidjan, Dakar, Douala, Bamako, Ouagadougou, Cotonou, Lomé, Kinshasa.
          </p>
        </div>
        <div className="flex flex-wrap gap-sm md:gap-md pt-xs md:pt-0 border-t md:border-t-0 border-surface/15 font-label text-label-sm text-surface/75">
          <Button asChild variant="link" className="h-11 px-0 text-inherit font-label text-label-sm"><a href="#top">Conditions générales</a></Button>
          <Button asChild variant="link" className="h-11 px-0 text-inherit font-label text-label-sm"><a href="#top">Politique de confidentialité</a></Button>
          <Button asChild variant="link" className="h-11 px-0 text-inherit font-label text-label-sm"><a href="#top">Garantie &amp; Retours</a></Button>
        </div>
      </div>
    </footer>
  );
}
