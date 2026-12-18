import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, products } from "@/db/schema";

export const orderNumber = (id: number) => `AF-${1000 + id}`;

/** Public confirmation view: lookup by unguessable publicId, returns no phone number. */
export async function getPublicOrder(publicId: string) {
  if (!/^[\w-]{16}$/.test(publicId)) return null;
  const [row] = await db
    .select({
      id: orders.id, color: orders.color, capacity: orders.capacity, qty: orders.qty, total: orders.total,
      createdAt: orders.createdAt, firstName: orders.customerName, city: orders.city,
      productName: products.name, image: products.images, whatsappNumber: products.whatsappNumber,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .innerJoin(products, eq(products.id, orders.productId))
    .where(eq(orders.publicId, publicId));
  if (!row) return null;
  return {
    number: orderNumber(row.id),
    firstName: row.firstName.split(" ")[0],
    city: row.city,
    productName: row.productName,
    image: row.image[0] ?? null,
    color: row.color, capacity: row.capacity, qty: row.qty, total: row.total,
    createdAt: row.createdAt,
    whatsappNumber: row.whatsappNumber,
  };
}

/** A signed-in customer's own orders (newest first). Callers pass the id from requireUser(). */
export async function getUserOrders(userId: string) {
  const rows = await db
    .select({
      id: orders.id, publicId: orders.publicId, status: orders.status, total: orders.total, qty: orders.qty,
      color: orders.color, capacity: orders.capacity, createdAt: orders.createdAt, productName: products.name,
    })
    .from(orders)
    .innerJoin(products, eq(products.id, orders.productId))
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt))
    .limit(50);
  return rows.map((r) => ({ ...r, number: orderNumber(r.id) }));
}
