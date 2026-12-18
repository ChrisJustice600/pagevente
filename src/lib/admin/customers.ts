import "server-only";
import { and, count, desc, eq, gt, gte, lt, ne, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, products } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { orderNumber } from "@/lib/orders";

export const SEGMENTS = ["tous", "vip", "recurrent", "relance"] as const;
export type Segment = (typeof SEGMENTS)[number];
export const isSegment = (v: unknown): v is Segment => SEGMENTS.includes(v as Segment);

const STALE_DAYS = 21;
const LIST_LIMIT = 100;

// Per-customer aggregates over non-cancelled orders.
const agg = db
  .select({
    id: customers.id, name: customers.name, phone: customers.phone, city: customers.city,
    country: customers.country, note: customers.note,
    n: sql<number>`count(${orders.id}) filter (where ${orders.status} <> 'annulee')::int`.as("n"),
    spent: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} <> 'annulee'), 0)::int`.as("spent"),
    last: sql<Date | null>`max(${orders.createdAt}) filter (where ${orders.status} <> 'annulee')`.as("last"),
  })
  .from(customers)
  .leftJoin(orders, eq(orders.customerId, customers.id))
  .groupBy(customers.id)
  .as("agg");

export type CustomerRow = { n: number; last: Date | string | null };
export function segmentOf(c: CustomerRow): "vip" | "recurrent" | "relance" | "nouveau" {
  if (c.n >= 3) return "vip";
  if (c.n >= 2) return "recurrent";
  if (c.last && Date.now() - new Date(c.last).getTime() > STALE_DAYS * 864e5) return "relance";
  return "nouveau";
}

export async function customerKpis() {
  await requireAdmin();
  const [[c], [o]] = await Promise.all([
    db.select({ total: count(), recurring: sql<number>`count(*) filter (where ${agg.n} >= 2)::int` }).from(agg),
    db
      .select({
        avg: sql<number>`coalesce(avg(${orders.total}) filter (where ${orders.status} <> 'annulee'), 0)::int`,
        done: sql<number>`count(*) filter (where ${orders.status} = 'livree')::int`,
        final: sql<number>`count(*) filter (where ${orders.status} in ('livree','annulee','injoignable'))::int`,
      })
      .from(orders),
  ]);
  return { total: c.total, recurring: c.recurring, avgBasket: o.avg, successRate: o.final ? (o.done / o.final) * 100 : null };
}

function segmentWhere(segment: Segment): SQL | undefined {
  if (segment === "vip") return gte(agg.n, 3);
  if (segment === "recurrent") return gte(agg.n, 2);
  if (segment === "relance") return and(gt(agg.n, 0), lt(agg.last, sql`now() - make_interval(days => ${STALE_DAYS})`));
}

export async function segmentCounts() {
  await requireAdmin();
  const [r] = await db
    .select({
      tous: count(),
      vip: sql<number>`count(*) filter (where ${agg.n} >= 3)::int`,
      recurrent: sql<number>`count(*) filter (where ${agg.n} >= 2)::int`,
      relance: sql<number>`count(*) filter (where ${agg.n} > 0 and ${agg.last} < now() - make_interval(days => ${STALE_DAYS}))::int`,
    })
    .from(agg);
  return r;
}

export async function listCustomers(f: { segment?: string; pays?: string }) {
  await requireAdmin();
  const segment = isSegment(f.segment) ? f.segment : "tous";
  const where = [segmentWhere(segment), f.pays ? eq(agg.country, f.pays.slice(0, 60)) : undefined].filter(Boolean) as SQL[];
  return db.select().from(agg).where(where.length ? and(...where) : undefined).orderBy(desc(agg.spent), agg.id).limit(LIST_LIMIT);
}

export async function listCountries() {
  await requireAdmin();
  const rows = await db.selectDistinct({ country: customers.country }).from(customers).where(ne(customers.country, "")).orderBy(customers.country);
  return rows.map((r) => r.country);
}

export async function getCustomerDetail(id: number) {
  await requireAdmin();
  const [c] = await db.select().from(agg).where(eq(agg.id, id));
  if (!c) return null;
  const recent = await db
    .select({ id: orders.id, qty: orders.qty, total: orders.total, status: orders.status, createdAt: orders.createdAt, product: products.name })
    .from(orders)
    .innerJoin(products, eq(products.id, orders.productId))
    .where(eq(orders.customerId, id))
    .orderBy(desc(orders.createdAt))
    .limit(5);
  return { ...c, orders: recent.map((o) => ({ ...o, number: orderNumber(o.id) })) };
}
