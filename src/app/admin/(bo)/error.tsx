"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function BackofficeError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Card role="alert" className="px-md items-start gap-sm!">
      <h1 className="font-headline text-headline-sm text-on-surface">Une erreur est survenue</h1>
      <p className="font-body text-body-sm text-muted-foreground">L&apos;action n&apos;a pas pu aboutir. Réessayez dans un instant.</p>
      <Button type="button" size="sm" onClick={reset}>Réessayer</Button>
    </Card>
  );
}
