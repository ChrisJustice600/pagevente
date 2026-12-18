"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { orderEvents, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function settleCourierCash(courierId: number) {
  await requireAdmin();
  const id = z.coerce.number().int().positive().parse(courierId);
  await db.transaction(async (tx) => {
    const settled = await tx
      .update(orders)
      .set({ cashCollected: true })
      .where(and(eq(orders.courierId, id), eq(orders.status, "livree"), eq(orders.cashCollected, false)))
      .returning({ id: orders.id });
    if (settled.length) await tx.insert(orderEvents).values(settled.map((o) => ({ orderId: o.id, label: "Versement validé" })));
  });
  refresh();
}
