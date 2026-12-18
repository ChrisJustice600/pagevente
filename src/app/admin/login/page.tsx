import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion — Backoffice Afrique Élite", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-surface-alt flex items-center justify-center p-md">
      <div className="w-full max-w-sm bg-surface border border-border rounded-card p-md shadow-[0_8px_24px_rgba(20,17,15,0.08)] flex flex-col gap-md">
        <div className="flex items-center gap-xs">
          <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>
          </span>
          <div>
            <h1 className="font-headline text-headline-sm text-on-surface">Afrique Élite</h1>
            <span className="font-label text-label-sm text-muted">Backoffice Vendeur</span>
          </div>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
