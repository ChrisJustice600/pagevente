"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveInternalNote } from "@/app/actions/admin-orders";

export function WhatsAppMessage({ phone, initial }: { phone: string; initial: string }) {
  const [text, setText] = useState(initial);
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="drawer-wa-msg" className="font-label text-label-sm text-on-surface">Message de confirmation WhatsApp</Label>
      <Textarea id="drawer-wa-msg" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      <Button asChild variant="whatsapp" className="w-full">
        <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Envoyer sur WhatsApp</a>
      </Button>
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
      <Label htmlFor="drawer-notes" className="font-label text-label-sm text-on-surface">Notes internes</Label>
      <Input id="drawer-notes" name="note" defaultValue={initial} maxLength={1000} placeholder="Ex : Appeler après 14h..." />
      <Button type="submit" variant="outline" size="sm" disabled={pending} className="self-start">
        {pending ? "Enregistrement…" : "Enregistrer la note"}
      </Button>
    </form>
  );
}
