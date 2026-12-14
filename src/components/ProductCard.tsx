import Link from "next/link";
import type { Product } from "@/data/catalog";
import { aud } from "@/lib/pricing";
import { AddButton } from "./AddButton";

export function ProductCard({ p }: { p: Product }) {
  return (
    <article className="card">
      <Link href={`/products/${p.slug}`} className="card-art" data-cat={p.category === "Tools" ? "tool" : "supp"}>
        <span className="card-sub">{p.subcategory}</span>
        <span className="card-name">{p.name}</span>
        <span className="card-size">{p.size}</span>
      </Link>
      <div className="card-body">
        <h3>
          <Link href={`/products/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="muted small">{p.description}</p>
        <div className="price-row">
          {p.subscribable && p.price_aud_monthly_sub != null ? (
            <span>
              <strong>{aud(p.price_aud_monthly_sub * 100)}</strong>
              <span className="muted small">/mo subscribed</span>
            </span>
          ) : (
            <strong>{aud(p.price_aud * 100)}</strong>
          )}
          <AddButton type="product" sku={p.sku} label="Add" className="btn btn-sm" />
        </div>
      </div>
    </article>
  );
}
