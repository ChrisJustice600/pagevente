"use client";

import { useState, useTransition } from "react";
import { saveInternalNote } from "@/app/actions/admin-orders";

export function WhatsAppMessage({ phone, initial }: { phone: string; initial: string }) {
  const [text, setText] = useState(initial);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="drawer-wa-msg" className="font-label text-label-sm text-on-surface">Message de confirmation WhatsApp</label>
      <textarea id="drawer-wa-msg" rows={4} value={text} onChange={(e) => setText(e.target.value)}
        className="p-sm bg-surface border border-border rounded-input font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary" />
      <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"
        className="w-full min-h-[44px] bg-whatsapp text-whatsapp-text rounded-button font-label text-label-sm flex items-center justify-center gap-xs">
        Envoyer sur WhatsApp
      </a>
    </div>
  );
}

export function NoteForm({ orderId, initial }: { orderId: number; initial: string }) {
  const [pending, start] = useTransition();
  return (
    <form className="flex flex-col gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        const note = String(new FormData(e.currentTarget).get("note") ?? "");
        start(async () => { await saveInternalNote(orderId, note); });
      }}>
      <label htmlFor="drawer-notes" className="font-label text-label-sm text-on-surface">Notes internes</label>
      <input id="drawer-notes" name="note" defaultValue={initial} maxLength={1000} placeholder="Ex : Appeler après 14h..."
        className="h-[44px] px-sm bg-surface border border-border rounded-input font-body text-body-sm" />
      <button type="submit" disabled={pending}
        className="self-start px-sm py-2 bg-surface border border-border rounded-button font-label text-label-sm disabled:opacity-60">
        {pending ? "Enregistrement…" : "Enregistrer la note"}
      </button>
    </form>
  );
}
