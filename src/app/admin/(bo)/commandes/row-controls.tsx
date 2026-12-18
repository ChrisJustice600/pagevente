"use client";

import { useTransition } from "react";
import { assignCourier, setOrderStatus } from "@/app/actions/admin-orders";

export function StatusSelect({ orderId, value, options, className }: {
  orderId: number; value: string; options: { value: string; label: string }[]; className: string;
}) {
  const [pending, start] = useTransition();
  return (
    <select aria-label="Statut" defaultValue={value} disabled={pending} className={className}
      onChange={(e) => { const v = e.target.value; start(async () => { await setOrderStatus(orderId, v); }); }}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function CourierSelect({ orderId, value, couriers }: {
  orderId: number; value: number | null; couriers: { id: number; name: string; zone: string }[];
}) {
  const [pending, start] = useTransition();
  return (
    <select aria-label="Livreur" defaultValue={value ?? ""} disabled={pending}
      className="h-8 px-2 rounded-input bg-background border border-border font-label text-label-sm"
      onChange={(e) => { const v = e.target.value; start(async () => { await assignCourier(orderId, v ? Number(v) : null); }); }}>
      <option value="">Non assigné</option>
      {couriers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.zone})</option>)}
    </select>
  );
}
