"use client";

import { useEffect, useState } from "react";

const START = 2 * 3600 + 14 * 60 + 37;
const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown() {
  // Same initial value on server and client; ticking starts after hydration.
  const [left, setLeft] = useState(START);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <strong className="tabular-nums">
      {pad(Math.floor(left / 3600))}:{pad(Math.floor((left % 3600) / 60))}:{pad(left % 60)}
    </strong>
  );
}
