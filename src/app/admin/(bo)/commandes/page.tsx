import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatFCFA } from "@/lib/pricing";
import { sourceLabel } from "@/lib/campaign-sources";
import {
  getOrderDetail, isStatus, listCouriers, listOrders, listSources, STATUS_LABELS, statusCounts, PAGE_SIZE } from "@/lib/admin/orders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BulkConfirm } from "./bulk-confirm";
import { NoteForm, WhatsAppMessage } from "./drawer-forms";
import { CourierSelect, StatusSelect } from "./row-controls";

export const metadata: Metadata = { title: "Commandes" };

type SP = Record<string, string | string[] | undefined>;
type Params = { statut?: string; q?: string; source?: string; ville?: string; id?: string; page?: string };

const card = "p-md gap-sm shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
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
          <Button asChild variant="outline" size="sm">
            <a href={`/admin/commandes/export${exportQs ? `?${exportQs}` : ""}`}>Exporter CSV</a>
          </Button>
        </div>
      </div>

      <Suspense fallback={<div className={`${pulse} h-10`} />}>
        <Tabs p={p} />
      </Suspense>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <Card className={`xl:col-span-8 ${card} min-w-0`}>
          <Suspense fallback={<div className={`${pulse} h-10`} />}>
            <Filters p={p} />
          </Suspense>
          <Suspense fallback={<div className={`${pulse} h-64`} />}>
            <Table p={p} />
          </Suspense>
        </Card>
        <Card className={`xl:col-span-4 ${card}`}>
          <Suspense fallback={<div className={`${pulse} h-96`} />}>
            <Drawer id={p.id} />
          </Suspense>
        </Card>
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
        <Button key={t} asChild size="sm" variant={t === active ? "default" : "outline"} className="rounded-full">
          <Link href={href(p, { statut: t === "all" ? undefined : t, id: undefined })} aria-current={t === active ? "page" : undefined}>
            {TAB_LABELS[t]} ({counts[t]})
          </Link>
        </Button>
      ))}
    </nav>
  );
}

async function Filters({ p }: { p: Params }) {
  const sources = await listSources();
  const field = "h-10 font-label text-label-sm";
  return (
    <form method="get" className="grid grid-cols-2 sm:grid-cols-5 gap-xs">
      {p.statut && <input type="hidden" name="statut" value={p.statut} />}
      <Input type="search" name="q" defaultValue={p.q} placeholder="N°, client, tél." aria-label="Recherche" className={field} />
      <Input type="text" name="ville" defaultValue={p.ville} placeholder="Ville" aria-label="Ville" className={field} />
      <NativeSelect name="source" defaultValue={p.source ?? ""} aria-label="Source" className={field} containerClassName="w-full">
        <NativeSelectOption value="">Toutes sources</NativeSelectOption>
        {sources.map((s) => <NativeSelectOption key={s} value={s}>{sourceLabel(s)}</NativeSelectOption>)}
      </NativeSelect>
      <Button type="submit" className="h-10">Filtrer</Button>
      <Button asChild variant="outline" className="h-10"><Link href={href({ statut: p.statut }, {})}>Réinitialiser</Link></Button>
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
    return <p className="p-md text-center font-body text-body-sm text-muted-foreground">Aucune commande ne correspond à ces filtres.</p>;
  }
  return (
    <div>
      <UiTable>
        <TableHeader>
          <TableRow className="bg-surface-alt font-label text-label-sm text-muted-foreground hover:bg-surface-alt">
            <TableHead className="p-xs"><span className="sr-only">Sélection</span></TableHead>
            <TableHead className="p-xs">N°</TableHead>
            <TableHead className="p-xs">Client &amp; Tél</TableHead>
            <TableHead className="p-xs">Ville</TableHead>
            <TableHead className="p-xs">Produit &amp; Montant</TableHead>
            <TableHead className="p-xs">Source</TableHead>
            <TableHead className="p-xs">Statut</TableHead>
            <TableHead className="p-xs">Livreur</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="font-body text-body-sm">
          {rows.map((r) => (
            <TableRow key={r.id} className={`hover:bg-background ${String(r.id) === p.id ? "bg-primary-tint/40" : ""}`}>
              {/* native checkbox: BulkConfirm reads input[name=ids]:checked from the DOM */}
              <TableCell className="p-xs"><input type="checkbox" name="ids" value={r.id} aria-label={`Sélectionner ${r.number}`} className="size-4 accent-primary" /></TableCell>
              <TableCell className="p-xs font-label tabular-nums">
                <Link href={href(p, { id: String(r.id) })} className="text-primary underline">#{r.number}</Link>
                <span className="block text-muted-foreground font-body text-label-sm">{fmtDate(r.createdAt)}</span>
              </TableCell>
              <TableCell className="p-xs">
                <span className="font-label text-on-surface block">{r.customerName}</span>
                <div className="flex items-center gap-1 pt-0.5">
                  <span className="text-muted-foreground tabular-nums">+{r.phone}</span>
                  <Button asChild variant="outline" size="xs" className="h-auto px-1.5 py-0.5 rounded bg-surface-alt"><a href={`tel:+${r.phone}`}>Appeler</a></Button>
                  <Button asChild variant="whatsapp" size="xs" className="h-auto px-1.5 py-0.5 rounded"><a href={`https://wa.me/${r.phone}`} target="_blank" rel="noopener noreferrer">WA</a></Button>
                </div>
              </TableCell>
              <TableCell className="p-xs">{r.city}</TableCell>
              <TableCell className="p-xs">
                <span className="block text-muted-foreground">{r.qty} × {r.color} • {r.capacity}</span>
                <span className="font-price font-bold tabular-nums">{formatFCFA(r.total)}</span>
              </TableCell>
              <TableCell className="p-xs"><Badge variant="outline" className="bg-surface-alt">{sourceLabel(r.source)}</Badge></TableCell>
              <TableCell className="p-xs">
                <StatusSelect key={`${r.id}-${r.status}`} orderId={r.id} label={`Statut ${r.number}`} value={r.status} options={STATUS_OPTIONS}
                  className={`h-8 px-2 rounded-full border-0 ${chip} ${STATUS_CHIP[r.status]}`} />
              </TableCell>
              <TableCell className="p-xs"><CourierSelect key={`${r.id}-${r.courierId}`} orderId={r.id} label={`Livreur ${r.number}`} value={r.courierId} couriers={couriers} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </UiTable>
      {(page > 1 || rows.length === PAGE_SIZE) && (
        <nav aria-label="Pagination" className="flex items-center justify-between pt-sm font-label text-label-sm">
          {page > 1 ? <Button asChild variant="outline" size="sm"><Link href={href(p, { page: String(page - 1), id: undefined })}>← Précédent</Link></Button> : <span />}
          <span className="text-muted-foreground">Page {page}</span>
          {rows.length === PAGE_SIZE ? <Button asChild variant="outline" size="sm"><Link href={href(p, { page: String(page + 1), id: undefined })}>Suivant →</Link></Button> : <span />}
        </nav>
      )}
    </div>
  );
}

async function Drawer({ id }: { id?: string }) {
  const n = Number(id);
  const o = id && Number.isInteger(n) && n > 0 ? await getOrderDetail(n) : null;
  if (!o) {
    return <p className="font-body text-body-sm text-muted-foreground">Sélectionnez une commande pour voir son détail.</p>;
  }
  const amount = formatFCFA(o.total);
  const msg = `Bonjour ${o.customerName.split(" ")[0]}, votre commande #${o.number} (${amount}) est prête pour livraison à ${o.city}. Confirmez-vous votre disponibilité ?`;
  return (
    <>
      <div className="flex items-center justify-between border-b border-border pb-xs">
        <h2 className="font-headline text-headline-sm text-on-surface">Commande #{o.number}</h2>
        <Badge className={STATUS_CHIP[o.status]}>{STATUS_LABELS[o.status]}</Badge>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-label text-label-lg text-on-surface">{o.customerName}</span>
        <span className="font-body text-body-sm text-muted-foreground tabular-nums">+{o.phone}</span>
        <span className="font-body text-body-sm text-on-surface">{o.city}</span>
      </div>
      <div className="p-sm bg-background border border-border rounded-input flex items-center justify-between gap-xs">
        <span className="font-body text-body-sm text-on-surface">{o.qty} × {o.color} • {o.capacity}</span>
        <span className="font-price text-price-md text-on-surface tabular-nums">{amount}</span>
      </div>
      <WhatsAppMessage key={o.id} phone={o.phone} initial={msg} />
      <NoteForm key={`n${o.id}`} orderId={o.id} initial={o.internalNote ?? ""} />
      <div className="pt-xs border-t border-border flex flex-col gap-1 font-body text-body-sm">
        <span className="font-label text-label-sm text-muted-foreground">Historique</span>
        <span className="text-on-surface">• {fmtDate(o.createdAt)} — Commande reçue ({sourceLabel(o.source)})</span>
        {o.events.map((e) => <span key={e.id} className="text-muted-foreground">• {fmtDate(e.createdAt)} — {e.label}</span>)}
      </div>
    </>
  );
}
