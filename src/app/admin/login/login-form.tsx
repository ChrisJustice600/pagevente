"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const input =
  "h-11 px-sm bg-background border border-border rounded-input font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    const { error } = await authClient.signIn.email({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    setPending(false);
    if (error) {
      setError(error.status === 429 ? "Trop de tentatives. Réessayez dans une minute." : "Email ou mot de passe incorrect.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-sm">
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="font-label text-label-sm text-on-surface">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className={input} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="font-label text-label-sm text-on-surface">Mot de passe</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {error && <p role="alert" className="font-label text-label-sm text-error">{error}</p>}
      <button type="submit" disabled={pending}
        className="h-11 rounded-button bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary font-label text-label-lg">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
