"use client";

import { useTransition } from "react";
import { confirmOrders } from "@/app/actions/admin-orders";

// Reads the checked row boxes (name="ids") straight from the DOM: no shared state needed.
export function BulkConfirm() {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending}
      className="px-sm py-2 bg-primary text-on-primary rounded-button font-label text-label-sm disabled:opacity-60"
      onClick={() => {
        const ids = [...document.querySelectorAll<HTMLInputElement>("input[name=ids]:checked")].map((i) => Number(i.value));
        if (ids.length) start(async () => { await confirmOrders(ids); });
      }}>
      Confirmer la sélection
    </button>
  );
}
