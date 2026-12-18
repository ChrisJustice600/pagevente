"use server";

import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { couriers, orderEvents, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { isStatus, STATUS_LABELS } from "@/lib/admin/orders";

const Id = z.coerce.number().int().positive();

export async function setOrderStatus(orderId: number, status: string) {
  await requireAdmin();
  const id = Id.parse(orderId);
  if (!isStatus(status)) throw new Error("invalid status");
  await db.transaction(async (tx) => {
    await tx.update(orders).set({ status }).where(eq(orders.id, id));
    await tx.insert(orderEvents).values({ orderId: id, label: `Statut → ${STATUS_LABELS[status]}` });
  });
  refresh();
}

export async function assignCourier(orderId: number, courierId: number | null) {
  await requireAdmin();
  const id = Id.parse(orderId);
  let label = "Livreur retiré";
  if (courierId !== null) {
    const cid = Id.parse(courierId);
    const [c] = await db.select({ name: couriers.name }).from(couriers).where(eq(couriers.id, cid));
    if (!c) throw new Error("unknown courier");
    label = `Livreur assigné : ${c.name}`;
  }
  await db.transaction(async (tx) => {
    await tx.update(orders).set({ courierId }).where(eq(orders.id, id));
    await tx.insert(orderEvents).values({ orderId: id, label });
  });
  refresh();
}

export async function saveInternalNote(orderId: number, note: string) {
  await requireAdmin();
  const id = Id.parse(orderId);
  await db.update(orders).set({ internalNote: z.string().max(1000).parse(note) }).where(eq(orders.id, id));
  refresh();
}

export async function confirmOrders(orderIds: number[]) {
  await requireAdmin();
  const ids = z.array(Id).min(1).max(200).parse(orderIds);
  await db.transaction(async (tx) => {
    const updated = await tx.update(orders).set({ status: "confirmee" })
      .where(and(inArray(orders.id, ids), inArray(orders.status, ["nouvelle", "a_confirmer"])))
      .returning({ id: orders.id });
    if (updated.length) await tx.insert(orderEvents).values(updated.map((o) => ({ orderId: o.id, label: "Statut → Confirmée (lot)" })));
  });
  refresh();
}
