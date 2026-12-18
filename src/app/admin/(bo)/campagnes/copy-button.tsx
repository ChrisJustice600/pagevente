"use client";

import { useState } from "react";

export function CopyButton({ text, className, children = "Copier" }: { text: string; className: string; children?: React.ReactNode }) {
  const [status, setStatus] = useState<"idle" | "done" | "failed">("idle");
  return (
    <button type="button" className={className} onClick={async () => {
      try {
        await navigator.clipboard.writeText(text); // undefined on plain-http origins → caught below
        setStatus("done");
      } catch {
        setStatus("failed");
      }
      setTimeout(() => setStatus("idle"), 1500);
    }}>{status === "done" ? "Copié !" : status === "failed" ? "Copie impossible" : children}</button>
  );
}
