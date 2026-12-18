import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the Stitch type scale: otherwise `text-label-sm` (a size) and
// `text-on-surface` (a color) look like the same group and one of them gets dropped.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: [
        "headline-lg", "headline-lg-mobile", "headline-md", "headline-md-mobile", "headline-sm",
        "body-lg", "body-md", "body-sm", "label-lg", "label-sm", "price-lg", "price-md",
      ] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
