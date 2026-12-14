import type { Metadata } from "next";
import Link from "next/link";
import { bundles } from "@/data/catalog";
import { ProtocolCard } from "@/components/ProtocolCard";

export const metadata: Metadata = {
  title: "Sport supplement protocols: bodybuilding, powerlifting, endurance, hybrid, fight",
  description:
    "Complete supplement stacks for bodybuilding, powerlifting, running and triathlon, HYROX and CrossFit, MMA and BJJ. Subscribe monthly or pay 3 months upfront and save up to 25%.",
  alternates: { canonical: "/protocols" },
};

export default function Protocols() {
  return (
    <section className="section">
      <div className="wrap">
        <span className="eyebrow">Sport protocols</span>
        <h1>A protocol for every way you train</h1>
        <p className="muted" style={{ maxWidth: 640 }}>
          Each protocol is a ready-made stack for your sport. Subscribe monthly for 15% off buying the items separately,
          or pay 3 months upfront for 25% off. Want something different? <Link href="/build" style={{ textDecoration: "underline" }}>Build your own stack</Link>.
        </p>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", marginTop: "2rem" }}>
          {bundles.map((b) => (
            <ProtocolCard key={b.sku} b={b} />
          ))}
        </div>
      </div>
    </section>
  );
}
