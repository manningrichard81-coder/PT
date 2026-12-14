import type { Metadata } from "next";
import Link from "next/link";
import { products, subcategories, subcategorySlug } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = {
  title: "Shop supplements, creatine, aminos & fitness testing tools",
  description:
    "Shop creatine, EAAs, BCAAs, whey isolate, pre-workout, electrolytes, mouth tape and fitness testing tools. Subscribe monthly or pay 3 months upfront and save.",
  alternates: { canonical: "/shop" },
};

export default async function Shop({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const list = products.filter((p) => {
    if (!c) return true;
    if (c === "supplements") return p.category === "Supplements";
    if (c === "tools") return p.category === "Tools";
    return subcategorySlug(p.subcategory) === c;
  });
  const title =
    c === "supplements" ? "Supplements" : c === "tools" ? "Tools & add-ons" : subcategories.find((s) => subcategorySlug(s) === c) ?? "All products";
  return (
    <section className="section">
      <div className="wrap">
        <span className="eyebrow">Shop</span>
        <h1>{title}</h1>
        <div className="chips">
          <Link className="chip" aria-current={!c} href="/shop">All</Link>
          <Link className="chip" aria-current={c === "supplements"} href="/shop?c=supplements">Supplements</Link>
          <Link className="chip" aria-current={c === "tools"} href="/shop?c=tools">Tools</Link>
          {subcategories.map((s) => (
            <Link key={s} className="chip" aria-current={c === subcategorySlug(s)} href={`/shop?c=${subcategorySlug(s)}`}>
              {s}
            </Link>
          ))}
        </div>
        <div className="grid">
          {list.map((p) => (
            <ProductCard key={p.sku} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
