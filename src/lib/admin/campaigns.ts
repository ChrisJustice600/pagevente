import "server-only";
import { and, desc, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { campaigns, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

/**
 * Attribution: an order belongs to a campaign when orders.utm->>'utm_campaign' equals the campaign's
 * utm.utm_campaign (not orders.source, which is a coarse channel shared by many campaigns).
 * Cancelled orders are excluded from count and revenue. Campaigns sharing a utm_campaign share orders.
 */
export async function listCampaigns() {
  await requireAdmin();
  return db
    .select({
      id: campaigns.id, name: campaigns.name, slug: campaigns.slug, source: campaigns.source,
      medium: campaigns.medium, clicks: campaigns.clicks, createdAt: campaigns.createdAt,
      orderCount: sql<number>`count(${orders.id})::int`,
      revenue: sql<number>`coalesce(sum(${orders.total}), 0)::int`,
    })
    .from(campaigns)
    .leftJoin(orders, and(sql`${orders.utm}->>'utm_campaign' = ${campaigns.utm}->>'utm_campaign'`, ne(orders.status, "annulee")))
    .groupBy(campaigns.id)
    .orderBy(desc(campaigns.createdAt));
}
