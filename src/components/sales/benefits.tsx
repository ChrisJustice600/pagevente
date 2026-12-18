const ITEMS = [
  ["bolt", "Moteur Turbo", "20 000 tours/min pour des jus onctueux sans morceaux."],
  ["battery_charging_full", "Charge USB-C", "Rechargeable sur secteur, voiture ou powerbank."],
  ["water_drop", "Auto-nettoyant", "Ajoutez de l'eau, appuyez une fois : propre en 10 secondes."],
  ["shield", "Sans BPA", "Matériau alimentaire sain, sûr pour toute la famille."],
] as const;

export function Benefits() {
  return (
    <section className="max-w-[1200px] mx-auto px-sm md:px-md py-xl md:py-2xl flex flex-col gap-md md:gap-lg">
      <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-background text-balance md:text-center">
        Conçu pour votre quotidien
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-sm md:gap-md items-stretch">
        {ITEMS.map(([icon, title, text]) => (
          <article key={title} className="bg-surface border border-border rounded-card p-sm md:p-md shadow-[0_8px_24px_rgba(20,17,15,0.08)] flex flex-col gap-xs h-full">
            <span className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-primary-tint text-on-primary-tint flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">{icon}</span>
            </span>
            <h3 className="font-headline text-headline-sm text-on-surface text-balance">{title}</h3>
            <p className="font-body text-body-sm text-muted-foreground">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
