import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background text-on-background font-body flex flex-col items-center justify-center gap-sm px-sm text-center">
      <h1 className="font-headline text-headline-md-mobile text-on-background">Commande introuvable</h1>
      <p className="text-body-md text-muted-foreground max-w-sm">Ce lien de commande n&apos;est pas valide. Vérifiez le lien reçu ou retournez à la boutique.</p>
      <Button asChild size="lg" className="h-auto min-h-[52px] px-md">
        <Link href="/">Retour à la boutique</Link>
      </Button>
    </main>
  );
}
