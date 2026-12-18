import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatFCFA } from "@/lib/pricing";
import { courierCash, deliveryKpis, isTab, listDeliveries, tabCounts, TABS, type Tab } from "@/lib/admin/deliveries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { settleCourierCash } from "@/app/actions/admin-deliveries";

export const metadata: Metadata = { title: "Livraisons" };

type SP = Promise<{ statut?: string }>;
const card = "p-md gap-0 shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
const TAB_LABELS: Record<Tab, string> = { toutes: "Toutes", en_cours: "En cours", livree: "Livrées", echec: "Échec / Reporté" };
const STATUS_CHIP = {
  en_livraison: ["tint", "En cours"],
  livree: ["success", "Livrée"],
  injoignable: ["warning", "Injoignable • Reporté"],
} as const;

export default function DeliveriesPage({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <div>
        <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">Livraisons &amp; Livreurs</h1>
        <p className="font-body text-body-sm text-muted-foreground">Suivez les tournées du jour, le cash collecté en FCFA et les zones de livraison COD.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-24" />}><Kpis /></Suspense>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <Suspense fallback={<Skeleton className="h-96 xl:col-span-8" />}><Deliveries searchParams={searchParams} /></Suspense>
        <aside className="xl:col-span-4 flex flex-col gap-md">
          <Suspense fallback={<Skeleton className="h-64" />}><Couriers /></Suspense>
          <Card className={`${card} gap-xs`}>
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
          </Card>
        </aside>
      </div>
    </>
  );
}

function Skeleton({ className }: { className: string }) {
  return <Card aria-hidden className={`${card} animate-pulse ${className}`} />;
}

async function Kpis() {
  const k = await deliveryKpis();
  const items = [
    ["Colis en tournée", String(k.inTransit), "tint", `${k.couriersActive} livreur${k.couriersActive > 1 ? "s" : ""} actif${k.couriersActive > 1 ? "s" : ""}`, ""],
    ["Livrés aujourd'hui", String(k.deliveredToday), "", "", ""],
    ["Encaissement COD du jour", formatFCFA(k.codToday), "warning", `À verser : ${formatFCFA(k.toRemit)}`, "text-primary"],
    ["Échecs / Reportés", String(k.failed), "warning", k.failed ? "À reprogrammer" : "", ""],
  ];
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-sm">
      {items.map(([label, value, chipCls, chip, valCls]) => (
        <Card key={label} className={`${card} gap-1`}>
          <span className="font-label text-label-sm text-muted-foreground">{label}</span>
          <div className="flex items-baseline justify-between gap-xs flex-wrap">
            <span className={`font-price font-extrabold text-price-md tabular-nums ${valCls || "text-on-surface"}`}>{value}</span>
            {chip && <Badge variant={chipCls as "tint" | "warning"}>{chip}</Badge>}
          </div>
        </Card>
      ))}
    </section>
  );
}

async function Deliveries({ searchParams }: { searchParams: SP }) {
  const { statut } = await searchParams;
  const tab: Tab = isTab(statut) ? statut : "toutes";
  const [rows, counts] = await Promise.all([listDeliveries(tab), tabCounts()]);
  return (
    <Card className={`xl:col-span-8 ${card} gap-sm`}>
      <div className="flex items-center gap-xs flex-wrap border-b border-border pb-sm">
        {(Object.keys(TABS) as Tab[]).map((t) => (
          <Button key={t} asChild size="sm" variant={t === tab ? "default" : "outline"} className="h-8 rounded-full tabular-nums">
            <Link href={t === "toutes" ? "/admin/livraisons" : `/admin/livraisons?statut=${t}`} aria-current={t === tab ? "page" : undefined}>
              {TAB_LABELS[t]} ({counts[t]})
            </Link>
          </Button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="font-body text-body-sm text-muted-foreground py-md text-center">Aucune livraison dans cette vue.</p>
      ) : (
        <Table className="text-left border-collapse">
          <TableHeader>
            <TableRow className="text-muted-foreground font-label text-label-sm hover:bg-transparent">
              {["Colis", "Client & Quartier", "Livreur", "Montant COD", "Statut", "Contact"].map((h) => <TableHead key={h} className="p-xs h-auto">{h}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody className="font-body text-body-sm">
            {rows.map((r) => {
              const [variant, label] = r.status in STATUS_CHIP ? STATUS_CHIP[r.status as keyof typeof STATUS_CHIP] : ["outline" as const, r.status];
              return (
                <TableRow key={r.id} className="hover:bg-background">
                  <TableCell className="p-xs font-label tabular-nums"><Link href={`/admin/commandes?id=${r.id}`} className="hover:underline">#{r.number}</Link></TableCell>
                  <TableCell className="p-xs">
                    <span className="font-label text-on-surface block">{r.name}</span>
                    <span className="text-muted-foreground text-label-sm">{r.city}</span>
                  </TableCell>
                  <TableCell className="p-xs">{r.courier ?? <span className="text-muted-foreground">Non assigné</span>}</TableCell>
                  <TableCell className="p-xs font-price font-bold tabular-nums">{formatFCFA(r.total)}</TableCell>
                  <TableCell className="p-xs">
                    <Badge variant={variant}>
                      {r.status === "livree" && r.cashCollected ? "Livrée & Encaissée" : label}
                    </Badge>
                  </TableCell>
                  <TableCell className="p-xs">
                    <div className="flex items-center gap-1">
                      <Button asChild size="xs" variant="outline"><a href={`tel:+${r.phone}`}>Appeler</a></Button>
                      <Button asChild size="xs" variant="whatsapp"><a href={`https://wa.me/${r.phone}`}>WA</a></Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

async function Couriers() {
  const list = await courierCash();
  return (
    <Card className={`${card} gap-sm`}>
      <div className="flex items-center justify-between border-b border-border pb-xs">
        <h2 className="font-headline text-headline-sm text-on-surface">Livreurs &amp; Caisse COD</h2>
        <span className="font-label text-label-sm text-muted-foreground">Aujourd&apos;hui</span>
      </div>
      {list.length === 0 && <p className="font-body text-body-sm text-muted-foreground">Aucun livreur actif.</p>}
      <div className="flex flex-col gap-xs">
        {list.map((c) => (
          <Card key={c.id} className="p-sm gap-1.5 bg-background shadow-none">
            <div className="flex items-center justify-between">
              <span className="font-label text-body-sm text-on-surface">{c.name}</span>
              <Badge variant="tint" className="tabular-nums">{c.delivered} / {c.assigned} colis</Badge>
            </div>
            <span className="font-body text-label-sm text-muted-foreground">{c.zone}</span>
            <div className="flex items-center justify-between pt-1">
              <span className={`font-price font-bold text-body-sm tabular-nums ${c.toRemit ? "text-primary" : "text-muted-foreground"}`}>{formatFCFA(c.toRemit)}</span>
              {c.toRemit > 0 ? (
                <form action={settleCourierCash.bind(null, c.id, c.pendingIds)}>
                  <Button type="submit" size="sm" className="h-8 px-xs rounded-input">Valider versement</Button>
                </form>
              ) : (
                <span className="font-label text-label-sm text-success">Rien à verser</span>
              )}
            </div>
          </Card>
        ))}
      </div>
    </Card>
  );
}
