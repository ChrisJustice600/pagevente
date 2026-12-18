"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { createCampaign } from "@/app/actions/admin-campaigns";
import { CAMPAIGN_SOURCES, sourceLabel } from "@/lib/campaign-sources";

const input = "h-[52px] bg-surface";
const small = "h-[40px] px-xs bg-surface";

export function CampaignForm() {
  const [state, action, pending] = useActionState(createCampaign, undefined);
  const v = state?.values ?? {};
  return (
    <form key={JSON.stringify(v)} action={action} className="flex flex-col gap-sm">
      <div className="flex flex-col gap-1">
        <Label htmlFor="camp-source" className="font-label text-label-sm text-on-surface">Source de trafic</Label>
        <NativeSelect id="camp-source" name="source" containerClassName="w-full" className={input} defaultValue={v.source ?? "whatsapp"}>
          {CAMPAIGN_SOURCES.map((s) => <NativeSelectOption key={s} value={s}>{sourceLabel(s)}</NativeSelectOption>)}
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="camp-name" className="font-label text-label-sm text-on-surface">Nom de la campagne</Label>
        <Input id="camp-name" name="name" defaultValue={v.name} required maxLength={80} placeholder="Promo Abidjan décembre" className={input} />
      </div>
      <div className="grid grid-cols-2 gap-xs">
        <div className="flex flex-col gap-1">
          <Label htmlFor="camp-medium" className="font-label text-label-sm text-on-surface">Medium</Label>
          <Input id="camp-medium" name="medium" required maxLength={80} pattern="[a-z0-9_\-]+" defaultValue={v.medium ?? "social"} className={input} />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="camp-utm" className="font-label text-label-sm text-on-surface">utm_campaign</Label>
          <Input id="camp-utm" name="utm_campaign" defaultValue={v.utm_campaign} required maxLength={80} pattern="[a-z0-9_\-]+" placeholder="promo_abidjan_dec" className={input} />
        </div>
      </div>
      <details className="border border-border rounded-input p-sm bg-background">
        <summary className="cursor-pointer font-label text-label-sm text-primary">Paramètres UTM avancés</summary>
        <div className="grid grid-cols-2 gap-xs pt-sm">
          <Input name="utm_content" defaultValue={v.utm_content} aria-label="utm_content" placeholder="utm_content" maxLength={80} pattern="[a-z0-9_\-]*" className={small} />
          <Input name="utm_term" defaultValue={v.utm_term} aria-label="utm_term" placeholder="utm_term" maxLength={80} pattern="[a-z0-9_\-]*" className={small} />
        </div>
      </details>
      {state?.error && <p role="alert" className="font-body text-body-sm text-error">{state.error}</p>}
      <Button type="submit" disabled={pending} className="h-[48px] text-label-sm">
        {pending ? "Création…" : "Générer le lien"}
      </Button>
    </form>
  );
}
