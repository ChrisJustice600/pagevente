import "server-only";
import { and, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { couriers, customers, orderEvents, orders, ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { orderNumber } from "@/lib/orders";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  nouvelle: "Nouvelle", a_confirmer: "À confirmer", confirmee: "Confirmée", en_livraison: "En livraison",
  livree: "Livrée", annulee: "Annulée", injoignable: "Injoignable",
};

export const isStatus = (v: unknown): v is OrderStatus => ORDER_STATUSES.includes(v as OrderStatus);

export type OrderFilters = { status?: string; q?: string; source?: string; city?: string; page?: number };
export const PAGE_SIZE = 50;

export async function listOrders(f: OrderFilters) {
  await requireAdmin();
  const where: SQL[] = [];
  if (isStatus(f.status)) where.push(eq(orders.status, f.status));
  if (f.source) where.push(eq(orders.source, f.source.slice(0, 40)));
  if (f.city) where.push(ilike(orders.city, `${escapeLike(f.city.slice(0, 60))}%`));
  if (f.q) {
    const q = f.q.trim().slice(0, 60);
    const digits = q.replace(/\D/g, "");
    // "AF-1234" or a short bare number is an order number; long digit strings are phones (and overflow int4)
    const num = /^(AF-)?\d{1,9}$/i.test(q) ? Number(q.replace(/\D/g, "")) - 1000 : NaN;
    const conds: SQL[] = [ilike(orders.customerName, `%${escapeLike(q)}%`)];
    if (digits.length >= 4) conds.push(ilike(customers.phone, `%${digits}%`));
    if (Number.isInteger(num) && num > 0) conds.push(eq(orders.id, num));
    where.push(or(...conds)!);
  }
  const page = Math.max(1, f.page ?? 1);
  const rows = await db
    .select({
      id: orders.id, status: orders.status, source: orders.source, qty: orders.qty, color: orders.color,
      capacity: orders.capacity, total: orders.total, createdAt: orders.createdAt, courierId: orders.courierId,
      customerName: orders.customerName, phone: customers.phone, city: orders.city,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);
  return rows.map((r) => ({ ...r, number: orderNumber(r.id) }));
}

export async function statusCounts() {
  await requireAdmin();
  const rows = await db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status);
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  for (const r of rows) counts[r.status] = r.n;
  return { ...counts, all: rows.reduce((a, r) => a + r.n, 0) };
}

export async function getOrderDetail(id: number) {
  await requireAdmin();
  const [o] = await db
    .select({
      id: orders.id, status: orders.status, source: orders.source, qty: orders.qty, color: orders.color,
      capacity: orders.capacity, total: orders.total, internalNote: orders.internalNote, courierId: orders.courierId,
      createdAt: orders.createdAt, customerName: orders.customerName, phone: customers.phone, city: orders.city,
    })
    .from(orders).innerJoin(customers, eq(customers.id, orders.customerId)).where(eq(orders.id, id));
  if (!o) return null;
  const events = await db.select().from(orderEvents).where(eq(orderEvents.orderId, id)).orderBy(orderEvents.createdAt);
  return { ...o, number: orderNumber(o.id), events };
}

export async function listCouriers() {
  await requireAdmin();
  return db.select().from(couriers).where(eq(couriers.active, true)).orderBy(couriers.name);
}

export async function listSources() {
  await requireAdmin();
  const rows = await db.selectDistinct({ source: orders.source }).from(orders).orderBy(sql`1`);
  return rows.map((r) => r.source);
}

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);
