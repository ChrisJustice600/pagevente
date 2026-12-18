import { Suspense } from "react";
import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { SidebarNav } from "./sidebar-nav";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = {
  title: { template: "%s — Backoffice Afrique Élite", default: "Backoffice Afrique Élite" },
  robots: { index: false },
};

const card = "bg-surface border border-border rounded-card shadow-[0_8px_24px_rgba(20,17,15,0.08)]";

export default function BackofficeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface-alt text-on-surface">
      <aside className="w-full lg:w-[260px] shrink-0 bg-on-background text-surface p-md flex flex-col justify-between gap-lg">
        <SidebarNav newOrdersBadge={<Suspense fallback={null}><NewOrdersBadge /></Suspense>} />
        <div className="hidden lg:flex pt-md border-t border-surface/15 items-center justify-between gap-xs">
          <Suspense fallback={<span className="font-label text-label-sm text-surface/70">…</span>}>
            <MerchantCard />
          </Suspense>
          <SignOutButton />
        </div>
      </aside>

      <main id="top" className="flex-1 min-w-0 p-md lg:p-lg flex flex-col gap-md">
        <header className={`${card} p-sm md:p-md flex flex-col md:flex-row md:items-center justify-between gap-sm`}>
          <form action="/admin/commandes" className="relative flex-1 max-w-md" role="search">
            <span className="material-symbols-outlined text-[20px] text-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true">search</span>
            <label htmlFor="bo-search" className="sr-only">Rechercher</label>
            <input id="bo-search" name="q" type="search" placeholder="Rechercher n°, client, téléphone..."
              className="w-full h-11 pl-10 pr-sm bg-background border border-border rounded-input font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </form>
          <Suspense fallback={<div className="w-11 h-11 rounded-full bg-primary-tint" />}>
            <UserAvatar />
          </Suspense>
        </header>
        {children}
      </main>
    </div>
  );
}

const initials = (name: string) => name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

async function UserAvatar() {
  const user = await requireAdmin();
  return (
    <div title={user.email} className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm">
      {initials(user.name)}
    </div>
  );
}

async function MerchantCard() {
  const user = await requireAdmin();
  return (
    <div className="flex items-center gap-xs min-w-0">
      <span className="w-9 h-9 rounded-full bg-surface/15 flex items-center justify-center font-label text-label-sm shrink-0">{initials(user.name)}</span>
      <div className="min-w-0">
        <span className="font-label text-label-sm text-surface block truncate">{user.name}</span>
        <span className="font-body text-body-sm text-surface/70 block truncate">FCFA</span>
      </div>
    </div>
  );
}

async function NewOrdersBadge() {
  await requireAdmin();
  const [{ n }] = await db.select({ n: count() }).from(orders).where(eq(orders.status, "nouvelle"));
  if (!n) return null;
  return <span className="px-2 py-0.5 rounded-full bg-gold text-on-background font-label text-label-sm tabular-nums">{n}</span>;
}
