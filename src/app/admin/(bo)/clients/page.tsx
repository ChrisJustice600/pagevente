import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatFCFA } from "@/lib/pricing";
import {
  customerKpis, getCustomerDetail, isSegment, listCountries, listCustomers, segmentCounts, segmentOf, SEGMENTS,
} from "@/lib/admin/customers";
import { saveCustomerNote } from "@/app/actions/admin-customers";

export const metadata: Metadata = { title: "Clients" };

type SP = Promise<{ segment?: string; pays?: string; id?: string }>;
const card = "bg-surface border border-border rounded-card shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
const initials = (n: string) => n.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
const CHIP = {
  vip: ["bg-gold-tint text-on-gold-tint", "VIP"],
  recurrent: ["bg-primary-tint text-on-primary-tint", "Récurrent"],
  relance: ["bg-surface-alt border border-border text-muted", "À relancer"],
  nouveau: ["bg-surface-alt border border-border text-muted", "Nouveau"],
} as const;
const dayWord = (d: Date | string | null) => {
  if (!d) return "—";
  const n = Math.floor((Date.now() - new Date(d).getTime()) / 864e5);
  return n < 1 ? "Aujourd'hui" : n === 1 ? "Hier" : `Il y a ${n} j`;
};
const href = (segment: string, pays?: string, id?: string) => {
  const p = new URLSearchParams();
  if (segment !== "tous") p.set("segment", segment);
  if (pays) p.set("pays", pays);
  if (id) p.set("id", id);
  const s = p.toString();
  return `/admin/clients${s ? `?${s}` : ""}`;
};

export default function ClientsPage({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <div>
        <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">Base Clients</h1>
        <p className="font-body text-body-sm text-muted">Suivez vos acheteurs récurrents et relancez-les sur WhatsApp.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-24" />}><Kpis /></Suspense>
      <Suspense fallback={<Skeleton className="h-16" />}><Filters searchParams={searchParams} /></Suspense>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <Suspense fallback={<Skeleton className="h-96 xl:col-span-8" />}><Table searchParams={searchParams} /></Suspense>
        <Suspense fallback={<Skeleton className="h-96 xl:col-span-4" />}><Drawer searchParams={searchParams} /></Suspense>
      </div>
    </>
  );
}

function Skeleton({ className }: { className: string }) {
  return <div aria-hidden className={`${card} animate-pulse ${className}`} />;
}

async function Kpis() {
  const k = await customerKpis();
  const items = [
    ["Clients uniques", String(k.total), k.total ? "bg-primary-tint text-on-primary-tint" : "", ""],
    ["Clients récurrents (2+ cmd)", String(k.recurring), "bg-gold-tint text-on-gold-tint", k.total ? `${((k.recurring / k.total) * 100).toFixed(1).replace(".", ",")} %` : "—"],
    ["Panier moyen client", formatFCFA(k.avgBasket), "", ""],
    ["Taux de livraison réussie", k.successRate === null ? "—" : `${k.successRate.toFixed(1).replace(".", ",")} %`, "", ""],
  ];
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm">
      {items.map(([label, value, chipCls, chip]) => (
        <article key={label} className={`${card} p-md flex flex-col gap-1`}>
          <span className="font-label text-label-sm text-muted">{label}</span>
          <div className="flex items-baseline justify-between gap-xs">
            <span className="font-price font-extrabold text-price-md text-on-surface tabular-nums">{value}</span>
            {chip && <span className={`px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums ${chipCls}`}>{chip}</span>}
          </div>
        </article>
      ))}
    </section>
  );
}

async function Filters({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const segment = isSegment(sp.segment) ? sp.segment : "tous";
  const [counts, countries] = await Promise.all([segmentCounts(), listCountries()]);
  const labels = { tous: "Tous", vip: "VIP 3+ cmd", recurrent: "Récurrents", relance: "À relancer" };
  return (
    <section className={`${card} p-sm flex flex-col md:flex-row md:items-center justify-between gap-sm`}>
      <div className="flex items-center gap-xs flex-wrap">
        {SEGMENTS.map((s) => (
          <Link key={s} href={href(s, sp.pays)} aria-current={s === segment ? "page" : undefined}
            className={`h-8 px-sm rounded-full font-label text-label-sm tabular-nums inline-flex items-center ${s === segment ? "bg-primary text-on-primary" : "bg-background border border-border text-on-surface"}`}>
            {labels[s]} ({counts[s]})
          </Link>
        ))}
      </div>
      <form action="/admin/clients" className="flex items-center gap-xs">
        {segment !== "tous" && <input type="hidden" name="segment" value={segment} />}
        <select name="pays" aria-label="Pays" defaultValue={sp.pays ?? ""}
          className="h-10 px-sm bg-background border border-border rounded-input font-label text-label-sm text-on-surface">
          <option value="">Tous les pays</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="h-10 px-sm rounded-button bg-surface border border-border font-label text-label-sm hover:bg-background">Filtrer</button>
      </form>
    </section>
  );
}

async function Table({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const rows = await listCustomers({ segment: sp.segment, pays: sp.pays });
  const segment = isSegment(sp.segment) ? sp.segment : "tous";
  return (
    <section className={`xl:col-span-8 ${card} p-md flex flex-col gap-sm`}>
      {rows.length === 0 ? (
        <p className="font-body text-body-sm text-muted py-md text-center">Aucun client dans ce segment.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-muted font-label text-label-sm">
                {["Client", "Téléphone & WhatsApp", "Ville / Pays", "Commandes", "Total dépensé", "Segment"].map((h) => <th key={h} className="p-xs">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-body text-body-sm">
              {rows.map((c) => {
                const [cls, label] = CHIP[segmentOf(c)];
                const selected = String(c.id) === sp.id;
                return (
                  <tr key={c.id} className={selected ? "bg-primary-tint/30" : "hover:bg-background"}>
                    <td className="p-xs">
                      <Link href={href(segment, sp.pays, String(c.id))} className="flex items-center gap-xs">
                        <span className="w-8 h-8 rounded-full bg-primary-tint text-on-primary-tint flex items-center justify-center font-label text-label-sm shrink-0">{initials(c.name)}</span>
                        <span>
                          <span className="font-label text-on-surface block">{c.name}</span>
                          <span className="text-muted text-label-sm">Dernière : {dayWord(c.last)}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="p-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="text-muted tabular-nums">+{c.phone}</span>
                        <a href={`https://wa.me/${c.phone}`} aria-label={`WhatsApp ${c.name}`} className="px-1.5 py-0.5 rounded bg-whatsapp text-whatsapp-text font-label text-label-sm">WA</a>
                      </div>
                    </td>
                    <td className="p-xs">{c.city}{c.country && `, ${c.country}`}</td>
                    <td className="p-xs font-label tabular-nums">{c.n} cmd</td>
                    <td className="p-xs font-price font-bold tabular-nums">{formatFCFA(c.spent)}</td>
                    <td className="p-xs"><span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${cls}`}>{label}</span></td>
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

async function Drawer({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const id = /^\d+$/.test(sp.id ?? "") ? Number(sp.id) : null;
  const c = id ? await getCustomerDetail(id) : null;
  if (!c) {
    return (
      <aside className={`xl:col-span-4 ${card} p-md`}>
        <p className="font-body text-body-sm text-muted">Sélectionnez un client pour voir sa fiche.</p>
      </aside>
    );
  }
  const [cls, label] = CHIP[segmentOf(c)];
  async function save(fd: FormData) {
    "use server";
    await saveCustomerNote(c!.id, String(fd.get("note") ?? ""));
  }
  return (
    <aside className={`xl:col-span-4 ${card} p-md flex flex-col gap-sm`}>
      <div className="flex items-center gap-xs border-b border-border pb-xs">
        <span className="w-10 h-10 rounded-full bg-primary-tint text-on-primary-tint flex items-center justify-center font-label text-label-sm">{initials(c.name)}</span>
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface">{c.name}</h2>
          <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${cls}`}>{label} • {c.n} cmd</span>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-body text-body-sm text-on-surface tabular-nums">+{c.phone}</span>
        <span className="font-body text-body-sm text-muted">{c.city}{c.country && ` (${c.country})`}</span>
      </div>
      <div className="grid grid-cols-2 gap-xs">
        <a href={`tel:+${c.phone}`} className="h-10 rounded-button bg-background border border-border text-on-surface font-label text-label-sm flex items-center justify-center gap-1.5">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">call</span>
          <span>Appeler</span>
        </a>
        <a href={`https://wa.me/${c.phone}`} className="h-10 rounded-button bg-whatsapp text-whatsapp-text font-label text-label-sm flex items-center justify-center gap-1.5">
          <span>Relancer WA</span>
        </a>
      </div>
      <div className="grid grid-cols-2 gap-xs p-sm rounded-card bg-background border border-border">
        <div>
          <span className="font-label text-label-sm text-muted block">Total commandes</span>
          <span className="font-label text-body-md text-on-surface tabular-nums">{c.n}</span>
        </div>
        <div>
          <span className="font-label text-label-sm text-muted block">Total dépensé</span>
          <span className="font-price font-extrabold text-body-md text-primary tabular-nums">{formatFCFA(c.spent)}</span>
        </div>
      </div>
      <div className="flex flex-col gap-xs">
        <span className="font-label text-label-sm text-on-surface">Historique récent</span>
        {c.orders.length === 0 && <p className="font-body text-body-sm text-muted">Aucune commande.</p>}
        {c.orders.map((o) => (
          <Link key={o.id} href={`/admin/commandes?id=${o.id}`} className="p-xs rounded-input bg-background border border-border flex items-center justify-between text-body-sm hover:border-primary">
            <span>
              <span className="font-label text-on-surface block tabular-nums">#{o.number}</span>
              <span className="text-muted text-label-sm">{o.qty} × {o.product}</span>
            </span>
            <span className="font-price font-bold tabular-nums">{formatFCFA(o.total)}</span>
          </Link>
        ))}
      </div>
      <form action={save} className="flex flex-col gap-xs pt-xs border-t border-border">
        <label htmlFor="client-note" className="font-label text-label-sm text-on-surface">Note vendeur (préférence livraison)</label>
        <textarea id="client-note" name="note" rows={3} maxLength={1000} defaultValue={c.note}
          className="w-full p-xs bg-background border border-border rounded-input font-body text-body-sm" />
        <button type="submit" className="h-10 rounded-button bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm">Enregistrer la note</button>
      </form>
    </aside>
  );
}
