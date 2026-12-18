"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createOrder, type OrderState } from "@/app/actions/order";
import { formatFCFA } from "@/lib/pricing";
import { useOrder } from "./order-context";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export function OrderModal() {
  const { modalOpen, closeModal, color, capacity, qty, total } = useOrder();
  const [state, action, pending] = useActionState<OrderState, FormData>(createOrder, {});
  const idempotencyKey = useRef<string | null>(null);

  const submit = (fd: FormData) => {
    // One key per form: a double tap or retry returns the same order instead of creating two.
    idempotencyKey.current ??= uuidV4();
    fd.set("idempotencyKey", idempotencyKey.current);
    // UTM params from the landing URL travel with the order (read at submit so the page stays static).
    const q = new URLSearchParams(window.location.search);
    for (const k of UTM_KEYS) if (q.get(k)) fd.set(k, q.get(k)!);
    return action(fd);
  };

  useEffect(() => {
    if (modalOpen) idempotencyKey.current = null; // each opening is a new order attempt
  }, [modalOpen]);

  const fe = state.fieldErrors ?? {};
  const field = (name: "name" | "phone" | "city") => ({
    name,
    id: `m-${name}`,
    required: true,
    defaultValue: state.values?.[name],
    "aria-invalid": !!fe[name] || undefined,
    "aria-describedby": fe[name] ? `m-${name}-err` : undefined,
    className: `h-[52px] bg-surface text-body-md ${fe[name] ? "border-error" : ""}`,
  });
  const err = (name: "name" | "phone" | "city") =>
    fe[name] && <span id={`m-${name}-err`} className="font-label text-label-sm text-error">{fe[name]}</span>;

  return (
    <Dialog open={modalOpen} onOpenChange={(o) => !o && closeModal()}>
      <DialogContent aria-describedby={undefined} className="gap-sm max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Finaliser votre commande</DialogTitle>
        </DialogHeader>
        <div className="bg-primary-tint rounded-input p-sm flex items-center justify-between">
          <span className="font-label text-label-sm text-on-primary-tint">{qty} × {color} • {capacity}</span>
          <span className="font-price text-price-md text-primary tabular-nums">{formatFCFA(total)}</span>
        </div>

        <form action={submit} className="flex flex-col gap-sm" noValidate>
          <input type="hidden" name="color" value={color} />
          <input type="hidden" name="capacity" value={capacity} />
          <input type="hidden" name="qty" value={qty} />
          {/* honeypot, hidden from humans and assistive tech */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

          <div className="flex flex-col gap-1">
            <Label htmlFor="m-name" className="font-label text-label-sm text-on-surface">Nom complet</Label>
            <Input {...field("name")} type="text" autoComplete="name" placeholder="Ex : Aminata Diallo" />
            {err("name")}
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="m-phone" className="font-label text-label-sm text-on-surface">Téléphone / WhatsApp</Label>
            <Input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="Ex : 07 08 09 10 11" />
            {err("phone")}
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="m-city" className="font-label text-label-sm text-on-surface">Ville &amp; Quartier de livraison</Label>
            <Input {...field("city")} type="text" autoComplete="address-level2" placeholder="Ex : Abidjan, Cocody Angré" />
            {err("city")}
          </div>

          {state.error && (
            <p role="alert" className="p-sm bg-gold-tint text-on-gold-tint rounded-input font-label text-label-sm">{state.error}</p>
          )}

          <Button type="submit" variant="cta" size="lg" disabled={pending} className="w-full text-body-lg">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">{pending ? "hourglass_top" : "check_circle"}</span>
            <span>{pending ? "Envoi en cours…" : "Confirmer – Paiement à la livraison"}</span>
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// crypto.randomUUID needs a secure context; plain-http LAN testing on a phone doesn't have one.
function uuidV4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
