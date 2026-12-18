"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  return (
    <Button type="button" variant="ghost" size="icon" aria-label="Se déconnecter" title="Se déconnecter"
      onClick={async () => { await authClient.signOut(); router.replace("/admin/login"); router.refresh(); }}
      className="rounded-input bg-surface/10 hover:bg-surface/20 text-surface hover:text-surface">
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>
    </Button>
  );
}
