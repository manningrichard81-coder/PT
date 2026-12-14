import Link from "next/link";
import { productBySku, type Bundle } from "@/data/catalog";
import { aud } from "@/lib/pricing";
import { AddButton } from "./AddButton";

export function ProtocolCard({ b }: { b: Bundle }) {
  return (
    <article className="protocol">
      <span className="sport">{b.sport}</span>
      <h3 style={{ fontSize: "1.35rem" }}>
        <Link href={`/protocols/${b.slug}`}>{b.name}</Link>
      </h3>
      <p className="muted small" style={{ margin: 0 }}>{b.description}</p>
      <ul>
        {b.items.map((i) => (
          <li key={i.sku}>{productBySku(i.sku)?.name ?? i.sku}</li>
        ))}
      </ul>
      <div className="prices">
        <span>
          <strong>{aud(b.price_aud_monthly_sub * 100)}</strong> <span className="muted">/month</span>
        </span>
        <span>
          <strong>{aud(b.price_aud_3_month_upfront * 100)}</strong> <span className="muted">/3 months</span>
        </span>
      </div>
      <div className="actions">
        <AddButton type="bundle" sku={b.sku} label="Add protocol" />
        <Link href={`/protocols/${b.slug}`} className="btn btn-ghost">
          Details
        </Link>
      </div>
    </article>
  );
}
