import Link from "next/link";
import { bundles, products } from "@/data/catalog";
import { ProtocolCard } from "@/components/ProtocolCard";
import { ProductCard } from "@/components/ProductCard";
import { GoalTiles } from "@/components/GoalTiles";
import { Faq } from "@/components/Faq";

const featured = ["IP-CRE-500", "IP-EAA-300", "IP-ELE-30", "IP-MTP-30", "IP-TEST-KIT", "IP-GRIP-1", "IP-WPI-1KG", "IP-HRM-1"];

export default function Home() {
  return (
    <>
      <section className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/hero.jpg" alt="Athlete doing a pull-up on a beach at sunset" width={1600} height={893} />
        <div className="wrap">
          <span className="eyebrow">Supplement protocols for men who train</span>
          <h1>
            Train hard.
            <br />
            Run the protocol.
          </h1>
          <p>
            Creatine, amino acids and sport-specific stacks delivered every month or every three. Add mouth tape,
            breathing and fitness testing tools to any order. Change or cancel any time.
          </p>
          <div className="hero-cta">
            <Link href="/wizard" className="btn">
              Take the 60-second quiz
            </Link>
            <Link href="/protocols" className="btn btn-ghost">
              Browse protocols
            </Link>
            <Link href="/build" className="btn btn-ghost">
              Build your own stack
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap usp">
          <div>
            <strong>Save up to 25%</strong>
            <span className="muted small">Subscribe monthly or pay 3 months upfront for the best price.</span>
          </div>
          <div>
            <strong>Built for your sport</strong>
            <span className="muted small">Strength, size, endurance, hybrid and fight protocols.</span>
          </div>
          <div>
            <strong>Free shipping over $99</strong>
            <span className="muted small">Shipped Australia-wide. Quarterly plans ship in one box.</span>
          </div>
          <div>
            <strong>You're in control</strong>
            <span className="muted small">Switch billing frequency, skip or cancel from your account.</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="display">Shop by goal</h2>
          <GoalTiles />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="row-head">
            <h2 className="display">Protocol bundles</h2>
            <Link href="/protocols" className="view-all">View all</Link>
          </div>
          <p className="muted">Complete stacks for your sport. 15% off monthly, 25% off when you pay 3 months upfront.</p>
          <div className="rail">
            {bundles.map((b) => (
              <ProtocolCard key={b.sku} b={b} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <span className="eyebrow">Best sellers</span>
          <h2>Creatine, aminos and the tools that go with them</h2>
          <div className="grid" style={{ marginTop: "1.5rem" }}>
            {featured
              .map((s) => products.find((p) => p.sku === s))
              .filter((p) => !!p)
              .map((p) => (
                <ProductCard key={p.sku} p={p} />
              ))}
          </div>
          <p style={{ marginTop: "1.5rem" }}>
            <Link href="/shop" className="btn btn-ghost">
              Shop all {products.length} products
            </Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap two-col" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div>
            <span className="eyebrow">Breathe through your nose</span>
            <h2>Mouth tape and breathing tools</h2>
            <p className="muted">
              Iron Breath mouth tape encourages nasal breathing while you sleep. Add it to any subscription and a fresh
              month of strips ships with every box. Pair it with nasal strips, a breath trainer or a sleep mask.
            </p>
            <Link href="/shop?c=breathing-and-sleep" className="btn">
              Shop breathing & sleep
            </Link>
          </div>
          <div>
            <span className="eyebrow">Measure what matters</span>
            <h2>Fitness testing at home</h2>
            <p className="muted">
              Grip dynamometers, heart rate straps, skinfold calipers, smart scales and our Baseline Test Kit. Test,
              train, retest every four weeks.
            </p>
            <Link href="/shop?c=fitness-testing" className="btn btn-ghost">
              Shop fitness testing
            </Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <Faq />
        </div>
      </section>
    </>
  );
}
