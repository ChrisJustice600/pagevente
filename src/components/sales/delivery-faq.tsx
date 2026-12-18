import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
          <Card className="bg-background p-sm md:p-md gap-xs max-w-2xl shadow-none">
            {ZONES.map(([cities, delay], i) => (
              <div key={cities} className={`flex items-center justify-between gap-sm py-1.5 ${i < ZONES.length - 1 ? "border-b border-border/60" : ""}`}>
                <span className="font-label text-label-sm text-on-surface flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">location_on</span>
                  <span>{cities}</span>
                </span>
                <span className="font-label text-label-sm text-primary tabular-nums shrink-0">{delay}</span>
              </div>
            ))}
          </Card>
          <ul className="flex flex-wrap items-center gap-xs">
            <li><Badge variant="tint" className="px-sm py-1.5">Paiement à la livraison</Badge></li>
            {PAYMENTS.map((p) => (
              <li key={p}><Badge variant="outline" className="px-sm py-1.5 bg-surface-alt text-on-surface">{p}</Badge></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-sm md:px-md py-xl md:py-2xl flex flex-col gap-md">
        <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-background text-balance">Questions fréquentes</h2>
        <Accordion type="single" collapsible defaultValue="faq-0" className="flex flex-col gap-sm">
          {FAQ.map(([q, a], i) => (
            <AccordionItem key={q} value={`faq-${i}`} className="bg-surface border border-border rounded-card overflow-hidden last:border-b">
              <AccordionTrigger className="items-center gap-sm px-sm md:px-md py-sm md:py-md min-h-11 hover:no-underline">
                <span>{q}</span>
              </AccordionTrigger>
              <AccordionContent className="px-sm md:px-md pb-sm md:pb-md border-t border-border/60">
                <p className="font-body text-body-sm md:text-body-md text-muted-foreground pt-xs md:pt-sm">{a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
