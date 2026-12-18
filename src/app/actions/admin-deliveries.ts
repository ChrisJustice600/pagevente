"use server";

import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { orderEvents, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function settleCourierCash(courierId: number, orderIds: number[]) {
  await requireAdmin();
  const id = z.coerce.number().int().positive().parse(courierId);
  const ids = z.array(z.number().int().positive()).min(1).max(500).parse(orderIds);
  await db.transaction(async (tx) => {
    const settled = await tx
      .update(orders)
      .set({ cashCollected: true })
      .where(and(inArray(orders.id, ids), eq(orders.courierId, id), eq(orders.status, "livree"), eq(orders.cashCollected, false)))
      .returning({ id: orders.id });
    if (settled.length) await tx.insert(orderEvents).values(settled.map((o) => ({ orderId: o.id, label: "Versement validé" })));
  });
  refresh();
}
