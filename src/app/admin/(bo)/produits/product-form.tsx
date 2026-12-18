"use client";

import { useActionState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { updateProduct, type ProductFormState } from "@/app/actions/admin-product";

type Initial = {
  productId: number; name: string; category: string; basePrice: number; comparePrice: number | null;
  bundle2: number; bundle3: number; colors: string; capacities: string; announcement: string; whatsappNumber: string;
};

const card = "p-md gap-sm shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
const input = "bg-surface";
const CATEGORIES = ["Électronique & Gadgets", "Beauté & Soins", "Mode & Vêtements", "Cuisine & Maison", "Santé & Bien-être"];

function Field({ id, label, children, hint }: { id: string; label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id} className="font-label text-label-sm text-on-surface">{label}</Label>
      {children}
      {hint && <span className="font-body text-label-sm text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function ProductForm({ initial, gallery }: { initial: Initial; gallery: ReactNode }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(updateProduct, {});
  const categories = CATEGORIES.includes(initial.category) ? CATEGORIES : [initial.category, ...CATEGORIES].filter(Boolean);

  return (
    <form key={state.values ? JSON.stringify(state.values) : "initial"} action={action} className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
      <input type="hidden" name="productId" value={initial.productId} />

      <div className="xl:col-span-8 flex flex-col gap-md">
        <Card className={card}>
          <h2 className="font-headline text-headline-sm text-on-surface">1. Produit, Catégorie &amp; Prix (FCFA)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            <Field id="name" label="Nom du produit">
              <Input id="name" name="name" defaultValue={state.values?.name ?? initial.name} required className={input} />
            </Field>
            <Field id="category" label="Type de produit">
              <NativeSelect id="category" name="category" defaultValue={state.values?.category ?? initial.category} containerClassName="w-full" className="bg-surface">
                {categories.map((c) => <NativeSelectOption key={c}>{c}</NativeSelectOption>)}
              </NativeSelect>
            </Field>
            <Field id="basePrice" label="Prix promotionnel (FCFA)" hint="Prix d'une pièce">
              <Input id="basePrice" name="basePrice" inputMode="numeric" defaultValue={state.values?.basePrice ?? initial.basePrice} required className={`${input} tabular-nums`} />
            </Field>
            <Field id="comparePrice" label="Ancien prix barré (FCFA)" hint="Laisser vide pour masquer">
              <Input id="comparePrice" name="comparePrice" inputMode="numeric" defaultValue={state.values?.comparePrice ?? initial.comparePrice ?? ""} className={`${input} tabular-nums`} />
            </Field>
          </div>
        </Card>

        <Card className={card}>
          <h2 className="font-headline text-headline-sm text-on-surface">2. Variantes &amp; Offres Groupées</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            <Field id="colors" label="Couleurs disponibles" hint="Séparées par des virgules">
              <Input id="colors" name="colors" defaultValue={state.values?.colors ?? initial.colors} required className={input} />
            </Field>
            <Field id="capacities" label="Tailles ou Capacités" hint="Séparées par des virgules">
              <Input id="capacities" name="capacities" defaultValue={state.values?.capacities ?? initial.capacities} required className={input} />
            </Field>
            <Field id="bundle2" label="Pack 2 pièces (FCFA)">
              <Input id="bundle2" name="bundle2" inputMode="numeric" defaultValue={state.values?.bundle2 ?? initial.bundle2} required className={`${input} tabular-nums`} />
            </Field>
            <Field id="bundle3" label="Pack 3 pièces (FCFA)">
              <Input id="bundle3" name="bundle3" inputMode="numeric" defaultValue={state.values?.bundle3 ?? initial.bundle3} required className={`${input} tabular-nums`} />
            </Field>
          </div>
        </Card>

        <Card className={card}>
          <h2 className="font-headline text-headline-sm text-on-surface">3. Galerie Photos</h2>
          {gallery}
          <p className="font-body text-label-sm text-muted-foreground">L&apos;ajout de photos et d&apos;avis arrive dans une prochaine version.</p>
        </Card>
      </div>

      <aside className="xl:col-span-4 flex flex-col gap-md">
        <Card className={card}>
          <h2 className="font-headline text-headline-sm text-on-surface">Paiement du produit</h2>
          <div className="p-sm rounded-input border-2 border-primary bg-primary-tint flex flex-col">
            <span className="font-label text-label-sm text-on-primary-tint">Paiement à la livraison</span>
            <span className="font-body text-label-sm text-muted-foreground">Espèces à la réception du colis</span>
          </div>
          <div className="p-sm rounded-input border border-border flex items-center justify-between opacity-60">
            <span className="font-label text-label-sm text-on-surface">Mobile Money</span>
            <Badge variant="secondary" className="bg-surface-alt text-muted-foreground">Bientôt</Badge>
          </div>
          <Field id="announcement" label="Barre d'annonce supérieure">
            <Input id="announcement" name="announcement" defaultValue={state.values?.announcement ?? initial.announcement} maxLength={160} className={input} />
          </Field>
          <Field id="whatsappNumber" label="Numéro WhatsApp Commandes" hint="Avec l'indicatif pays, ex : 225 07 00 00 00 00">
            <Input id="whatsappNumber" name="whatsappNumber" type="tel" defaultValue={state.values?.whatsappNumber ?? initial.whatsappNumber} required className={`${input} tabular-nums`} />
          </Field>
        </Card>

        <div className="flex flex-col gap-xs" aria-live="polite">
          {state.error && <p role="alert" className="p-sm rounded-input bg-gold-tint text-on-gold-tint font-label text-label-sm">{state.error}</p>}
          {state.ok && !pending && <p className="p-sm rounded-input bg-primary-tint text-on-primary-tint font-label text-label-sm">Modifications publiées ✓</p>}
          <Button type="submit" size="lg" disabled={pending} className="h-12 text-label-lg">
            {pending ? "Publication…" : "Enregistrer & publier"}
          </Button>
        </div>
      </aside>
    </form>
  );
}
