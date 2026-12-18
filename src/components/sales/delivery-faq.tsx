const ZONES = [
  ["Abidjan, Dakar, Douala, Cotonou, Lomé", "24h"],
  ["Bamako, Ouagadougou, Yaoundé", "24–48h"],
  ["Kinshasa & autres villes", "48–72h"],
];
const PAYMENTS = ["Orange Money", "MTN MoMo", "Wave", "Moov Money"];
const FAQ = [
  ["Quel est le délai de livraison ?", "À Abidjan, Dakar, Douala, Cotonou et Lomé, vous êtes livré en 24h à 48h. Pour Bamako, Ouagadougou et Kinshasa, comptez 48h à 72h."],
  ["Comment fonctionne le paiement ?", "Vous ne payez rien d'avance. Vous recevez votre colis, vous le vérifiez, puis vous payez en espèces ou via Wave, Orange Money, MTN MoMo ou Moov Money."],
  ["Quelle est la garantie ?", "Votre commande est couverte par une garantie de 7 jours « satisfait ou échangé » sans frais en cas de défaut."],
  ["Puis-je retourner le produit si je change d'avis ?", "Oui, vous disposez de 7 jours après réception pour demander un échange ou un retour via notre service client WhatsApp."],
  ["Comment passer commande rapidement ?", "Cliquez sur le bouton orange « Commander maintenant », indiquez votre nom, numéro de téléphone et quartier. Notre équipe vous appelle dans les 15 minutes pour confirmer."],
];

export function DeliveryAndFaq() {
  return (
    <>
      <section className="bg-surface border-y border-border py-xl md:py-2xl">
        <div className="max-w-[1200px] mx-auto px-sm md:px-md flex flex-col gap-md">
          <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface text-balance">Livraison rapide &amp; Paiement sécurisé</h2>
          <div className="bg-background border border-border rounded-card p-sm md:p-md flex flex-col gap-xs max-w-2xl">
            {ZONES.map(([cities, delay], i) => (
              <div key={cities} className={`flex items-center justify-between gap-sm py-1.5 ${i < ZONES.length - 1 ? "border-b border-border/60" : ""}`}>
                <span className="font-label text-label-sm text-on-surface flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">location_on</span>
                  <span>{cities}</span>
                </span>
                <span className="font-label text-label-sm text-primary tabular-nums shrink-0">{delay}</span>
              </div>
            ))}
          </div>
          <ul className="flex flex-wrap items-center gap-xs">
            <li className="px-sm py-1.5 bg-primary-tint text-on-primary-tint rounded-full font-label text-label-sm">Paiement à la livraison</li>
            {PAYMENTS.map((p) => (
              <li key={p} className="px-sm py-1.5 bg-surface-alt border border-border text-on-surface rounded-full font-label text-label-sm">{p}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-sm md:px-md py-xl md:py-2xl flex flex-col gap-md">
        <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-background text-balance">Questions fréquentes</h2>
        <div className="flex flex-col gap-sm">
          {FAQ.map(([q, a], i) => (
            <details key={q} name="faq" open={i === 0} className="group bg-surface border border-border rounded-card overflow-hidden">
              <summary className="flex items-center justify-between gap-sm p-sm md:p-md min-h-11 cursor-pointer list-none font-label text-label-lg text-on-surface">
                <span>{q}</span>
                <span className="material-symbols-outlined text-[24px] text-primary transition-transform duration-150 group-open:rotate-180" aria-hidden="true">expand_more</span>
              </summary>
              <div className="px-sm md:px-md pb-sm md:pb-md border-t border-border/60">
                <p className="font-body text-body-sm md:text-body-md text-muted pt-xs md:pt-sm">{a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
