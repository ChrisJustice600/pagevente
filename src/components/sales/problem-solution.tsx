import Image from "next/image";

export function ProblemSolution() {
  return (
    <section className="bg-surface border-y border-border py-xl md:py-2xl">
      <div className="max-w-[1200px] mx-auto px-sm md:px-md grid grid-cols-1 md:grid-cols-12 gap-md md:gap-xl items-center">
        <div className="md:col-span-6">
          <Image
            src="/products/a689d62f45f8.webp"
            alt="Jeune femme africaine préparant un smoothie frais à la maison"
            width={1200}
            height={896}
            sizes="(min-width: 1280px) 576px, (min-width: 768px) 50vw, 100vw"
            className="w-full aspect-[4/3] object-cover rounded-image shadow-[0_8px_24px_rgba(20,17,15,0.08)]"
          />
        </div>
        <div className="md:col-span-6 flex flex-col gap-sm">
          <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface text-balance">
            Fini les jus industriels trop sucrés et les mixeurs encombrants
          </h2>
          <p className="font-body text-body-md text-muted-foreground max-w-prose text-pretty">
            Le matin ou au bureau, sortir un gros mixeur de cuisine prend du temps et demande une prise électrique. Avec <strong>FreshBlend Pro</strong>, vous mixez mangue, ananas, gingembre ou bissap directement dans votre gourde en 30 secondes, où que vous soyez.
          </p>
        </div>
      </div>
    </section>
  );
}
