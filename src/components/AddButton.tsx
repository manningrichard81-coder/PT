"use client";
import { useState } from "react";
import { useCart } from "./CartProvider";
import type { LineType } from "@/lib/pricing";

export function AddButton({ type, sku, label = "Add to basket", className = "btn" }: { type: LineType; sku: string; label?: string; className?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button
      className={className}
      aria-label={label === "+" ? "Add to basket" : undefined}
      onClick={() => {
        add(type, sku);
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
    >
      {done ? (label === "+" ? "✓" : "Added ✓") : label}
    </button>
  );
}
