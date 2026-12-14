"use client";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import type { CartLine, Plan } from "@/lib/pricing";

export function ReorderButton({ lines, plan }: { lines: CartLine[]; plan: Plan }) {
  const { add, setPlan } = useCart();
  const router = useRouter();
  return (
    <button
      className="btn btn-sm"
      disabled={!lines.length}
      onClick={() => {
        lines.forEach((l) => add(l.type, l.sku, l.qty));
        setPlan(plan);
        router.push("/cart");
      }}
    >
      Reorder
    </button>
  );
}
