"use client";
import Link from "next/link";
import { useCart } from "./CartProvider";

export function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="cart-link" aria-label={`Basket, ${count} items`}>
      Basket{count > 0 && <span className="badge">{count}</span>}
    </Link>
  );
}
