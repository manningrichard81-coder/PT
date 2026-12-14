import type { Metadata } from "next";
import Link from "next/link";
import { ClearCart } from "./ClearCart";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default function Success() {
  return (
    <section className="section">
      <div className="wrap prose">
        <ClearCart />
        <span className="eyebrow">Order confirmed</span>
        <h1>You're on the protocol.</h1>
        <p className="muted">
          Thanks for your order. A receipt is on its way to your inbox and we'll email tracking as soon as your box ships.
        </p>
        <p>
          <Link href="/account" className="btn">View your subscription</Link>{" "}
          <Link href="/shop?c=tools" className="btn btn-ghost">Add testing tools</Link>
        </p>
      </div>
    </section>
  );
}
