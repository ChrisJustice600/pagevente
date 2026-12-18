import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { googleEnabled } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { CustomerSignIn } from "./sign-in-form";

export const metadata: Metadata = { title: "Connexion — FreshBlend", robots: { index: false } };

const ERRORS: Record<string, string> = {
  EXPIRED_TOKEN: "Ce lien a expiré. Demandez-en un nouveau.",
  INVALID_TOKEN: "Ce lien n'est plus valide. Demandez-en un nouveau.",
};

async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  await connection(); // read Google config at request time, not at build
  const { error } = await searchParams;
  const code = typeof error === "string" ? error : undefined;
  return <CustomerSignIn google={googleEnabled} error={code ? (ERRORS[code] ?? "La connexion a échoué. Réessayez.") : ""} />;
}

export default function ConnexionPage(props: { searchParams: Promise<{ error?: string | string[] }> }) {
  return (
    <main className="min-h-screen bg-surface-alt flex items-center justify-center p-md">
      <Card className="w-full max-w-sm px-md">
        <div className="flex flex-col gap-1">
          <Link href="/" className="font-headline text-headline-sm text-primary">FreshBlend</Link>
          <h1 className="font-headline text-headline-md text-on-surface">Mon compte</h1>
          <p className="font-body text-body-sm text-muted-foreground">Connectez-vous pour suivre vos commandes. Pas de mot de passe : on vous envoie un lien.</p>
        </div>
        <Suspense fallback={<div className="h-40" />}>
          <SignIn searchParams={props.searchParams} />
        </Suspense>
      </Card>
    </main>
  );
}
