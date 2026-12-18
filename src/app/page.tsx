import { notFound } from "next/navigation";
import { getProduct } from "@/lib/catalog";
import { AnnouncementBar } from "@/components/sales/announcement-bar";
import { Benefits } from "@/components/sales/benefits";
import { BundleOffers } from "@/components/sales/bundle-offers";
import { DeliveryAndFaq } from "@/components/sales/delivery-faq";
import { DemoAndComparison } from "@/components/sales/demo-and-comparison";
import { FinalCta } from "@/components/sales/final-cta";
import { Hero } from "@/components/sales/hero";
import { OrderModal } from "@/components/sales/order-modal";
import { OrderProvider, type SalesProduct } from "@/components/sales/order-context";
import { ProblemSolution } from "@/components/sales/problem-solution";
import { Reviews } from "@/components/sales/reviews";
import { SiteFooter } from "@/components/sales/site-footer";
import { SiteHeader } from "@/components/sales/site-header";
import { StickyBar } from "@/components/sales/sticky-bar";
import { UrgencyStrip } from "@/components/sales/urgency-strip";

export default async function Home() {
  const p = await getProduct();
  if (!p) notFound();

  const product: SalesProduct = {
    name: p.name,
    basePrice: p.basePrice,
    comparePrice: p.comparePrice,
    extraUnitPrice: p.extraUnitPrice,
    colors: p.colors,
    capacities: p.capacities,
    images: p.images,
    bundles: p.bundles.map(({ qty, price, label, popular }) => ({ qty, price, label, popular })),
    whatsappNumber: p.whatsappNumber,
    announcement: p.announcement,
  };

  return (
    <OrderProvider product={product}>
      <div className="pb-[88px] md:pb-0">
        <AnnouncementBar text={product.announcement} />
        <SiteHeader whatsapp={product.whatsappNumber} />
        <main id="top">
          <Hero />
          <UrgencyStrip />
          <ProblemSolution />
          <Benefits />
          <DemoAndComparison />
          <Reviews />
          <BundleOffers />
          <DeliveryAndFaq />
          <FinalCta />
        </main>
        <SiteFooter whatsapp={product.whatsappNumber} />
      </div>
      <StickyBar />
      <OrderModal />
    </OrderProvider>
  );
}
