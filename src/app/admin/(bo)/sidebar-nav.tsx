"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const NAV = [
  { href: "/admin", icon: "dashboard", label: "Tableau de bord" },
  { href: "/admin/produits", icon: "inventory_2", label: "Produits" },
  { href: "/admin/commandes", icon: "receipt_long", label: "Commandes", badge: true },
  { href: "/", icon: "web", label: "Page de vente" },
  { href: "/admin/campagnes", icon: "campaign", label: "Liens & Campagnes" },
  { href: "/admin/clients", icon: "group", label: "Clients" },
  { href: "/admin/livraisons", icon: "local_shipping", label: "Livraisons" },
] as const;

export function SidebarNav({ newOrdersBadge }: { newOrdersBadge: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = (
    <>
      {NAV.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href) && item.href !== "/";
        return (
          <Button key={item.href} asChild variant="ghost" aria-current={active ? "page" : undefined}
            className={`justify-between h-auto px-sm py-2.5 rounded-input font-label text-label-sm ${
              active ? "bg-primary text-on-primary hover:bg-primary hover:text-on-primary" : "text-surface/80 hover:bg-surface/10 hover:text-surface/80"}`}>
            <Link href={item.href} onClick={() => setOpen(false)}>
              <span className="flex items-center gap-xs">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </span>
              {"badge" in item && newOrdersBadge}
            </Link>
          </Button>
        );
      })}
    </>
  );

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-xs">
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary text-on-primary">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>
            </AvatarFallback>
          </Avatar>
          <div>
            <span className="font-headline text-headline-sm text-surface block">Afrique Élite</span>
            <span className="font-label text-label-sm text-surface/70">Backoffice Vendeur</span>
          </div>
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Menu"
              className="lg:hidden rounded-input bg-surface/10 hover:bg-surface/20 text-surface hover:text-surface">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-on-background text-surface border-surface/15 p-md lg:hidden">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigation principale</SheetDescription>
            <nav aria-label="Navigation principale" className="flex flex-col gap-1 pt-lg">{links}</nav>
          </SheetContent>
        </Sheet>
      </div>

      <nav aria-label="Navigation principale" className="hidden lg:flex flex-col gap-1">{links}</nav>
    </div>
  );
}
