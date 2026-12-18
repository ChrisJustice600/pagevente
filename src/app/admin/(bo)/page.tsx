import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatFCFA } from "@/lib/pricing";
import { sourceLabel } from "@/lib/campaign-sources";
import { STATUS_LABELS } from "@/lib/admin/orders";
import type { OrderStatus } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  getDailySales, getKpis, getLatestOrders, getOrdersBySource, getTopProducts, parsePeriod, type Period,
} from "@/lib/admin/dashboard";

export const metadata: Metadata = { title: "Tableau de bord" };

type SP = Promise<{ periode?: string | string[] }>;
const card = "px-md gap-sm!";
const h2 = "font-headline text-headline-sm text-on-surface";
const periodOf = async (sp: SP) => parsePeriod((await sp).periode);
const pulse = "animate-pulse bg-surface-alt rounded-card";

export default function DashboardPage({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <div className="flex items-center justify-between gap-sm flex-wrap">
        <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">Tableau de bord</h1>
        <Suspense fallback={<div className={`${pulse} h-11 w-64`} />}>
          <PeriodNav sp={searchParams} />
        </Suspense>
      </div>
      <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-sm">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className={`${pulse} h-28`} />)}</div>}>
        <Kpis sp={searchParams} />
      </Suspense>
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-md items-stretch">
        <Suspense fallback={<div className={`${pulse} h-72 xl:col-span-7`} />}><SalesChart sp={searchParams} /></Suspense>
        <Suspense fallback={<div className={`${pulse} h-72 xl:col-span-5`} />}><SourceChart sp={searchParams} /></Suspense>
      </section>
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <Suspense fallback={<div className={`${pulse} h-72 xl:col-span-8`} />}><LatestOrders /></Suspense>
        <Suspense fallback={<div className={`${pulse} h-72 xl:col-span-4`} />}><TopProducts sp={searchParams} /></Suspense>
      </section>
    </>
  );
}

async function PeriodNav({ sp }: { sp: SP }) {
  const p = await periodOf(sp);
  return (
    <nav aria-label="Période" className="flex gap-1 p-1 bg-surface border border-border rounded-input">
      {([7, 30] as const).map((d) => (
        <Button key={d} asChild size="sm" variant={p === d ? "default" : "ghost"} aria-current={p === d ? "page" : undefined}
          className={`px-sm rounded-input ${p === d ? "" : "text-on-surface hover:bg-surface-alt"}`}>
          <Link href={d === 7 ? "/admin" : `/admin?periode=${d}`}>{d} derniers jours</Link>
        </Button>
      ))}
    </nav>
  );
}

const fmtNum = (n: number, d = 1) => n.toFixed(d).replace(".", ",");

function Trend({ cur, prev, kind, label, lowerIsBetter }: {
  cur: number | null; prev: number | null; kind: "pct" | "pt"; label: string; lowerIsBetter?: boolean;
}) {
  let text = "Pas de période précédente";
  let dir: "up" | "down" | "flat" = "flat";
  if (cur !== null && prev !== null && (kind === "pt" || prev > 0)) {
    const diff = kind === "pt" ? cur - prev : ((cur - prev) / prev) * 100;
    dir = Math.abs(diff) < 0.05 ? "flat" : diff > 0 ? "up" : "down";
    text = `${diff > 0 ? "+" : ""}${fmtNum(diff)}${kind === "pt" ? " pt" : " %"} ${label}`;
  }
  const good = dir === "flat" ? null : (dir === "up") !== !!lowerIsBetter;
  const color = good === null ? "text-muted-foreground" : good ? "text-success" : "text-error";
  const icon = dir === "up" ? "trending_up" : dir === "down" ? "trending_down" : "trending_flat";
  return (
    <span className={`inline-flex items-center gap-1 font-label text-label-sm tabular-nums ${color}`}>
      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{icon}</span>
      <span>{text}</span>
    </span>
  );
}

async function Kpis({ sp }: { sp: SP }) {
  const p = await periodOf(sp);
  const { current: c, previous: o } = await getKpis(p);
  const vs = `vs ${p}j préc.`;
  const pct = (v: number | null) => (v === null ? "—" : `${fmtNum(v)} %`);
  const items = [
    { label: "Chiffre d'affaires livré", value: formatFCFA(c.revenue), trend: <Trend cur={c.revenue} prev={o.revenue} kind="pct" label={vs} /> },
    { label: "Commandes", value: String(c.orders), trend: <Trend cur={c.orders} prev={o.orders} kind="pct" label={vs} /> },
    { label: "Taux de confirmation", value: pct(c.confirmRate), trend: <Trend cur={c.confirmRate} prev={o.confirmRate} kind="pt" label={vs} /> },
    { label: "Panier moyen", value: c.basket === null ? "—" : formatFCFA(c.basket), trend: <Trend cur={c.basket} prev={o.basket} kind="pct" label={vs} /> },
    { label: "Taux de livraison", value: pct(c.deliveryRate), trend: <Trend cur={c.deliveryRate} prev={o.deliveryRate} kind="pt" label={vs} /> },
    { label: "Commandes en attente", value: String(c.pending), trend: <Trend cur={c.pending} prev={o.pending} kind="pct" label={vs} lowerIsBetter /> },
  ];
  return (
    <section aria-label="Indicateurs clés" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-sm items-stretch">
      {items.map((k) => (
        <Card key={k.label} className={`${card} gap-1! h-full`}>
          <span className="font-label text-label-sm text-muted-foreground">{k.label}</span>
          <span className="font-price text-price-md text-on-surface tabular-nums">{k.value}</span>
          {k.trend}
        </Card>
      ))}
    </section>
  );
}

const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "short", timeZone: "UTC" });
const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
const longFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

async function SalesChart({ sp }: { sp: SP }) {
  const p: Period = await periodOf(sp);
  const days = await getDailySales(p);
  const total = days.reduce((a, d) => a + d.amount, 0);
  const W = 600, H = 150, X0 = 20, X1 = 580, Y0 = 10;
  const max = Math.max(...days.map((d) => d.amount), 1);
  const pts = days.map((d, i) => [X0 + (i * (X1 - X0)) / Math.max(days.length - 1, 1), Y0 + H - (d.amount / max) * (H - 2 * Y0)] as const);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = pts.at(-1)!;
  return (
    <Card className={`xl:col-span-7 ${card} h-full`}>
      <div className="flex items-center justify-between gap-sm">
        <h2 className={h2}>Ventes par jour (FCFA)</h2>
        <span className="font-label text-label-sm text-primary">{p} derniers jours</span>
      </div>
      {total === 0 ? (
        <p className="font-body text-body-sm text-muted-foreground py-lg text-center">Aucune vente sur cette période.</p>
      ) : (
        <>
          <svg className="w-full h-48" viewBox={`0 0 ${W} ${H + 20}`} fill="none" role="img" aria-labelledby="sales-t sales-d">
            <title id="sales-t">Ventes par jour sur {p} jours</title>
            <desc id="sales-d">{`Total ${formatFCFA(total)}, maximum ${formatFCFA(max)} sur une journée. Détail dans le tableau ci-dessous.`}</desc>
            {[0, 0.5, 1].map((r) => <line key={r} x1="0" x2={W} y1={Y0 + (H - 2 * Y0) * r} y2={Y0 + (H - 2 * Y0) * r} stroke="#E8DFD3" strokeDasharray="4 4" />)}
            <path d={`M${line.replaceAll(" ", " L")} L${last[0]},${Y0 + H} L${X0},${Y0 + H} Z`} fill="#E3F0EC" opacity="0.65" />
            <polyline points={line} stroke="#0E5C4A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {p === 7 && pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 5.5 : 4.5} fill={i === pts.length - 1 ? "#F26B1D" : "#0E5C4A"} />)}
            {pts.map(([x], i) => (p === 7 || i % 5 === 0 || i === pts.length - 1) && (
              <text key={i} x={x} y={H + 16} textAnchor="middle" fontSize="11" fill="#6B625A" aria-hidden="true">
                {p === 7 ? dayFmt.format(days[i].date) : dateFmt.format(days[i].date)}
              </text>
            ))}
          </svg>
          <table className="sr-only">
            <caption>Ventes par jour</caption>
            <thead><tr><th>Jour</th><th>Commandes</th><th>Montant</th></tr></thead>
            <tbody>{days.map((d) => <tr key={+d.date}><td>{longFmt.format(d.date)}</td><td>{d.n}</td><td>{formatFCFA(d.amount)}</td></tr>)}</tbody>
          </table>
        </>
      )}
    </Card>
  );
}

const SOURCE_COLORS = ["bg-primary", "bg-gold", "bg-whatsapp", "bg-info", "bg-muted-foreground"];

async function SourceChart({ sp }: { sp: SP }) {
  const p = await periodOf(sp);
  const rows = await getOrdersBySource(p);
  const total = rows.reduce((a, r) => a + r.n, 0);
  return (
    <Card className={`xl:col-span-5 ${card} h-full`}>
      <div className="flex items-center justify-between gap-sm">
        <h2 className={h2}>Commandes par source</h2>
        <span className="font-label text-label-sm text-muted-foreground tabular-nums">{total} total</span>
      </div>
      {total === 0 ? (
        <p className="font-body text-body-sm text-muted-foreground py-lg text-center">Aucune commande sur cette période.</p>
      ) : (
        <ul className="flex flex-col gap-sm">
          {rows.map((r, i) => (
            <li key={r.source} className="flex flex-col gap-1">
              <div className="flex justify-between font-label text-label-sm">
                <span>{sourceLabel(r.source)}</span><span className="tabular-nums">{r.n} ({Math.round((r.n / total) * 100)}%)</span>
              </div>
              <div role="img" aria-label={`${sourceLabel(r.source)} : ${r.n} commandes sur ${total}`} className="w-full h-2.5 bg-surface-alt rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${SOURCE_COLORS[i % SOURCE_COLORS.length]}`} style={{ width: `${(r.n / rows[0].n) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const STATUS_VARIANT: Record<OrderStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  nouvelle: "info", a_confirmer: "warning", confirmee: "tint", en_livraison: "default", livree: "success", annulee: "default", injoignable: "default",
};
// No Badge variant for these three: keep the original Stitch colours.
const STATUS_EXTRA: Partial<Record<OrderStatus, string>> = {
  en_livraison: "bg-warning text-surface", injoignable: "bg-muted-foreground text-surface", annulee: "bg-error text-surface",
};

async function LatestOrders() {
  const rows = await getLatestOrders();
  return (
    <Card className={`xl:col-span-8 ${card}`}>
      <div className="flex items-center justify-between">
        <h2 className={h2}>Dernières commandes</h2>
        <Button asChild variant="link" size="sm" className="h-auto p-0 text-label-sm"><Link href="/admin/commandes">Voir tout</Link></Button>
      </div>
      {rows.length === 0 ? (
        <p className="font-body text-body-sm text-muted-foreground py-lg text-center">Aucune commande pour le moment.</p>
      ) : (
        <Table className="text-left font-body text-body-sm">
          <TableHeader>
            <TableRow className="border-border bg-surface-alt hover:bg-surface-alt font-label text-label-sm text-muted-foreground">
              {["N°", "Client", "Ville", "Montant", "Statut"].map((h) => (
                <TableHead key={h} scope="col" className="h-auto px-xs! py-xs! font-label text-label-sm text-muted-foreground">{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} className="border-border">
                <TableCell className="px-xs! py-xs! font-label tabular-nums">
                  <Link href={`/admin/commandes?id=${r.id}`} className="text-primary hover:underline">#{r.number}</Link>
                </TableCell>
                <TableCell className="px-xs! py-xs! whitespace-normal">{r.customerName}</TableCell>
                <TableCell className="px-xs! py-xs! text-muted-foreground">{r.city}</TableCell>
                <TableCell className="px-xs! py-xs! font-price font-bold tabular-nums">{formatFCFA(r.total)}</TableCell>
                <TableCell className="px-xs! py-xs!"><Badge variant={STATUS_VARIANT[r.status]} className={`px-sm ${STATUS_EXTRA[r.status] ?? ""}`}>{STATUS_LABELS[r.status]}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

async function TopProducts({ sp }: { sp: SP }) {
  const p = await periodOf(sp);
  const rows = await getTopProducts(p);
  return (
    <Card className={`xl:col-span-4 ${card}`}>
      <h2 className={h2}>Top produits</h2>
      {rows.length === 0 ? (
        <p className="font-body text-body-sm text-muted-foreground py-lg text-center">Aucune vente sur cette période.</p>
      ) : (
        <ul className="flex flex-col gap-sm">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-sm p-xs rounded-input bg-background border border-border">
              <Avatar className="size-12 rounded-input">
                {r.image ? (
                  <Image src={r.image.src} alt={r.image.alt} width={48} height={48} unoptimized className="size-12 rounded-input object-cover" />
                ) : (
                  <AvatarFallback className="rounded-input bg-surface-alt" aria-hidden="true" />
                )}
              </Avatar>
              <div className="flex-1 min-w-0">
                <span className="font-label text-label-sm text-on-surface block truncate">{r.name}</span>
                <span className="font-body text-body-sm text-muted-foreground tabular-nums">{r.sales} ventes • {formatFCFA(r.revenue)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
