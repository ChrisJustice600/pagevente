"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { CAMPAIGN_SOURCES, SLUG_RE } from "@/lib/campaign-sources";

const utmVal = z.string().trim().max(80).regex(SLUG_RE, "Lettres minuscules, chiffres, - et _ uniquement");
const Input = z.object({
  name: z.string().trim().min(1, "Nom requis").max(80),
  source: z.enum(CAMPAIGN_SOURCES),
  medium: utmVal.min(1, "Medium requis"),
  utm_campaign: utmVal.min(1, "Campagne requise"),
  utm_content: utmVal.optional(),
  utm_term: utmVal.optional(),
});

export type CampaignState = { error?: string; values?: Record<string, string> } | undefined;

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);

export async function createCampaign(_prev: CampaignState, formData: FormData): Promise<CampaignState> {
  await requireAdmin();
  const get = (k: string) => String(formData.get(k) ?? "") || undefined;
  const parsed = Input.safeParse({
    name: get("name"), source: get("source"), medium: get("medium"), utm_campaign: get("utm_campaign"),
    utm_content: get("utm_content"), utm_term: get("utm_term"),
  });
  if (!parsed.success) {
    // echoed back: React resets the form after the action, this keeps what was typed
    const values = Object.fromEntries([...formData].flatMap(([k, v]) => (typeof v === "string" ? [[k, v.slice(0, 80)]] : [])));
    return { error: parsed.error.issues[0].message, values };
  }
  const { name, source, medium, ...rest } = parsed.data;
  const slug = `${slugify(name) || "lien"}-${randomBytes(3).toString("hex")}`;
  const utm = Object.fromEntries(Object.entries(rest).filter(([, v]) => v));
  await db.insert(campaigns).values({ name, slug, source, medium, utm });
  redirect(`/admin/campagnes?new=${slug}`);
}

export async function deleteCampaign(id: number) {
  await requireAdmin();
  await db.delete(campaigns).where(eq(campaigns.id, z.coerce.number().int().positive().parse(id)));
  refresh();
}
