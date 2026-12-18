import "server-only";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { couriers, customers, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { orderNumber } from "@/lib/orders";

export const TABS = { toutes: null, en_cours: "en_livraison", livree: "livree", echec: "injoignable" } as const;
export type Tab = keyof typeof TABS;
export const isTab = (v: unknown): v is Tab => typeof v === "string" && Object.hasOwn(TABS, v);

// shortcut: no delivered_at column; "today" = a "Statut → Livrée" order event created today. Add a column if events get pruned.
const deliveredToday = sql`exists (select 1 from order_events e where e.order_id = ${orders.id} and e.label = 'Statut → Livrée' and e.created_at >= date_trunc('day', now()))`;
const ACTIVE = ["en_livraison", "livree", "injoignable"] as const;

export async function deliveryKpis() {
  await requireAdmin();
  const [r] = await db
    .select({
      inTransit: sql<number>`count(*) filter (where ${orders.status} = 'en_livraison')::int`,
      couriersActive: sql<number>`count(distinct ${orders.courierId}) filter (where ${orders.status} = 'en_livraison')::int`,
      deliveredToday: sql<number>`count(*) filter (where ${orders.status} = 'livree' and ${deliveredToday})::int`,
      codToday: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} = 'livree' and ${orders.cashCollected} and ${deliveredToday}), 0)::int`,
      toRemit: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} = 'livree' and not ${orders.cashCollected}), 0)::int`,
      failed: sql<number>`count(*) filter (where ${orders.status} = 'injoignable')::int`,
    })
    .from(orders)
    .where(inArray(orders.status, [...ACTIVE]));
  return r;
}

export async function tabCounts() {
  await requireAdmin();
  const [r] = await db
    .select({
      en_cours: sql<number>`count(*) filter (where ${orders.status} = 'en_livraison')::int`,
      livree: sql<number>`count(*) filter (where ${orders.status} = 'livree')::int`,
      echec: sql<number>`count(*) filter (where ${orders.status} = 'injoignable')::int`,
    })
    .from(orders)
    .where(inArray(orders.status, [...ACTIVE]));
  return { ...r, toutes: r.en_cours + r.livree + r.echec };
}

export async function listDeliveries(tab: string | undefined) {
  await requireAdmin();
  const status = isTab(tab) ? TABS[tab] : null;
  const rows = await db
    .select({
      id: orders.id, total: orders.total, status: orders.status, cashCollected: orders.cashCollected,
      name: orders.customerName, phone: customers.phone, city: orders.city, courier: couriers.name,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .leftJoin(couriers, eq(couriers.id, orders.courierId))
    .where(status ? eq(orders.status, status) : inArray(orders.status, [...ACTIVE]))
    .orderBy(desc(orders.createdAt))
    .limit(100); // shortcut: no pagination, add one past ~100 live deliveries
  return rows.map((r) => ({ ...r, number: orderNumber(r.id) }));
}

export async function courierCash() {
  await requireAdmin();
  return db
    .select({
      id: couriers.id, name: couriers.name, zone: couriers.zone,
      delivered: sql<number>`count(${orders.id}) filter (where ${orders.status} = 'livree' and ${deliveredToday})::int`,
      assigned: sql<number>`count(${orders.id}) filter (where ${orders.status} = 'en_livraison' or (${orders.status} = 'livree' and ${deliveredToday}))::int`,
      toRemit: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} = 'livree' and not ${orders.cashCollected}), 0)::int`,
      // ids behind toRemit, so "Valider versement" settles exactly what the admin saw
      pendingIds: sql<number[]>`coalesce(json_agg(${orders.id}) filter (where ${orders.status} = 'livree' and not ${orders.cashCollected}), '[]'::json)`,
    })
    .from(couriers)
    .leftJoin(orders, eq(orders.courierId, couriers.id))
    .where(eq(couriers.active, true))
    .groupBy(couriers.id)
    .orderBy(couriers.name);
}
