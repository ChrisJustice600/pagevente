import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatFCFA } from "@/lib/pricing";
import {
  customerKpis, getCustomerDetail, isSegment, listCountries, listCustomers, segmentCounts, segmentOf, SEGMENTS,
} from "@/lib/admin/customers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table as UiTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { saveCustomerNote } from "@/app/actions/admin-customers";

export const metadata: Metadata = { title: "Clients" };

type SP = Promise<{ segment?: string; pays?: string; id?: string }>;
const card = "shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
const initials = (n: string) => n.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
const CHIP = {
  vip: ["bg-gold-tint text-on-gold-tint", "VIP"],
  recurrent: ["bg-primary-tint text-on-primary-tint", "Récurrent"],
  relance: ["bg-surface-alt border border-border text-muted-foreground", "À relancer"],
  nouveau: ["bg-surface-alt border border-border text-muted-foreground", "Nouveau"],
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
        <p className="font-body text-body-sm text-muted-foreground">Suivez vos acheteurs récurrents et relancez-les sur WhatsApp.</p>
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
  return <Card aria-hidden className={`${card} animate-pulse ${className}`} />;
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
        <Card key={label} className={`${card} p-md gap-1`}>
          <span className="font-label text-label-sm text-muted-foreground">{label}</span>
          <div className="flex items-baseline justify-between gap-xs">
            <span className="font-price font-extrabold text-price-md text-on-surface tabular-nums">{value}</span>
            {chip && <Badge className={`tabular-nums ${chipCls}`}>{chip}</Badge>}
          </div>
        </Card>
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
    <Card className={`${card} p-sm flex-col md:flex-row md:items-center justify-between gap-sm`}>
      <div className="flex items-center gap-xs flex-wrap">
        {SEGMENTS.map((s) => (
          <Button key={s} asChild size="sm" variant={s === segment ? "default" : "outline"} className="rounded-full tabular-nums">
            <Link href={href(s, sp.pays)} aria-current={s === segment ? "page" : undefined}>{labels[s]} ({counts[s]})</Link>
          </Button>
        ))}
      </div>
      <form action="/admin/clients" className="flex items-center gap-xs">
        {segment !== "tous" && <input type="hidden" name="segment" value={segment} />}
        <NativeSelect name="pays" aria-label="Pays" defaultValue={sp.pays ?? ""} className="h-10 font-label text-label-sm text-on-surface">
          <NativeSelectOption value="">Tous les pays</NativeSelectOption>
          {countries.map((c) => <NativeSelectOption key={c} value={c}>{c}</NativeSelectOption>)}
        </NativeSelect>
        <Button type="submit" variant="outline" className="h-10">Filtrer</Button>
      </form>
    </Card>
  );
}

async function Table({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const rows = await listCustomers({ segment: sp.segment, pays: sp.pays });
  const segment = isSegment(sp.segment) ? sp.segment : "tous";
  return (
    <Card className={`xl:col-span-8 ${card} p-md gap-sm`}>
      {rows.length === 0 ? (
        <p className="font-body text-body-sm text-muted-foreground py-md text-center">Aucun client dans ce segment.</p>
      ) : (
        <UiTable>
            <TableHeader>
              <TableRow className="text-muted-foreground font-label text-label-sm hover:bg-transparent">
                {["Client", "Téléphone & WhatsApp", "Ville / Pays", "Commandes", "Total dépensé", "Segment"].map((h) => <TableHead key={h} className="p-xs">{h}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody className="font-body text-body-sm">
              {rows.map((c) => {
                const [cls, label] = CHIP[segmentOf(c)];
                const selected = String(c.id) === sp.id;
                return (
                  <TableRow key={c.id} className={selected ? "bg-primary-tint/30" : "hover:bg-background"}>
                    <TableCell className="p-xs">
                      <Link href={href(segment, sp.pays, String(c.id))} className="flex items-center gap-xs">
                        <span className="w-8 h-8 rounded-full bg-primary-tint text-on-primary-tint flex items-center justify-center font-label text-label-sm shrink-0">{initials(c.name)}</span>
                        <span>
                          <span className="font-label text-on-surface block">{c.name}</span>
                          <span className="text-muted-foreground text-label-sm">Dernière : {dayWord(c.last)}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="p-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="text-muted-foreground tabular-nums">+{c.phone}</span>
                        <Button asChild variant="whatsapp" size="xs" className="h-auto px-1.5 py-0.5 rounded"><a href={`https://wa.me/${c.phone}`} aria-label={`WhatsApp ${c.name}`}>WA</a></Button>
                      </div>
                    </TableCell>
                    <TableCell className="p-xs">{c.city}{c.country && `, ${c.country}`}</TableCell>
                    <TableCell className="p-xs font-label tabular-nums">{c.n} cmd</TableCell>
                    <TableCell className="p-xs font-price font-bold tabular-nums">{formatFCFA(c.spent)}</TableCell>
                    <TableCell className="p-xs"><Badge className={cls}>{label}</Badge></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
        </UiTable>
      )}
    </Card>
  );
}

async function Drawer({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const id = /^\d+$/.test(sp.id ?? "") ? Number(sp.id) : null;
  const c = id ? await getCustomerDetail(id) : null;
  if (!c) {
    return (
      <Card className={`xl:col-span-4 ${card} p-md`}>
        <p className="font-body text-body-sm text-muted-foreground">Sélectionnez un client pour voir sa fiche.</p>
      </Card>
    );
  }
  const [cls, label] = CHIP[segmentOf(c)];
  async function save(fd: FormData) {
    "use server";
    await saveCustomerNote(c!.id, String(fd.get("note") ?? ""));
  }
  return (
    <Card className={`xl:col-span-4 ${card} p-md gap-sm`}>
      <div className="flex items-center gap-xs border-b border-border pb-xs">
        <span className="w-10 h-10 rounded-full bg-primary-tint text-on-primary-tint flex items-center justify-center font-label text-label-sm">{initials(c.name)}</span>
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface">{c.name}</h2>
          <Badge className={cls}>{label} • {c.n} cmd</Badge>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-body text-body-sm text-on-surface tabular-nums">+{c.phone}</span>
        <span className="font-body text-body-sm text-muted-foreground">{c.city}{c.country && ` (${c.country})`}</span>
      </div>
      <div className="grid grid-cols-2 gap-xs">
        <Button asChild variant="outline" size="sm" className="h-10 bg-background text-on-surface gap-1.5">
          <a href={`tel:+${c.phone}`}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">call</span>
            <span>Appeler</span>
          </a>
        </Button>
        <Button asChild variant="whatsapp" size="sm" className="h-10 gap-1.5">
          <a href={`https://wa.me/${c.phone}`}><span>Relancer WA</span></a>
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-xs p-sm rounded-card bg-background border border-border">
        <div>
          <span className="font-label text-label-sm text-muted-foreground block">Total commandes</span>
          <span className="font-label text-body-md text-on-surface tabular-nums">{c.n}</span>
        </div>
        <div>
          <span className="font-label text-label-sm text-muted-foreground block">Total dépensé</span>
          <span className="font-price font-extrabold text-body-md text-primary tabular-nums">{formatFCFA(c.spent)}</span>
        </div>
      </div>
      <div className="flex flex-col gap-xs">
        <span className="font-label text-label-sm text-on-surface">Historique récent</span>
        {c.orders.length === 0 && <p className="font-body text-body-sm text-muted-foreground">Aucune commande.</p>}
        {c.orders.map((o) => (
          <Link key={o.id} href={`/admin/commandes?id=${o.id}`} className="p-xs rounded-input bg-background border border-border flex items-center justify-between text-body-sm hover:border-primary">
            <span>
              <span className="font-label text-on-surface block tabular-nums">#{o.number}</span>
              <span className="text-muted-foreground text-label-sm">{o.qty} × {o.product}</span>
            </span>
            <span className="font-price font-bold tabular-nums">{formatFCFA(o.total)}</span>
          </Link>
        ))}
      </div>
      <form action={save} className="flex flex-col gap-xs pt-xs border-t border-border">
        <Label htmlFor="client-note" className="font-label text-label-sm text-on-surface">Note vendeur (préférence livraison)</Label>
        <Textarea id="client-note" name="note" rows={3} maxLength={1000} defaultValue={c.note} />
        <Button type="submit" size="sm" className="h-10">Enregistrer la note</Button>
      </form>
    </Card>
  );
}
