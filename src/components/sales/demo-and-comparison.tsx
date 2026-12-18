import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const ROWS = ["6 lames acier inoxydable", "Batterie 15 cycles USB-C", "Paiement à la livraison", "Garantie échange 7 jours"];

/** One band: stacked on mobile, two columns from lg. */
export function DemoAndComparison() {
  return (
    <section className="bg-surface border-y border-border py-xl md:py-2xl">
      <div className="max-w-[1200px] mx-auto px-sm md:px-md grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
        <div className="lg:col-span-5 flex flex-col items-center gap-md lg:gap-sm">
          <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface text-balance self-start lg:self-auto lg:text-center">
            Comment ça marche <span className="lg:hidden">en 30 secondes</span>
          </h2>
          <div className="relative w-full max-w-[280px] lg:max-w-[300px] aspect-[9/16] rounded-image overflow-hidden shadow-[0_8px_24px_rgba(20,17,15,0.08)] border border-border">
            <Image
              src="/products/74b63f75878d.webp"
              alt="Démonstration vidéo FreshBlend Pro"
              width={768}
              height={1376}
              sizes="300px"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-on-background/25 flex flex-col items-center justify-center gap-xs">
              <Button type="button" variant="outline" size="icon" aria-label="Lire la vidéo de démonstration" className="size-16 rounded-full bg-surface text-primary shadow-lg hover:bg-surface">
                <span className="material-symbols-outlined text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">play_arrow</span>
              </Button>
              <Badge className="px-sm py-1 bg-on-background/75 text-surface">Voir la démo (0:28)</Badge>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-md">
          <Comparison />
        </div>
      </div>
    </section>
  );
}

function Comparison() {
  return (
    <>
      <h2 className="font-headline text-headline-md-mobile lg:text-headline-md text-on-surface text-balance">Notre produit vs les autres</h2>
      <div className="bg-background border border-border rounded-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-alt">
              <th scope="col" className="p-sm font-label text-label-sm text-muted-foreground">Critère</th>
              <th scope="col" className="p-sm font-label text-label-sm text-primary text-center">FreshBlend Pro</th>
              <th scope="col" className="p-sm font-label text-label-sm text-muted-foreground text-center">Modèles basiques</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-body text-body-sm lg:text-body-md">
            {ROWS.map((r) => (
              <tr key={r}>
                <td className="p-sm text-on-surface">{r}</td>
                <td className="p-sm text-center text-success"><span className="material-symbols-outlined text-[20px]" role="img" aria-label="Oui">check_circle</span></td>
                <td className="p-sm text-center text-muted-foreground"><span className="material-symbols-outlined text-[20px]" role="img" aria-label="Non">cancel</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
