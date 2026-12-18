import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { SLUG_RE } from "@/lib/campaign-sources";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (slug.length > 120 || !SLUG_RE.test(slug)) return new Response("Not found", { status: 404 });
  const [c] = await db.update(campaigns).set({ clicks: sql`${campaigns.clicks} + 1` })
    .where(eq(campaigns.slug, slug)).returning({ source: campaigns.source, medium: campaigns.medium, utm: campaigns.utm });
  if (!c) return new Response("Not found", { status: 404 });
  const q = new URLSearchParams({ utm_source: c.source, utm_medium: c.medium });
  for (const k of ["utm_campaign", "utm_content", "utm_term"]) {
    const v = c.utm[k];
    if (v && SLUG_RE.test(v)) q.set(k, v);
  }
  // Fixed relative target: never user-supplied (no open redirect).
  return new Response(null, { status: 302, headers: { Location: `/?${q}`, "Cache-Control": "no-store" } });
}
