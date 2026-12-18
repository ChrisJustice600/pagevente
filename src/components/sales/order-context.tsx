"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { computeTotal, MAX_QTY } from "@/lib/pricing";

export type SalesProduct = {
  name: string;
  basePrice: number;
  comparePrice: number | null;
  extraUnitPrice: number;
  colors: { name: string; swatch: string }[];
  capacities: { name: string; priceDelta: number }[];
  images: { src: string; alt: string }[];
  bundles: { qty: number; price: number; label: string; popular: boolean }[];
  whatsappNumber: string;
  announcement: string;
};

type OrderCtx = {
  product: SalesProduct;
  color: string; setColor: (c: string) => void;
  capacity: string; setCapacity: (c: string) => void;
  qty: number; setQty: (q: number) => void;
  /** Display price only — the server recomputes it on submit. */
  total: number;
  modalOpen: boolean; openModal: () => void; closeModal: () => void;
};

const Ctx = createContext<OrderCtx | null>(null);

export function OrderProvider({ product, children }: { product: SalesProduct; children: ReactNode }) {
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [capacity, setCapacity] = useState(product.capacities[1]?.name ?? product.capacities[0]?.name ?? "");
  const [qty, setQtyRaw] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const setQty = (q: number) => setQtyRaw(Math.max(1, Math.min(MAX_QTY, q)));
  const total = computeTotal(product, product.bundles, qty, capacity);

  return (
    <Ctx value={{
      product, color, setColor, capacity, setCapacity, qty, setQty, total,
      modalOpen, openModal: () => setModalOpen(true), closeModal: () => setModalOpen(false),
    }}>
      {children}
    </Ctx>
  );
}

export function useOrder() {
  const v = use(Ctx);
  if (!v) throw new Error("useOrder must be used inside <OrderProvider>");
  return v;
}
