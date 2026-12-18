import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background text-on-background font-body flex flex-col items-center justify-center gap-sm px-sm text-center">
      <h1 className="font-headline text-headline-md-mobile text-on-background">Commande introuvable</h1>
      <p className="text-body-md text-muted max-w-sm">Ce lien de commande n&apos;est pas valide. Vérifiez le lien reçu ou retournez à la boutique.</p>
      <Link href="/" className="min-h-[52px] px-md bg-primary text-on-primary hover:bg-primary-hover rounded-button font-label text-label-lg flex items-center justify-center">
        Retour à la boutique
      </Link>
    </main>
  );
}
