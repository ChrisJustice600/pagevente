"use client";

import { useState, useTransition } from "react";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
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
      <NativeSelect aria-label={label} defaultValue={value} disabled={pending} className={`pr-7 ${className}`}
        onChange={(e) => { const v = e.target.value; run(() => setOrderStatus(orderId, v)); }}>
        {options.map((o) => <NativeSelectOption key={o.value} value={o.value}>{o.label}</NativeSelectOption>)}
      </NativeSelect>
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
      <NativeSelect aria-label={label} defaultValue={value ?? ""} disabled={pending} size="sm"
        className="h-8 py-0 pl-2 font-label text-label-sm"
        onChange={(e) => { const v = e.target.value; run(() => assignCourier(orderId, v ? Number(v) : null)); }}>
        <NativeSelectOption value="">Non assigné</NativeSelectOption>
        {couriers.map((c) => <NativeSelectOption key={c.id} value={c.id}>{c.name} ({c.zone})</NativeSelectOption>)}
      </NativeSelect>
      {failed && <Failed />}
    </>
  );
}
