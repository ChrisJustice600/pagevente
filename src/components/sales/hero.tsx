import { BuyBox } from "./buy-box";
import { ProductGallery } from "./product-gallery";

export function Hero() {
  return (
    <section className="max-w-[1200px] mx-auto px-sm md:px-md pt-md pb-xl lg:py-xl grid grid-cols-1 lg:grid-cols-12 gap-md lg:gap-xl items-start">
      <div className="lg:col-span-6"><ProductGallery /></div>
      <div className="lg:col-span-6"><BuyBox /></div>
    </section>
  );
}
