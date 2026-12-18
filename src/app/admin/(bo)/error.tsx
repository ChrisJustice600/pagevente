"use client";

export default function BackofficeError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="bg-surface border border-border rounded-card p-md flex flex-col gap-sm items-start">
      <h1 className="font-headline text-headline-sm text-on-surface">Une erreur est survenue</h1>
      <p className="font-body text-body-sm text-muted">L&apos;action n&apos;a pas pu aboutir. Réessayez dans un instant.</p>
      <button type="button" onClick={reset}
        className="h-10 px-sm rounded-button bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm">Réessayer</button>
    </div>
  );
}
