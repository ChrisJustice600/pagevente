"use client";

import { useActionState, useEffect, useRef } from "react";
import { createOrder, type OrderState } from "@/app/actions/order";
import { formatFCFA } from "@/lib/pricing";
import { useOrder } from "./order-context";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const input =
  "h-[52px] px-sm bg-surface border rounded-input font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary";

export function OrderModal() {
  const { modalOpen, closeModal, color, capacity, qty, total } = useOrder();
  const [state, action, pending] = useActionState<OrderState, FormData>(createOrder, {});
  const dialog = useRef<HTMLDialogElement>(null);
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
    const d = dialog.current;
    if (!d) return;
    if (modalOpen && !d.open) {
      idempotencyKey.current = null; // each opening is a new order attempt
      d.showModal();
    }
    if (!modalOpen && d.open) d.close();
  }, [modalOpen]);

  const fe = state.fieldErrors ?? {};
  const field = (name: "name" | "phone" | "city") => ({
    name,
    id: `m-${name}`,
    required: true,
    defaultValue: state.values?.[name],
    "aria-invalid": !!fe[name] || undefined,
    "aria-describedby": fe[name] ? `m-${name}-err` : undefined,
    className: `${input} ${fe[name] ? "border-error" : "border-border"}`,
  });
  const err = (name: "name" | "phone" | "city") =>
    fe[name] && <span id={`m-${name}-err`} className="font-label text-label-sm text-error">{fe[name]}</span>;

  return (
    <dialog
      ref={dialog}
      onClose={closeModal}
      onClick={(e) => e.target === e.currentTarget && closeModal()}
      aria-labelledby="order-modal-title"
      className="m-0 sm:m-auto mt-auto w-full max-w-none sm:max-w-md bg-transparent p-0 backdrop:bg-on-background/60"
    >
      <div className="bg-surface w-full rounded-t-card sm:rounded-card p-md flex flex-col gap-sm max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 id="order-modal-title" className="font-headline text-headline-sm text-on-surface">Finaliser votre commande</h3>
          <button type="button" onClick={closeModal} aria-label="Fermer"
            className="w-10 h-10 rounded-full bg-surface-alt flex items-center justify-center text-on-surface">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>
        </div>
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
            <label htmlFor="m-name" className="font-label text-label-sm text-on-surface">Nom complet</label>
            <input {...field("name")} type="text" autoComplete="name" placeholder="Ex : Aminata Diallo" />
            {err("name")}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="m-phone" className="font-label text-label-sm text-on-surface">Téléphone / WhatsApp</label>
            <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="Ex : 07 08 09 10 11" />
            {err("phone")}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="m-city" className="font-label text-label-sm text-on-surface">Ville &amp; Quartier de livraison</label>
            <input {...field("city")} type="text" autoComplete="address-level2" placeholder="Ex : Abidjan, Cocody Angré" />
            {err("city")}
          </div>

          {state.error && (
            <p role="alert" className="p-sm bg-gold-tint text-on-gold-tint rounded-input font-label text-label-sm">{state.error}</p>
          )}

          <button type="submit" disabled={pending}
            className="w-full min-h-[56px] bg-cta hover:bg-cta-hover disabled:opacity-60 text-cta-text rounded-button font-body text-body-lg flex items-center justify-center gap-xs">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">{pending ? "hourglass_top" : "check_circle"}</span>
            <span>{pending ? "Envoi en cours…" : "Confirmer – Paiement à la livraison"}</span>
          </button>
        </form>
      </div>
    </dialog>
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
