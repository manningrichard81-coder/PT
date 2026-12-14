import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bundleBySlug, bundles, productBySku } from "@/data/catalog";
import { aud } from "@/lib/pricing";
import { AddButton } from "@/components/AddButton";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return bundles.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = bundleBySlug((await params).slug);
  if (!b) return {};
  return {
    title: `${b.name}: supplement stack for ${b.sport.toLowerCase()}`,
    description: `${b.description} ${aud(b.price_aud_monthly_sub * 100)}/month or ${aud(b.price_aud_3_month_upfront * 100)} for 3 months.`,
    alternates: { canonical: `/protocols/${b.slug}` },
  };
}

export default async function ProtocolPage({ params }: { params: Promise<{ slug: string }> }) {
  const b = bundleBySlug((await params).slug);
  if (!b) notFound();
  const items = b.items.map((i) => ({ ...i, p: productBySku(i.sku) })).filter((i) => i.p);
  const addOns = b.suggested_add_ons.map(productBySku).filter((p) => !!p);
  const url = `${SITE_URL}/protocols/${b.slug}`;
  return (
    <section className="section">
      <div className="wrap">
        <div className="crumbs">
          <Link href="/protocols">Protocols</Link> / {b.name}
        </div>
        <div className="two-col">
          <div>
            <span className="eyebrow">{b.sport}</span>
            <h1>{b.name}</h1>
            <p className="muted" style={{ fontSize: "1.1rem" }}>{b.description}</p>
            <h2 style={{ marginTop: "2rem", fontSize: "1.3rem" }}>What's in the box</h2>
            <div className="grid">
              {items.map((i) => (
                <ProductCard key={i.sku} p={i.p!} />
              ))}
            </div>
            {addOns.length > 0 && (
              <>
                <h2 style={{ marginTop: "2.5rem", fontSize: "1.3rem" }}>Suggested add-ons</h2>
                <div className="grid">
                  {addOns.map((p) => (
                    <ProductCard key={p.sku} p={p} />
                  ))}
                </div>
              </>
            )}
          </div>
          <aside className="summary">
            <h3>{b.name}</h3>
            <div className="row">
              <span>Bought separately</span>
              <span className="muted" style={{ textDecoration: "line-through" }}>{aud(b.value_aud * 100)}/mo</span>
            </div>
            <div className="row">
              <span>Monthly subscription</span>
              <strong>{aud(b.price_aud_monthly_sub * 100)}/mo</strong>
            </div>
            <div className="row">
              <span>3 months upfront</span>
              <strong>{aud(b.price_aud_3_month_upfront * 100)}</strong>
            </div>
            <p className="small muted">Pick your billing in the basket. Change or cancel any time from your account.</p>
            <AddButton type="bundle" sku={b.sku} label="Add protocol to basket" className="btn btn-block" />
          </aside>
        </div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: b.name,
          sku: b.sku,
          description: b.description,
          image: `${SITE_URL}/img/hero.jpg`,
          brand: { "@type": "Brand", name: SITE_NAME },
          url,
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "AUD",
            lowPrice: b.price_aud_monthly_sub.toFixed(2),
            highPrice: b.value_aud.toFixed(2),
            offerCount: 2,
            availability: "https://schema.org/InStock",
            url,
          },
        }}
      />
    </section>
  );
}
