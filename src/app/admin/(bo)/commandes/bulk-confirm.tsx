"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { confirmOrders } from "@/app/actions/admin-orders";

// Reads the checked row boxes (name="ids") straight from the DOM: no shared state needed.
export function BulkConfirm() {
  const [pending, start] = useTransition();
  return (
    <Button type="button" size="sm" disabled={pending}
      onClick={() => {
        const ids = [...document.querySelectorAll<HTMLInputElement>("input[name=ids]:checked")].map((i) => Number(i.value));
        if (ids.length) start(async () => { await confirmOrders(ids); });
      }}>
      Confirmer la sélection
    </Button>
  );
}
