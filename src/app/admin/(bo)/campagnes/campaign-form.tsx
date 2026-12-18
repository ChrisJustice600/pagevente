"use client";

import { useActionState } from "react";
import { createCampaign } from "@/app/actions/admin-campaigns";
import { CAMPAIGN_SOURCES } from "@/lib/campaign-sources";

const input = "h-[52px] px-sm bg-surface border border-border rounded-input font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary";
const small = "h-[40px] px-xs bg-surface border border-border rounded-input font-body text-body-sm";

export function CampaignForm() {
  const [state, action, pending] = useActionState(createCampaign, undefined);
  const v = state?.values ?? {};
  return (
    <form key={JSON.stringify(v)} action={action} className="flex flex-col gap-sm">
      <div className="flex flex-col gap-1">
        <label htmlFor="camp-source" className="font-label text-label-sm text-on-surface">Source de trafic</label>
        <select id="camp-source" name="source" className={input} defaultValue={v.source ?? "whatsapp"}>
          {CAMPAIGN_SOURCES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="camp-name" className="font-label text-label-sm text-on-surface">Nom de la campagne</label>
        <input id="camp-name" name="name" defaultValue={v.name} required maxLength={80} placeholder="Promo Abidjan décembre" className={input} />
      </div>
      <div className="grid grid-cols-2 gap-xs">
        <div className="flex flex-col gap-1">
          <label htmlFor="camp-medium" className="font-label text-label-sm text-on-surface">Medium</label>
          <input id="camp-medium" name="medium" required maxLength={80} pattern="[a-z0-9_\-]+" defaultValue={v.medium ?? "social"} className={input} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="camp-utm" className="font-label text-label-sm text-on-surface">utm_campaign</label>
          <input id="camp-utm" name="utm_campaign" defaultValue={v.utm_campaign} required maxLength={80} pattern="[a-z0-9_\-]+" placeholder="promo_abidjan_dec" className={input} />
        </div>
      </div>
      <details className="border border-border rounded-input p-sm bg-background">
        <summary className="cursor-pointer font-label text-label-sm text-primary">Paramètres UTM avancés</summary>
        <div className="grid grid-cols-2 gap-xs pt-sm">
          <input name="utm_content" defaultValue={v.utm_content} aria-label="utm_content" placeholder="utm_content" maxLength={80} pattern="[a-z0-9_\-]*" className={small} />
          <input name="utm_term" defaultValue={v.utm_term} aria-label="utm_term" placeholder="utm_term" maxLength={80} pattern="[a-z0-9_\-]*" className={small} />
        </div>
      </details>
      {state?.error && <p role="alert" className="font-body text-body-sm text-error">{state.error}</p>}
      <button type="submit" disabled={pending} className="h-[48px] px-sm bg-primary hover:bg-primary-hover text-on-primary rounded-button font-label text-label-sm disabled:opacity-60">
        {pending ? "Création…" : "Générer le lien"}
      </button>
    </form>
  );
}
