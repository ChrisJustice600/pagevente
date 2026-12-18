import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/admin/orders";
import { STATUS_LABELS } from "@/lib/admin/orders";

// Neutralise spreadsheet formulas (CSV injection) and quote every cell.
const cell = (v: string | number | null) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  await requireAdmin();
  const p = new URL(req.url).searchParams;
  const f = { status: p.get("statut") ?? undefined, q: p.get("q") ?? undefined, source: p.get("source") ?? undefined, city: p.get("ville") ?? undefined };
  const lines = [["Numéro", "Date", "Client", "Téléphone", "Ville", "Produit", "Montant (FCFA)", "Source", "Statut"].map(cell).join(",")];
  // shortcut: capped at 20 pages (1000 rows); raise or stream if exports grow.
  for (let page = 1; page <= 20; page++) {
    const rows = await listOrders({ ...f, page });
    for (const r of rows) {
      lines.push([
        r.number, r.createdAt.toISOString(), r.customerName, r.phone, r.city,
        `${r.qty} × ${r.color} ${r.capacity}`, r.total, r.source, STATUS_LABELS[r.status],
      ].map(cell).join(","));
    }
    if (rows.length < 50) break;
  }
  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="commandes.csv"' },
  });
}
