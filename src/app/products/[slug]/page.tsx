import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bundles, productBySlug, products, SPORT_LABELS, subcategorySlug } from "@/data/catalog";
import { aud } from "@/lib/pricing";
import { AddButton } from "@/components/AddButton";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  const priceNote = p.subscribable && p.price_aud_monthly_sub ? ` From ${aud(p.price_aud_monthly_sub * 100)}/month on subscription.` : "";
  return {
    title: `${p.name} (${p.size})`,
    description: `${p.description}${priceNote} Shipped Australia-wide.`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: `${p.name} | ${SITE_NAME}`, description: p.description, url: `/products/${p.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const inBundles = bundles.filter((b) => b.items.some((i) => i.sku === p.sku));
  const related = products.filter((x) => x.subcategory === p.subcategory && x.sku !== p.sku).slice(0, 4);
  const url = `${SITE_URL}/products/${p.slug}`;
  const lowPrice = Math.min(p.price_aud, p.price_aud_monthly_sub ?? p.price_aud);

  return (
    <section className="section">
      <div className="wrap">
        <div className="crumbs">
          <Link href="/shop">Shop</Link> / <Link href={`/shop?c=${subcategorySlug(p.subcategory)}`}>{p.subcategory}</Link> / {p.name}
        </div>
        <div className="pdp">
          <div className="card-art" data-cat={p.category === "Tools" ? "tool" : "supp"}>
            <span className="card-sub">{p.subcategory}</span>
            <span className="card-name">{p.name}</span>
            <span className="card-size">
              {p.size}
              {p.servings ? ` · ${p.servings} serves` : ""}
            </span>
          </div>
          <div>
            <span className="eyebrow">{p.subcategory}</span>
            <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)" }}>{p.name}</h1>
            <p className="muted">{p.description}</p>
            <p className="small muted">
              {p.size}
              {p.servings ? ` · ${p.servings} serves` : ""} · Good for:{" "}
              {p.sports.map((s) => SPORT_LABELS[s] ?? s).join(", ")}
            </p>
            <div className="pricebox">
              {p.subscribable && p.price_aud_monthly_sub != null ? (
                <>
                  <div>
                    <span>Monthly subscription</span>
                    <strong>{aud(p.price_aud_monthly_sub * 100)} / month</strong>
                  </div>
                  <div>
                    <span>3 months upfront</span>
                    <strong>{aud((p.price_aud_3_month_upfront ?? 0) * 100)} / 3 months</strong>
                  </div>
                  <div>
                    <span className="muted">One-off purchase</span>
                    <span className="muted">{aud(p.price_aud * 100)}</span>
                  </div>
                </>
              ) : (
                <div>
                  <span>One-off purchase. Ships with your next order.</span>
                  <strong>{aud(p.price_aud * 100)}</strong>
                </div>
              )}
            </div>
            <p className="small muted">Choose monthly, 3 months upfront or one-off in your basket.</p>
            <AddButton type="product" sku={p.sku} />
            {inBundles.length > 0 && (
              <p className="small" style={{ marginTop: "1.5rem" }}>
                Included in:{" "}
                {inBundles.map((b, i) => (
                  <span key={b.sku}>
                    {i > 0 && ", "}
                    <Link href={`/protocols/${b.slug}`} style={{ textDecoration: "underline" }}>
                      {b.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
        {related.length > 0 && (
          <div style={{ marginTop: "4rem" }}>
            <h2>More {p.subcategory.toLowerCase()}</h2>
            <div className="grid">
              {related.map((r) => (
                <ProductCard key={r.sku} p={r} />
              ))}
            </div>
          </div>
        )}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          sku: p.sku,
          description: p.description,
          image: `${SITE_URL}/img/hero.jpg`,
          brand: { "@type": "Brand", name: SITE_NAME },
          category: `${p.category} > ${p.subcategory}`,
          url,
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "AUD",
            lowPrice: lowPrice.toFixed(2),
            highPrice: p.price_aud.toFixed(2),
            offerCount: p.subscribable ? 3 : 1,
            availability: "https://schema.org/InStock",
            url,
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/shop` },
            { "@type": "ListItem", position: 2, name: p.subcategory, item: `${SITE_URL}/shop?c=${subcategorySlug(p.subcategory)}` },
            { "@type": "ListItem", position: 3, name: p.name, item: url },
          ],
        }}
      />
    </section>
  );
}
