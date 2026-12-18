import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getUserOrders } from "@/lib/orders";
import { STATUS_LABELS } from "@/lib/admin/orders";
import { formatFCFA } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CustomerSignOut } from "./sign-out";

export const metadata: Metadata = { title: "Mon compte — FreshBlend", robots: { index: false } };

const fmtDate = (d: Date) =>
  d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Abidjan" });

async function Account() {
  const me = await requireUser();
  const orders = await getUserOrders(me.id);
  return (
    <>
      <div className="flex items-start justify-between gap-sm">
        <div className="min-w-0">
          <h1 className="font-headline text-headline-md text-on-surface">Mon compte</h1>
          <p className="font-body text-body-sm text-muted-foreground truncate" data-testid="account-email">{me.email}</p>
        </div>
        <CustomerSignOut />
      </div>
      {me.role === "admin" && (
        <Button asChild variant="link" className="self-start h-auto p-0 text-label-sm underline"><Link href="/admin">Aller au backoffice</Link></Button>
      )}
      <section aria-labelledby="my-orders" className="flex flex-col gap-sm">
        <h2 id="my-orders" className="font-headline text-headline-sm text-on-surface">Mes commandes</h2>
        {orders.length === 0 ? (
          <p className="font-body text-body-sm text-muted-foreground">
            Aucune commande pour l&apos;instant. Les commandes passées en étant connecté apparaissent ici.{" "}
            <Link href="/" className="text-primary underline">Voir le produit</Link>
          </p>
        ) : (
          <ul className="flex flex-col gap-xs">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/commande/${o.publicId}`}
                  className="flex items-center justify-between gap-sm bg-surface border border-border rounded-input p-sm hover:bg-surface-alt">
                  <span className="flex flex-col min-w-0">
                    <span className="font-label text-label-lg text-on-surface">#{o.number}</span>
                    <span className="font-body text-body-sm text-muted-foreground truncate">{o.qty} × {o.productName} · {o.color} · {fmtDate(o.createdAt)}</span>
                  </span>
                  <span className="flex flex-col items-end shrink-0">
                    <span className="font-label text-label-lg text-on-surface tabular-nums">{formatFCFA(o.total)}</span>
                    <span className="font-label text-label-sm text-primary">{STATUS_LABELS[o.status]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function ComptePage() {
  return (
    <main className="min-h-screen bg-surface-alt p-md flex justify-center">
      <div className="w-full max-w-lg flex flex-col gap-md">
        <Link href="/" className="font-headline text-headline-sm text-primary">FreshBlend</Link>
        <Card className="px-md">
          <Suspense fallback={<p className="font-body text-body-sm text-muted-foreground">Chargement…</p>}>
            <Account />
          </Suspense>
        </Card>
      </div>
    </main>
  );
}
