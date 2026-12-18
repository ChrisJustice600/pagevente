"use client";

import Image from "next/image";
import { useState } from "react";
import { useOrder } from "./order-context";

export function ProductGallery() {
  const { product } = useOrder();
  const [idx, setIdx] = useState(0);
  const current = product.images[idx];
  if (!current) return null;

  return (
    <div className="flex flex-col gap-xs md:gap-sm">
      <div className="relative overflow-hidden rounded-image bg-surface border border-border shadow-[0_8px_24px_rgba(20,17,15,0.08)]">
        <Image
          src={current.src}
          alt={current.alt}
          width={1024}
          height={1024}
          sizes="(min-width: 1280px) 576px, (min-width: 1024px) 45vw, 100vw"
          preload={idx === 0}
          fetchPriority="high"
          className="w-full aspect-square object-cover"
        />
        <span role="status" className="absolute top-3 left-3 lg:top-4 lg:left-4 inline-flex items-center gap-1 px-sm py-1 lg:py-1.5 bg-gold-tint text-on-gold-tint rounded-full font-label text-label-sm shadow-sm">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">workspace_premium</span>
          <span>Best-seller</span>
        </span>
      </div>
      <div className="flex items-center gap-xs lg:grid lg:grid-cols-3 lg:gap-sm overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {product.images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            aria-label={img.alt}
            aria-pressed={i === idx}
            onClick={() => setIdx(i)}
            className={`shrink-0 w-16 h-16 lg:w-auto lg:h-auto lg:aspect-square rounded-input overflow-hidden ${
              i === idx ? "border-2 border-primary" : "border border-border opacity-80"
            }`}
          >
            <Image src={img.src} alt="" width={160} height={160} sizes="(min-width: 1024px) 190px, 64px" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
