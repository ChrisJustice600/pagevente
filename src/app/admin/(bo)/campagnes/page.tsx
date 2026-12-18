import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { deleteCampaign } from "@/app/actions/admin-campaigns";
import { listCampaigns } from "@/lib/admin/campaigns";
import { SLUG_RE, sourceLabel } from "@/lib/campaign-sources";
import { getProduct } from "@/lib/catalog";
import { formatFCFA } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CampaignForm } from "./campaign-form";
import { CopyButton } from "./copy-button";

export const metadata: Metadata = { title: "Liens & Campagnes" };

const card = "p-md gap-sm shadow-[0_8px_24px_rgba(20,17,15,0.08)]";
const copyBtn = "border-primary text-primary";
const TEMPLATES = [
  { title: "Message WhatsApp Statut", text: "Jus frais en 30 sec sans courant ! Stock limité. Tu paies seulement à la livraison." },
  { title: "Texte pub Facebook", text: "Livraison 24h à Abidjan, Dakar et Douala. Vérifiez le colis avant de payer ! Commandez ici." },
  { title: "Accroche courte", text: "Offre du jour seulement • Paiement à la réception + Garantie 7 jours." },
];

async function origin() {
  if (process.env.BETTER_AUTH_URL) return new URL(process.env.BETTER_AUTH_URL).origin;
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? "http"}://${host}`;
}

const Skeleton = ({ h }: { h: string }) => <div className={`${h} bg-surface-alt rounded-card animate-pulse`} />;

export default function CampaignsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  return (
    <>
      <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">Liens &amp; Campagnes</h1>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <Card className={`xl:col-span-5 ${card}`}>
          <h2 className="font-headline text-headline-sm text-on-surface border-b border-border pb-xs">Créer un lien de campagne</h2>
          <CampaignForm />
        </Card>
        <section className="xl:col-span-7 flex flex-col gap-md">
          <Suspense fallback={<Skeleton h="h-56" />}><Output searchParams={searchParams} /></Suspense>
          <Card className={card}>
            <h2 className="font-headline text-headline-sm text-on-surface">Textes prêts à copier</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-sm">
              {TEMPLATES.map((t) => (
                <div key={t.title} className="p-sm bg-background border border-border rounded-input flex flex-col justify-between gap-xs">
                  <div>
                    <span className="font-label text-label-sm text-primary block mb-1">{t.title}</span>
                    <p className="font-body text-body-sm text-muted-foreground">« {t.text} »</p>
                  </div>
                  <CopyButton text={t.text} variant="outline" size="sm" className={copyBtn} />
                </div>
              ))}
            </div>
          </Card>
        </section>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <Card className={`xl:col-span-7 ${card}`}>
          <h2 className="font-headline text-headline-sm text-on-surface">Liens actifs</h2>
          <Suspense fallback={<Skeleton h="h-32" />}><LinksTable /></Suspense>
        </Card>
        <Card className={`xl:col-span-5 ${card}`}>
          <h2 className="font-headline text-headline-sm text-on-surface border-b border-border pb-xs">Tracking &amp; Pixels</h2>
          <p className="font-body text-body-sm text-muted-foreground">
            Les clics sont comptés à chaque ouverture d&apos;un lien court, puis les paramètres UTM sont transmis à la page de vente
            et rattachés aux commandes. L&apos;intégration des pixels (Meta, TikTok) n&apos;est pas encore disponible.
          </p>
        </Card>
      </div>
    </>
  );
}

async function Output({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { new: slug } = await searchParams;
  const valid = slug && slug.length <= 120 && SLUG_RE.test(slug) ? slug : null;
  const [product, base] = await Promise.all([getProduct(), origin()]);
  const link = valid ? `${base}/l/${valid}` : null;
  // The SVG comes from the qrcode library for a URL we built ourselves; rendered as an <img>, never inlined.
  const qr = link ? `data:image/svg+xml;utf8,${encodeURIComponent(await QRCode.toString(link, { type: "svg", margin: 1 }))}` : null;
  const image = product?.images[0];
  return (
    <Card className={`${card} md:grid md:grid-cols-12 md:items-center`}>
      <div className="md:col-span-7 flex flex-col gap-sm">
        <span className="font-label text-label-sm text-muted-foreground">Lien prêt à partager</span>
        {link && qr ? (
          <>
            <div className="flex items-center gap-xs">
              <Input readOnly value={link} aria-label="Lien court" className="flex-1 h-[48px] font-label text-label-sm text-on-surface" />
              <CopyButton text={link} className="h-[48px] text-label-sm" />
            </div>
            <div className="flex items-center gap-sm pt-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="QR Code du lien" className="w-20 h-20 p-2 bg-surface border border-border rounded-input shrink-0" />
              <Button asChild variant="whatsapp" className="flex-1 min-h-[48px] text-label-sm gap-xs">
                <a href={`https://wa.me/?text=${encodeURIComponent(link)}`} target="_blank" rel="noopener noreferrer">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">share</span>
                  <span>Partager sur WhatsApp</span>
                </a>
              </Button>
            </div>
          </>
        ) : <p className="font-body text-body-sm text-muted-foreground">Créez une campagne pour obtenir le lien court et son QR code.</p>}
      </div>
      <div className="md:col-span-5 bg-on-background rounded-card p-sm text-surface flex flex-col gap-xs">
        <span className="font-label text-label-sm text-surface/70 text-center">Aperçu Statut WhatsApp</span>
        <div className="bg-surface text-on-surface rounded-input overflow-hidden border border-border">
          {image && (/* eslint-disable-next-line @next/next/no-img-element */
            <img src={image.src} alt={image.alt} className="w-full h-24 object-cover" />)}
          <div className="p-xs">
            <span className="font-label text-label-sm text-on-surface block truncate">{product?.name ?? "Produit"}</span>
            {product && <span className="font-price text-label-sm font-extrabold text-primary tabular-nums">{formatFCFA(product.basePrice)} • Paiement livraison</span>}
          </div>
        </div>
      </div>
    </Card>
  );
}

async function LinksTable() {
  const [rows, base] = await Promise.all([listCampaigns(), origin()]);
  if (!rows.length) return <p className="font-body text-body-sm text-muted-foreground">Aucun lien pour le moment.</p>;
  return (
    <Table className="text-left border-collapse">
      <TableHeader>
        <TableRow className="bg-surface-alt font-label text-label-sm text-muted-foreground hover:bg-surface-alt">
          <TableHead className="p-xs h-auto">Lien &amp; Source</TableHead><TableHead className="p-xs h-auto">Clics</TableHead><TableHead className="p-xs h-auto">Commandes</TableHead>
          <TableHead className="p-xs h-auto">CA</TableHead><TableHead className="p-xs h-auto"><span className="sr-only">Actions</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="font-body text-body-sm">
        {rows.map((c) => (
          <TableRow key={c.id}>
            <TableCell className="p-xs whitespace-normal">
              <span className="font-label text-on-surface block">{c.name}</span>
              <span className="text-muted-foreground block break-all">{base}/l/{c.slug}</span>
              <span className="text-muted-foreground">{sourceLabel(c.source)} / {c.medium}</span>
            </TableCell>
            <TableCell className="p-xs tabular-nums">{c.clicks}</TableCell>
            <TableCell className="p-xs tabular-nums">{c.orderCount}</TableCell>
            <TableCell className="p-xs font-price font-bold tabular-nums">{formatFCFA(c.revenue)}</TableCell>
            <TableCell className="p-xs">
              <form action={deleteCampaign.bind(null, c.id)}>
                <Button type="submit" variant="ghost" size="xs" aria-label={`Supprimer ${c.name}`} className="text-error hover:text-error">Supprimer</Button>
              </form>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
