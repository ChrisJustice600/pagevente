import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatFCFA } from "@/lib/pricing";
import { courierCash, deliveryKpis, isTab, listDeliveries, tabCounts, TABS, type Tab } from "@/lib/admin/deliveries";
import { settleCourierCash } from "@/app/actions/admin-deliveries";

export const metadata: Metadata = { title: "Livraisons" };

type SP = Promise<{ statut?: string }>;
const card = "bg-surface border border-border rounded-card shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
const TAB_LABELS: Record<Tab, string> = { toutes: "Toutes", en_cours: "En cours", livree: "Livrées", echec: "Échec / Reporté" };
const STATUS_CHIP = {
  en_livraison: ["bg-primary-tint text-on-primary-tint", "En cours"],
  livree: ["bg-success text-surface", "Livrée"],
  injoignable: ["bg-gold-tint text-on-gold-tint", "Injoignable • Reporté"],
} as const;

export default function DeliveriesPage({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <div>
        <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">Livraisons &amp; Livreurs</h1>
        <p className="font-body text-body-sm text-muted">Suivez les tournées du jour, le cash collecté en FCFA et les zones de livraison COD.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-24" />}><Kpis /></Suspense>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <Suspense fallback={<Skeleton className="h-96 xl:col-span-8" />}><Deliveries searchParams={searchParams} /></Suspense>
        <aside className="xl:col-span-4 flex flex-col gap-md">
          <Suspense fallback={<Skeleton className="h-64" />}><Couriers /></Suspense>
          <section className={`${card} p-md flex flex-col gap-xs`}>
            <h2 className="font-headline text-headline-sm text-on-surface">Délais &amp; Tarifs par zone</h2>
            <div className="flex items-center justify-between py-1 border-b border-border text-body-sm">
              <span className="text-on-surface">Abidjan &amp; Dakar (24h)</span>
              <span className="font-label text-primary">Gratuit</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-border text-body-sm">
              <span className="text-on-surface">Douala &amp; Yaoundé (48h)</span>
              <span className="font-label text-on-surface tabular-nums">1 500 FCFA</span>
            </div>
            <div className="flex items-center justify-between py-1 text-body-sm">
              <span className="text-on-surface">Bamako, Lomé, Cotonou (72h)</span>
              <span className="font-label text-on-surface tabular-nums">2 500 FCFA</span>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

function Skeleton({ className }: { className: string }) {
  return <div aria-hidden className={`${card} animate-pulse ${className}`} />;
}

async function Kpis() {
  const k = await deliveryKpis();
  const items = [
    ["Colis en tournée", String(k.inTransit), "bg-primary-tint text-on-primary-tint", `${k.couriersActive} livreur${k.couriersActive > 1 ? "s" : ""} actif${k.couriersActive > 1 ? "s" : ""}`, ""],
    ["Livrés aujourd'hui", String(k.deliveredToday), "", "", ""],
    ["Encaissement COD du jour", formatFCFA(k.codToday), "bg-gold-tint text-on-gold-tint", `À verser : ${formatFCFA(k.toRemit)}`, "text-primary"],
    ["Échecs / Reportés", String(k.failed), "bg-gold-tint text-on-gold-tint", k.failed ? "À reprogrammer" : "", ""],
  ];
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm">
      {items.map(([label, value, chipCls, chip, valCls]) => (
        <article key={label} className={`${card} p-md flex flex-col gap-1`}>
          <span className="font-label text-label-sm text-muted">{label}</span>
          <div className="flex items-baseline justify-between gap-xs flex-wrap">
            <span className={`font-price font-extrabold text-price-md tabular-nums ${valCls || "text-on-surface"}`}>{value}</span>
            {chip && <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${chipCls}`}>{chip}</span>}
          </div>
        </article>
      ))}
    </section>
  );
}

async function Deliveries({ searchParams }: { searchParams: SP }) {
  const { statut } = await searchParams;
  const tab: Tab = isTab(statut) ? statut : "toutes";
  const [rows, counts] = await Promise.all([listDeliveries(tab), tabCounts()]);
  return (
    <section className={`xl:col-span-8 ${card} p-md flex flex-col gap-sm`}>
      <div className="flex items-center gap-xs flex-wrap border-b border-border pb-sm">
        {(Object.keys(TABS) as Tab[]).map((t) => (
          <Link key={t} href={t === "toutes" ? "/admin/livraisons" : `/admin/livraisons?statut=${t}`} aria-current={t === tab ? "page" : undefined}
            className={`h-8 px-sm rounded-full font-label text-label-sm tabular-nums inline-flex items-center ${t === tab ? "bg-primary text-on-primary" : "bg-background border border-border text-on-surface"}`}>
            {TAB_LABELS[t]} ({counts[t]})
          </Link>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="font-body text-body-sm text-muted py-md text-center">Aucune livraison dans cette vue.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-muted font-label text-label-sm">
                {["Colis", "Client & Quartier", "Livreur", "Montant COD", "Statut", "Contact"].map((h) => <th key={h} className="p-xs">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-body text-body-sm">
              {rows.map((r) => {
                const [cls, label] = r.status in STATUS_CHIP ? STATUS_CHIP[r.status as keyof typeof STATUS_CHIP] : ["", r.status];
                return (
                  <tr key={r.id} className="hover:bg-background">
                    <td className="p-xs font-label tabular-nums"><Link href={`/admin/commandes?id=${r.id}`} className="hover:underline">#{r.number}</Link></td>
                    <td className="p-xs">
                      <span className="font-label text-on-surface block">{r.name}</span>
                      <span className="text-muted text-label-sm">{r.city}</span>
                    </td>
                    <td className="p-xs">{r.courier ?? <span className="text-muted">Non assigné</span>}</td>
                    <td className="p-xs font-price font-bold tabular-nums">{formatFCFA(r.total)}</td>
                    <td className="p-xs">
                      <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${cls}`}>
                        {r.status === "livree" && r.cashCollected ? "Livrée & Encaissée" : label}
                      </span>
                    </td>
                    <td className="p-xs">
                      <div className="flex items-center gap-1">
                        <a href={`tel:+${r.phone}`} className="px-2 py-1 rounded bg-surface-alt border border-border text-on-surface font-label text-label-sm">Appeler</a>
                        <a href={`https://wa.me/${r.phone}`} className="px-2 py-1 rounded bg-whatsapp text-whatsapp-text font-label text-label-sm">WA</a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

async function Couriers() {
  const list = await courierCash();
  return (
    <section className={`${card} p-md flex flex-col gap-sm`}>
      <div className="flex items-center justify-between border-b border-border pb-xs">
        <h2 className="font-headline text-headline-sm text-on-surface">Livreurs &amp; Caisse COD</h2>
        <span className="font-label text-label-sm text-muted">Aujourd&apos;hui</span>
      </div>
      {list.length === 0 && <p className="font-body text-body-sm text-muted">Aucun livreur actif.</p>}
      <div className="flex flex-col gap-xs">
        {list.map((c) => (
          <article key={c.id} className="p-sm rounded-card bg-background border border-border flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-body-sm text-on-surface">{c.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm tabular-nums">{c.delivered} / {c.assigned} colis</span>
            </div>
            <span className="font-body text-label-sm text-muted">{c.zone}</span>
            <div className="flex items-center justify-between pt-1">
              <span className={`font-price font-bold text-body-sm tabular-nums ${c.toRemit ? "text-primary" : "text-muted"}`}>{formatFCFA(c.toRemit)}</span>
              {c.toRemit > 0 ? (
                <form action={settleCourierCash.bind(null, c.id, c.pendingIds)}>
                  <button type="submit" className="h-8 px-xs rounded-input bg-primary text-on-primary font-label text-label-sm">Valider versement</button>
                </form>
              ) : (
                <span className="font-label text-label-sm text-success">Rien à verser</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
