import type { Metadata } from "next";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion — Backoffice Afrique Élite", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-surface-alt flex items-center justify-center p-md">
      <Card className="w-full max-w-sm px-md">
        <div className="flex items-center gap-xs">
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary text-on-primary">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="font-headline text-headline-sm text-on-surface">Afrique Élite</h1>
            <span className="font-label text-label-sm text-muted-foreground">Backoffice Vendeur</span>
          </div>
        </div>
        <LoginForm />
      </Card>
    </main>
  );
}
