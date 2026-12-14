import type { Metadata } from "next";
import { Builder } from "./Builder";

export const metadata: Metadata = {
  title: "Build your own supplement stack",
  description:
    "Choose 3 or more supplements and get an extra 10% off your subscription. Add mouth tape and fitness testing tools. Pay monthly or 3 months upfront.",
  alternates: { canonical: "/build" },
};

export default function BuildPage() {
  return (
    <section className="section">
      <div className="wrap">
        <span className="eyebrow">Build your stack</span>
        <h1>Build your own protocol</h1>
        <p className="muted" style={{ maxWidth: 640 }}>
          Pick 3 or more supplements and you get an extra 10% off your subscription. Add breathing and testing tools on
          top. You choose monthly or 3 months upfront at the basket.
        </p>
        <Builder />
      </div>
    </section>
  );
}
