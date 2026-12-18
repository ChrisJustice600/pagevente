"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyButton({ text, className, variant, size, children = "Copier" }: { text: string; className?: string; variant?: "default" | "outline"; size?: "default" | "sm"; children?: React.ReactNode }) {
  const [status, setStatus] = useState<"idle" | "done" | "failed">("idle");
  return (
    <Button type="button" variant={variant} size={size} className={className} onClick={async () => {
      try {
        await navigator.clipboard.writeText(text); // undefined on plain-http origins → caught below
        setStatus("done");
      } catch {
        setStatus("failed");
      }
      setTimeout(() => setStatus("idle"), 1500);
    }}>{status === "done" ? "Copié !" : status === "failed" ? "Copie impossible" : children}</Button>
  );
}
