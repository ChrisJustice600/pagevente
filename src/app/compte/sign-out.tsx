"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function CustomerSignOut() {
  const router = useRouter();
  return (
    <Button type="button" variant="outline" size="default"
      onClick={async () => { await authClient.signOut(); router.replace("/connexion"); router.refresh(); }}
      className="text-label-sm text-on-surface">
      Se déconnecter
    </Button>
  );
}
