"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button type="button" aria-label="Se déconnecter" title="Se déconnecter"
      onClick={async () => { await authClient.signOut(); router.replace("/admin/login"); router.refresh(); }}
      className="w-11 h-11 shrink-0 rounded-input bg-surface/10 hover:bg-surface/20 flex items-center justify-center text-surface">
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>
    </button>
  );
}
