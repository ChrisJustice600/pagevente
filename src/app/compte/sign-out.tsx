"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function CustomerSignOut() {
  const router = useRouter();
  return (
    <button type="button"
      onClick={async () => { await authClient.signOut(); router.replace("/connexion"); router.refresh(); }}
      className="h-11 px-sm shrink-0 rounded-button border border-border bg-surface hover:bg-surface-alt font-label text-label-sm text-on-surface">
      Se déconnecter
    </button>
  );
}
