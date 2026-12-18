"use client";

import { useState } from "react";

export function CopyButton({ text, className, children = "Copier" }: { text: string; className: string; children?: React.ReactNode }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={className} onClick={() => {
      navigator.clipboard?.writeText(text).catch(() => {});
      setDone(true);
      setTimeout(() => setDone(false), 1200);
    }}>{done ? "Copié !" : children}</button>
  );
}
