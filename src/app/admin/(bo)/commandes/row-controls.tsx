"use client";

import { useState, useTransition } from "react";
import { assignCourier, setOrderStatus } from "@/app/actions/admin-orders";

// A failed action shows an inline "Échec" instead of bubbling to the error boundary.
function useAction() {
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  const run = (fn: () => Promise<void>) => start(async () => {
    setFailed(false);
    try { await fn(); } catch { setFailed(true); }
  });
  return { pending, failed, run };
}

const Failed = () => <span role="alert" className="block font-label text-label-sm text-error">Échec, réessayez</span>;

export function StatusSelect({ orderId, value, options, className, label }: {
  orderId: number; value: string; options: { value: string; label: string }[]; className: string; label: string;
}) {
  const { pending, failed, run } = useAction();
  return (
    <>
      <select aria-label={label} defaultValue={value} disabled={pending} className={className}
        onChange={(e) => { const v = e.target.value; run(() => setOrderStatus(orderId, v)); }}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {failed && <Failed />}
    </>
  );
}

export function CourierSelect({ orderId, value, couriers, label }: {
  orderId: number; value: number | null; couriers: { id: number; name: string; zone: string }[]; label: string;
}) {
  const { pending, failed, run } = useAction();
  return (
    <>
      <select aria-label={label} defaultValue={value ?? ""} disabled={pending}
        className="h-8 px-2 rounded-input bg-background border border-border font-label text-label-sm"
        onChange={(e) => { const v = e.target.value; run(() => assignCourier(orderId, v ? Number(v) : null)); }}>
        <option value="">Non assigné</option>
        {couriers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.zone})</option>)}
      </select>
      {failed && <Failed />}
    </>
  );
}
