"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function saveCustomerNote(customerId: number, note: string) {
  await requireAdmin();
  const id = z.coerce.number().int().positive().parse(customerId);
  await db.update(customers).set({ note: z.string().max(1000).parse(note) }).where(eq(customers.id, id));
  refresh();
}
