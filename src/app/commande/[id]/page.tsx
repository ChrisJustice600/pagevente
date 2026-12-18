import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublicOrder } from "@/lib/orders";
import { formatFCFA } from "@/lib/pricing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Commande confirmée — FreshBlend Pro",
  robots: { index: false },
};

const WA_PATH =
  "M12.03 2C6.5 2 2 6.49 2 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.09-1.33a10.02 10.02 0 0 0 4.94 1.3c5.53 0 10.03-4.5 10.03-10.02C22.06 6.49 17.56 2 12.03 2zm5.84 14.15c-.25.7-1.45 1.34-2 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.3-5.07-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.65-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.7-.18 1.4z";

const card = "bg-surface p-md gap-sm shadow-[0_8px_24px_rgba(20,17,15,0.08)]";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen flex flex-col">
      <header className="bg-surface border-b border-border px-sm py-3">
        <div className="mx-auto w-full max-w-lg flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">blender</span>
            </span>
            <span className="font-headline text-headline-sm text-on-surface">FreshBlend</span>
          </Link>
        </div>
      </header>
      <Suspense fallback={<Skeleton />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await getPublicOrder(id);
  if (!o) notFound();

  const wa = `https://wa.me/${o.whatsappNumber}?text=${encodeURIComponent(`Bonjour, je souhaite suivre ma commande #${o.number}`)}`;
  const steps = [
    ["Confirmation téléphonique (15 min)", `Validation de votre quartier à ${o.city}.`],
    ["Expédition express (24h)", "Notre livreur vous appelle avant son passage."],
    ["Paiement à la réception", "Vérifiez le colis puis payez en espèces, Wave ou Orange Money."],
  ];

  return (
    <main className="flex-1 w-full max-w-lg mx-auto px-sm py-lg flex flex-col gap-md">
      <section className="flex flex-col items-center text-center gap-sm">
        <div className="w-16 h-16 rounded-full bg-primary-tint text-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">check_circle</span>
        </div>
        <Badge variant="warning" className="px-sm py-1 tabular-nums">Commande #{o.number}</Badge>
        <h1 className="font-headline text-headline-lg-mobile text-on-background text-balance">
          Merci {o.firstName} ! Votre commande est enregistrée.
        </h1>
        <p className="font-body text-body-md text-muted-foreground text-pretty">
          Vous ne payez rien maintenant. Gardez votre téléphone à portée de main : un conseiller vous appelle dans les 15 minutes.
        </p>
      </section>

      <Card className={card}>
        <h2 className="font-headline text-headline-sm text-on-surface">Prochaines étapes</h2>
        <div className="flex flex-col gap-sm">
          {steps.map(([title, text], i) => (
            <div key={title} className="flex items-start gap-xs">
              <span className={`w-7 h-7 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${i === 0 ? "bg-primary text-on-primary" : "bg-primary-tint text-on-primary-tint"}`}>{i + 1}</span>
              <div>
                <span className="font-label text-label-sm text-on-surface block">{title}</span>
                <span className="font-body text-body-sm text-muted-foreground">{text}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className={card}>
        <h2 className="font-headline text-headline-sm text-on-surface">Récapitulatif</h2>
        <div className="flex items-center gap-sm pb-sm">
          {o.image && (
            <Image src={o.image.src} alt={o.image.alt} width={64} height={64} className="w-16 h-16 rounded-input object-cover border border-border shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <span className="font-label text-label-lg text-on-surface block truncate">{o.productName}</span>
            <span className="font-body text-body-sm text-muted-foreground block">{o.qty} pièce{o.qty > 1 ? "s" : ""} • {o.color} • {o.capacity}</span>
          </div>
        </div>
        <Separator />
        <div className="flex flex-col gap-xs font-body text-body-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Livraison ({o.city})</span>
            <span className="text-primary font-semibold">Gratuite</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Mode de paiement</span>
            <span className="text-on-surface">À la livraison</span>
          </div>
          <Separator />
          <div className="flex justify-between items-baseline">
            <span className="font-label text-label-lg text-on-surface">Total à payer</span>
            <span className="font-price text-price-md text-on-surface tabular-nums">{formatFCFA(o.total)}</span>
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-xs pt-xs">
        <Button asChild variant="whatsapp" className="w-full h-auto min-h-[52px] gap-xs shadow-[0_8px_24px_rgba(20,17,15,0.08)]">
          <a href={wa}>
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d={WA_PATH} /></svg>
            <span>Suivre ma commande sur WhatsApp</span>
          </a>
        </Button>
        <Button asChild variant="outline" className="w-full h-auto min-h-[52px] bg-surface text-primary border-[1.5px] border-primary hover:bg-primary-tint hover:text-primary">
          <Link href="/">Retour à la boutique</Link>
        </Button>
      </div>
    </main>
  );
}

function Skeleton() {
  const bar = "bg-surface-alt rounded-input animate-pulse";
  return (
    <main className="flex-1 w-full max-w-lg mx-auto px-sm py-lg flex flex-col gap-md" aria-busy="true">
      <div className="flex flex-col items-center gap-sm">
        <div className={`${bar} w-16 h-16 rounded-full`} />
        <div className={`${bar} h-6 w-32`} />
        <div className={`${bar} h-16 w-full`} />
      </div>
      <div className={`${card} h-48 ${bar}`} />
      <div className={`${card} h-52 ${bar}`} />
    </main>
  );
}
