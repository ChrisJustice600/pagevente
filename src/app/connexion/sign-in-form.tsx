"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const input =
  "h-11 px-sm bg-background border border-border rounded-input font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary";
const callbacks = { callbackURL: "/compte", errorCallbackURL: "/connexion" };

export function CustomerSignIn({ google, error: initialError }: { google: boolean; error: string }) {
  const [error, setError] = useState(initialError);
  const [sentTo, setSentTo] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    setPending(true);
    setError("");
    const { error } = await authClient.signIn.magicLink({ email, ...callbacks });
    setPending(false);
    if (error) {
      setError(error.status === 429 ? "Trop de demandes. Réessayez dans une minute." : "Envoi impossible. Vérifiez l'adresse et réessayez.");
      return;
    }
    setSentTo(email);
  }

  async function withGoogle() {
    setError("");
    const { error } = await authClient.signIn.social({ provider: "google", ...callbacks });
    if (error) setError("Connexion Google indisponible. Utilisez le lien par email.");
  }

  if (sentTo) {
    return (
      <div role="status" className="flex flex-col gap-xs bg-surface-alt border border-border rounded-input p-sm">
        <p className="font-label text-label-lg text-on-surface">Lien envoyé</p>
        <p className="font-body text-body-sm text-muted">Ouvrez l&apos;email reçu à <strong className="text-on-surface">{sentTo}</strong> et cliquez sur le lien. Il est valable 5 minutes.</p>
        <button type="button" onClick={() => setSentTo("")} className="self-start font-label text-label-sm text-primary underline">Changer d&apos;adresse</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-sm">
      <form onSubmit={onSubmit} className="flex flex-col gap-sm">
        <div className="flex flex-col gap-1">
          <label htmlFor="customer-email" className="font-label text-label-sm text-on-surface">Email</label>
          <input id="customer-email" name="email" type="email" required autoComplete="email" className={input} />
        </div>
        {error && <p role="alert" className="font-label text-label-sm text-error">{error}</p>}
        <button type="submit" disabled={pending}
          className="h-11 rounded-button bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary font-label text-label-lg">
          {pending ? "Envoi…" : "Recevoir un lien de connexion"}
        </button>
      </form>
      {google && (
        <>
          <div className="flex items-center gap-xs text-muted font-label text-label-sm" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />ou<span className="h-px flex-1 bg-border" />
          </div>
          <button type="button" onClick={withGoogle}
            className="h-11 rounded-button bg-surface border border-border hover:bg-surface-alt text-on-surface font-label text-label-lg flex items-center justify-center gap-xs">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            Continuer avec Google
          </button>
        </>
      )}
    </div>
  );
}
