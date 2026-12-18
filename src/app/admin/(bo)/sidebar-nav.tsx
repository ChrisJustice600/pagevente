"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-xs">
          <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>
          </span>
          <div>
            <span className="font-headline text-headline-sm text-surface block">Afrique Élite</span>
            <span className="font-label text-label-sm text-surface/70">Backoffice Vendeur</span>
          </div>
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open} aria-controls="bo-nav"
          className="lg:hidden w-11 h-11 rounded-input bg-surface/10 flex items-center justify-center text-surface">
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{open ? "close" : "menu"}</span>
        </button>
      </div>

      <nav id="bo-nav" aria-label="Navigation principale" className={`${open ? "flex" : "hidden"} lg:flex flex-col gap-1`}>
        {NAV.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href) && item.href !== "/";
          return (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
              className={`flex items-center justify-between px-sm py-2.5 rounded-input font-label text-label-sm ${
                active ? "bg-primary text-on-primary" : "text-surface/80 hover:bg-surface/10"}`}>
              <span className="flex items-center gap-xs">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </span>
              {"badge" in item && newOrdersBadge}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
