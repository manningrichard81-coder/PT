import type { Metadata } from "next";
import { Cart } from "./Cart";

export const metadata: Metadata = { title: "Your basket", robots: { index: false } };

export default function CartPage() {
  return (
    <section className="section">
      <div className="wrap">
        <h1>Your basket</h1>
        <Cart />
      </div>
    </section>
  );
}
