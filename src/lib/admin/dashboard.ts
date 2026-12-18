import "server-only";
import { and, desc, eq, gte, inArray, lt, notInArray, sql, count, sum } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, products, type OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { orderNumber } from "@/lib/orders";

export type Period = 7 | 30;
export const parsePeriod = (v: unknown): Period => (v === "30" ? 30 : 7);

const DAY = 86_400_000;
/** Windows are UTC day-aligned: [start, end) is the period, [prevStart, start) the previous equal one. */
function windows(p: Period) {
  const end = new Date(Math.floor(Date.now() / DAY) * DAY + DAY);
  return { end, start: new Date(+end - p * DAY), prevStart: new Date(+end - 2 * p * DAY) };
}

const LOST: OrderStatus[] = ["annulee", "injoignable"];
const CONFIRMED: OrderStatus[] = ["confirmee", "en_livraison", "livree"];
const PENDING: OrderStatus[] = ["nouvelle", "a_confirmer"];
const FINAL: OrderStatus[] = ["livree", "annulee", "injoignable"];

export async function getKpis(p: Period) {
  await requireAdmin();
  const { start, prevStart, end } = windows(p);
  const s = start.toISOString();
  const agg = (inPeriod: boolean) => {
    const w = inPeriod
      ? sql`${orders.createdAt} >= ${s}::timestamp`
      : sql`${orders.createdAt} < ${s}::timestamp`;
    const f = (cond: ReturnType<typeof sql>) => sql<number>`count(*) filter (where ${w} and ${cond})::int`;
    return {
      total: f(sql`true`),
      revenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${w} and ${orders.status} = 'livree'), 0)::int`,
      confirmed: f(inArray(orders.status, CONFIRMED)),
      decided: f(notInArray(orders.status, PENDING)),
      delivered: f(eq(orders.status, "livree")),
      finalized: f(inArray(orders.status, FINAL)),
      pending: f(inArray(orders.status, PENDING)),
      basketSum: sql<number>`coalesce(sum(${orders.total}) filter (where ${w} and ${orders.status} not in ('annulee','injoignable')), 0)::int`,
      basketN: f(notInArray(orders.status, LOST)),
    };
  };
  const cur = agg(true);
  const prev = agg(false);
  const [r] = await db
    .select({
      c_total: cur.total, c_revenue: cur.revenue, c_confirmed: cur.confirmed, c_decided: cur.decided,
      c_delivered: cur.delivered, c_finalized: cur.finalized, c_pending: cur.pending, c_bSum: cur.basketSum, c_bN: cur.basketN,
      p_total: prev.total, p_revenue: prev.revenue, p_confirmed: prev.confirmed, p_decided: prev.decided,
      p_delivered: prev.delivered, p_finalized: prev.finalized, p_pending: prev.pending, p_bSum: prev.basketSum, p_bN: prev.basketN,
    })
    .from(orders)
    .where(and(gte(orders.createdAt, prevStart), lt(orders.createdAt, end)));

  const rate = (a: number, b: number) => (b > 0 ? (a / b) * 100 : null);
  const mk = (x: "c" | "p") => ({
    revenue: r[`${x}_revenue`],
    orders: r[`${x}_total`],
    confirmRate: rate(r[`${x}_confirmed`], r[`${x}_decided`]),
    deliveryRate: rate(r[`${x}_delivered`], r[`${x}_finalized`]),
    basket: r[`${x}_bN`] > 0 ? Math.round(r[`${x}_bSum`] / r[`${x}_bN`]) : null,
    pending: r[`${x}_pending`],
  });
  return { current: mk("c"), previous: mk("p") };
}

/** One point per UTC day of the period (zero-filled). Sales = orders not cancelled/unreachable. */
export async function getDailySales(p: Period) {
  await requireAdmin();
  const { start, end } = windows(p);
  const rows = await db
    .select({
      day: sql<string>`to_char(${orders.createdAt}, 'YYYY-MM-DD')`,
      amount: sql<number>`coalesce(sum(${orders.total}), 0)::int`,
      n: count(),
    })
    .from(orders)
    .where(and(gte(orders.createdAt, start), lt(orders.createdAt, end), notInArray(orders.status, LOST)))
    .groupBy(sql`1`);
  const byDay = new Map(rows.map((r) => [r.day, r]));
  return Array.from({ length: p }, (_, i) => {
    const date = new Date(+start + i * DAY);
    const key = date.toISOString().slice(0, 10);
    return { date, amount: byDay.get(key)?.amount ?? 0, n: byDay.get(key)?.n ?? 0 };
  });
}

export async function getOrdersBySource(p: Period) {
  await requireAdmin();
  const { start, end } = windows(p);
  return db
    .select({ source: orders.source, n: count() })
    .from(orders)
    .where(and(gte(orders.createdAt, start), lt(orders.createdAt, end)))
    .groupBy(orders.source)
    .orderBy(desc(count()))
    .limit(8);
}

export async function getLatestOrders() {
  await requireAdmin();
  const rows = await db
    .select({
      id: orders.id, total: orders.total, status: orders.status, createdAt: orders.createdAt,
      customerName: orders.customerName, city: orders.city,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .orderBy(desc(orders.createdAt))
    .limit(5);
  return rows.map((r) => ({ ...r, number: orderNumber(r.id) }));
}

export async function getTopProducts(p: Period) {
  await requireAdmin();
  const { start, end } = windows(p);
  const rows = await db
    .select({
      id: products.id, name: products.name, images: products.images,
      sales: count(), units: sum(orders.qty).mapWith(Number), revenue: sum(orders.total).mapWith(Number),
    })
    .from(orders)
    .innerJoin(products, eq(products.id, orders.productId))
    .where(and(gte(orders.createdAt, start), lt(orders.createdAt, end), notInArray(orders.status, LOST)))
    .groupBy(products.id)
    .orderBy(desc(sum(orders.total)))
    .limit(3);
  return rows.map((r) => ({ ...r, image: r.images[0] ?? null }));
}
