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
          <a href="#top" className="min-h-11 inline-flex items-center">Conditions générales</a>
          <a href="#top" className="min-h-11 inline-flex items-center">Politique de confidentialité</a>
          <a href="#top" className="min-h-11 inline-flex items-center">Garantie &amp; Retours</a>
        </div>
      </div>
    </footer>
  );
}
