import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatFCFA } from "@/lib/pricing";
import { sourceLabel } from "@/lib/campaign-sources";
import {
  getOrderDetail, isStatus, listCouriers, listOrders, listSources, STATUS_LABELS, statusCounts, PAGE_SIZE } from "@/lib/admin/orders";
import { BulkConfirm } from "./bulk-confirm";
import { NoteForm, WhatsAppMessage } from "./drawer-forms";
import { CourierSelect, StatusSelect } from "./row-controls";

export const metadata: Metadata = { title: "Commandes" };

type SP = Record<string, string | string[] | undefined>;
type Params = { statut?: string; q?: string; source?: string; ville?: string; id?: string; page?: string };

const card = "bg-surface border border-border rounded-card shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
const chip = "font-label text-label-sm";
const STATUS_CHIP: Record<string, string> = {
  nouvelle: "bg-info text-surface",
  a_confirmer: "bg-gold-tint text-on-gold-tint",
  confirmee: "bg-surface-alt text-on-surface border border-border",
  en_livraison: "bg-primary-tint text-on-primary-tint",
  livree: "bg-success text-surface",
  annulee: "bg-error/10 text-error",
  injoignable: "bg-error/10 text-error",
};
const TABS = ["all", "nouvelle", "a_confirmer", "confirmee", "en_livraison", "livree", "annulee", "injoignable"] as const;
const TAB_LABELS: Record<string, string> = {
  all: "Toutes", nouvelle: "Nouvelles", a_confirmer: "À confirmer", confirmee: "Confirmées",
  en_livraison: "En livraison", livree: "Livrées", annulee: "Annulées", injoignable: "Injoignables",
};
const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const href = (p: Params, over: Partial<Params>) => {
  const u = new URLSearchParams();
  // switching status tab restarts at page 1; opening an order keeps the page
  for (const [k, v] of Object.entries({ ...p, ...("statut" in over ? { page: undefined } : {}), ...over })) if (v) u.set(k, v);
  const s = u.toString();
  return `/admin/commandes${s ? `?${s}` : ""}`;
};
const fmtDate = (d: Date) => d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Abidjan" });
const pulse = "animate-pulse bg-surface-alt rounded-input";

export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <Suspense fallback={<div className={`${pulse} h-96`} />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const raw = await searchParams;
  const p: Params = { statut: first(raw.statut), q: first(raw.q), source: first(raw.source), ville: first(raw.ville), id: first(raw.id), page: first(raw.page) };
  const exportQs = new URLSearchParams(Object.entries({ ...p, id: undefined, page: undefined }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-sm">
        <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">Commandes COD</h1>
        <div className="flex flex-wrap items-center gap-xs">
          <BulkConfirm />
          {/* plain <a>: Route Handler download, not a page navigation */}
          <a href={`/admin/commandes/export${exportQs ? `?${exportQs}` : ""}`}
            className="px-sm py-2 bg-surface border border-border text-on-surface rounded-button font-label text-label-sm">
            Exporter CSV
          </a>
        </div>
      </div>

      <Suspense fallback={<div className={`${pulse} h-10`} />}>
        <Tabs p={p} />
      </Suspense>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <section className={`xl:col-span-8 ${card} p-md flex flex-col gap-sm min-w-0`}>
          <Suspense fallback={<div className={`${pulse} h-10`} />}>
            <Filters p={p} />
          </Suspense>
          <Suspense fallback={<div className={`${pulse} h-64`} />}>
            <Table p={p} />
          </Suspense>
        </section>
        <aside className={`xl:col-span-4 ${card} p-md flex flex-col gap-sm`}>
          <Suspense fallback={<div className={`${pulse} h-96`} />}>
            <Drawer id={p.id} />
          </Suspense>
        </aside>
      </div>
    </>
  );
}

async function Tabs({ p }: { p: Params }) {
  const counts = await statusCounts();
  const active = isStatus(p.statut) ? p.statut : "all";
  return (
    <nav aria-label="Statuts" className="flex flex-wrap items-center gap-xs">
      {TABS.map((t) => (
        <Link key={t} href={href(p, { statut: t === "all" ? undefined : t, id: undefined })}
          aria-current={t === active ? "page" : undefined}
          className={`px-sm py-2 rounded-full ${chip} ${t === active ? "bg-primary text-on-primary" : "bg-surface border border-border text-on-surface"}`}>
          {TAB_LABELS[t]} ({counts[t]})
        </Link>
      ))}
    </nav>
  );
}

async function Filters({ p }: { p: Params }) {
  const sources = await listSources();
  const field = "h-[40px] px-xs bg-background border border-border rounded-input font-label text-label-sm";
  return (
    <form method="get" className="grid grid-cols-2 sm:grid-cols-5 gap-xs">
      {p.statut && <input type="hidden" name="statut" value={p.statut} />}
      <input type="search" name="q" defaultValue={p.q} placeholder="N°, client, tél." aria-label="Recherche" className={field} />
      <input type="text" name="ville" defaultValue={p.ville} placeholder="Ville" aria-label="Ville" className={field} />
      <select name="source" defaultValue={p.source ?? ""} aria-label="Source" className={field}>
        <option value="">Toutes sources</option>
        {sources.map((s) => <option key={s} value={s}>{sourceLabel(s)}</option>)}
      </select>
      <button type="submit" className="h-[40px] px-sm bg-primary text-on-primary rounded-button font-label text-label-sm">Filtrer</button>
      <Link href={href({ statut: p.statut }, {})} className="h-[40px] flex items-center justify-center bg-surface border border-border rounded-button font-label text-label-sm">Réinitialiser</Link>
    </form>
  );
}

async function Table({ p }: { p: Params }) {
  const page = Math.max(1, Math.min(1000, Number(p.page) || 1));
  const [rows, couriers] = await Promise.all([
    listOrders({ status: p.statut, q: p.q, source: p.source, city: p.ville, page }),
    listCouriers(),
  ]);
  if (!rows.length) {
    return <p className="p-md text-center font-body text-body-sm text-muted">Aucune commande ne correspond à ces filtres.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border bg-surface-alt font-label text-label-sm text-muted">
            <th className="p-xs"><span className="sr-only">Sélection</span></th>
            <th className="p-xs">N°</th>
            <th className="p-xs">Client &amp; Tél</th>
            <th className="p-xs">Ville</th>
            <th className="p-xs">Produit &amp; Montant</th>
            <th className="p-xs">Source</th>
            <th className="p-xs">Statut</th>
            <th className="p-xs">Livreur</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border font-body text-body-sm">
          {rows.map((r) => (
            <tr key={r.id} className={`hover:bg-background ${String(r.id) === p.id ? "bg-primary-tint/40" : ""}`}>
              <td className="p-xs"><input type="checkbox" name="ids" value={r.id} aria-label={`Sélectionner ${r.number}`} /></td>
              <td className="p-xs font-label tabular-nums">
                <Link href={href(p, { id: String(r.id) })} className="text-primary underline">#{r.number}</Link>
                <span className="block text-muted font-body text-label-sm">{fmtDate(r.createdAt)}</span>
              </td>
              <td className="p-xs">
                <span className="font-label text-on-surface block">{r.customerName}</span>
                <div className="flex items-center gap-1 pt-0.5">
                  <span className="text-muted tabular-nums">+{r.phone}</span>
                  <a href={`tel:+${r.phone}`} className={`px-1.5 py-0.5 rounded bg-surface-alt border border-border text-on-surface ${chip}`}>Appeler</a>
                  <a href={`https://wa.me/${r.phone}`} target="_blank" rel="noopener noreferrer" className={`px-1.5 py-0.5 rounded bg-whatsapp text-whatsapp-text ${chip}`}>WA</a>
                </div>
              </td>
              <td className="p-xs">{r.city}</td>
              <td className="p-xs">
                <span className="block text-muted">{r.qty} × {r.color} • {r.capacity}</span>
                <span className="font-price font-bold tabular-nums">{formatFCFA(r.total)}</span>
              </td>
              <td className="p-xs"><span className={`px-2 py-0.5 rounded-full bg-surface-alt border border-border ${chip}`}>{sourceLabel(r.source)}</span></td>
              <td className="p-xs">
                <StatusSelect key={`${r.id}-${r.status}`} orderId={r.id} label={`Statut ${r.number}`} value={r.status} options={STATUS_OPTIONS}
                  className={`h-8 px-2 rounded-full border-0 ${chip} ${STATUS_CHIP[r.status]}`} />
              </td>
              <td className="p-xs"><CourierSelect key={`${r.id}-${r.courierId}`} orderId={r.id} label={`Livreur ${r.number}`} value={r.courierId} couriers={couriers} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {(page > 1 || rows.length === PAGE_SIZE) && (
        <nav aria-label="Pagination" className="flex items-center justify-between pt-sm font-label text-label-sm">
          {page > 1 ? <Link href={href(p, { page: String(page - 1), id: undefined })} className="px-sm py-2 rounded-button border border-border">← Précédent</Link> : <span />}
          <span className="text-muted">Page {page}</span>
          {rows.length === PAGE_SIZE ? <Link href={href(p, { page: String(page + 1), id: undefined })} className="px-sm py-2 rounded-button border border-border">Suivant →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}

async function Drawer({ id }: { id?: string }) {
  const n = Number(id);
  const o = id && Number.isInteger(n) && n > 0 ? await getOrderDetail(n) : null;
  if (!o) {
    return <p className="font-body text-body-sm text-muted">Sélectionnez une commande pour voir son détail.</p>;
  }
  const amount = formatFCFA(o.total);
  const msg = `Bonjour ${o.customerName.split(" ")[0]}, votre commande #${o.number} (${amount}) est prête pour livraison à ${o.city}. Confirmez-vous votre disponibilité ?`;
  return (
    <>
      <div className="flex items-center justify-between border-b border-border pb-xs">
        <h2 className="font-headline text-headline-sm text-on-surface">Commande #{o.number}</h2>
        <span className={`px-sm py-0.5 rounded-full ${chip} ${STATUS_CHIP[o.status]}`}>{STATUS_LABELS[o.status]}</span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-label text-label-lg text-on-surface">{o.customerName}</span>
        <span className="font-body text-body-sm text-muted tabular-nums">+{o.phone}</span>
        <span className="font-body text-body-sm text-on-surface">{o.city}</span>
      </div>
      <div className="p-sm bg-background border border-border rounded-input flex items-center justify-between gap-xs">
        <span className="font-body text-body-sm text-on-surface">{o.qty} × {o.color} • {o.capacity}</span>
        <span className="font-price text-price-md text-on-surface tabular-nums">{amount}</span>
      </div>
      <WhatsAppMessage key={o.id} phone={o.phone} initial={msg} />
      <NoteForm key={`n${o.id}`} orderId={o.id} initial={o.internalNote ?? ""} />
      <div className="pt-xs border-t border-border flex flex-col gap-1 font-body text-body-sm">
        <span className="font-label text-label-sm text-muted">Historique</span>
        <span className="text-on-surface">• {fmtDate(o.createdAt)} — Commande reçue ({sourceLabel(o.source)})</span>
        {o.events.map((e) => <span key={e.id} className="text-muted">• {fmtDate(e.createdAt)} — {e.label}</span>)}
      </div>
    </>
  );
}
