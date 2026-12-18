import { Countdown } from "./countdown";

export function UrgencyStrip() {
  return (
    <section className="max-w-[1200px] mx-auto px-sm md:px-md pb-xl">
      <div className="bg-gold-tint border border-gold/40 rounded-card p-sm md:p-md flex flex-col md:flex-row md:items-center justify-between gap-xs md:gap-sm">
        <span className="font-label text-label-sm md:text-label-lg text-on-gold-tint flex items-center gap-1 md:gap-xs">
          <span className="material-symbols-outlined text-[18px] md:text-[24px]" aria-hidden="true">schedule</span>
          <span>L&apos;offre se termine dans <Countdown /></span>
        </span>
        <div className="md:flex-1 md:max-w-md flex flex-col gap-1">
          <div className="flex justify-between font-label text-label-sm text-on-gold-tint font-bold tabular-nums">
            <span className="hidden md:inline">Stock promotionnel</span>
            <span>Plus que 7 articles en stock</span>
          </div>
          <div className="w-full h-2 md:h-2.5 bg-surface rounded-full overflow-hidden">
            <div className="h-full bg-cta rounded-full w-[78%]" />
          </div>
        </div>
      </div>
    </section>
  );
}
