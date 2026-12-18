import Image from "next/image";

function Verified() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-tint text-on-primary-tint rounded-full font-label text-label-sm">
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">verified</span>
      <span>Achat vérifié</span>
    </span>
  );
}

const REVIEWS = [
  { img: "/products/86aa738143bd.webp", who: "Aminata, Dakar", text: "« Reçu en 24h aux Almadies ! Je fais mon jus de mangue et gingembre chaque matin avant d'aller travailler. Vraiment puissant. »" },
  { img: "/products/b581bd03bfd9.webp", who: "Kouamé, Abidjan", text: "« Le livreur est venu à Cocody, j'ai testé devant lui avant de payer par Wave. Zéro stress, qualité impeccable. »" },
];

export function Reviews() {
  return (
    <section className="bg-surface md:bg-transparent border-y md:border-y-0 border-border py-xl md:py-2xl">
      <div className="max-w-[1200px] mx-auto px-sm md:px-md flex flex-col gap-md md:gap-lg">
        <div className="flex flex-col gap-1 md:text-center">
          <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface md:text-on-background text-balance">Ils l&apos;utilisent déjà chaque jour</h2>
          <p className="font-body text-body-sm md:text-body-md text-muted">Plus de 1 200 clients satisfaits en Afrique francophone</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-sm md:gap-md items-stretch">
          {REVIEWS.map((r) => (
            <article key={r.who} className="bg-background md:bg-surface border border-border rounded-card p-sm md:p-md md:shadow-[0_8px_24px_rgba(20,17,15,0.08)] flex flex-col gap-xs md:gap-sm h-full">
              <div className="flex items-center gap-xs">
                <Image src={r.img} alt={r.who} width={96} height={96} sizes="48px" className="w-12 h-12 rounded-full object-cover border border-border" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-xs">
                    <span className="font-label text-label-lg text-on-surface">{r.who}</span>
                    <Verified />
                  </div>
                  <div role="img" aria-label="5 sur 5 étoiles" className="flex items-center text-gold">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span key={i} className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">star</span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-background md:text-muted">{r.text}</p>
            </article>
          ))}
          <article className="bg-primary-tint border border-primary/20 rounded-card p-sm md:p-md flex flex-col gap-xs md:gap-sm h-full">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-primary">Message WhatsApp — Fatou, Douala</span>
              <span className="font-label text-label-sm text-muted">10:42</span>
            </div>
            <div className="bg-surface rounded-input p-sm border border-border shadow-sm flex-1 flex flex-col justify-between">
              <p className="font-body text-body-sm text-on-surface">
                Bonjour ! J&apos;ai bien reçu le pack de 2 pour ma sœur et moi à Bonapriso. La batterie tient super bien, merci beaucoup pour la rapidité !
              </p>
              <div className="flex justify-end items-center gap-1 mt-1 text-info">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">done_all</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
