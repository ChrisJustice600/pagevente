export const MAX_QTY = 10;

type PricingProduct = {
  basePrice: number;
  extraUnitPrice: number;
  capacities: { name: string; priceDelta: number }[];
};
type PricingBundle = { qty: number; price: number };

/** Total in FCFA. Bundle price when one matches qty, else qty × extraUnitPrice; capacity delta is per unit. */
export function computeTotal(p: PricingProduct, bundles: PricingBundle[], qty: number, capacity: string): number {
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) throw new Error("invalid qty");
  const cap = p.capacities.find((c) => c.name === capacity);
  if (!cap) throw new Error("invalid capacity");
  const bundle = bundles.find((b) => b.qty === qty);
  const base = bundle ? bundle.price : qty === 1 ? p.basePrice : qty * p.extraUnitPrice;
  return base + cap.priceDelta * qty;
}

export function formatFCFA(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
}
