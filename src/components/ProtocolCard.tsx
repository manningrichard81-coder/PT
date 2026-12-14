import Link from "next/link";
import type { Bundle } from "@/data/catalog";
import { BUNDLE_IMG } from "@/data/goals";
import { aud } from "@/lib/pricing";
import { publicImg } from "@/lib/public-img";
import { AddButton } from "./AddButton";

export function ProtocolCard({ b }: { b: Bundle }) {
  const img = publicImg(BUNDLE_IMG[b.sku]);
  const save = Math.round((1 - b.price_aud_monthly_sub / b.value_aud) * 100);
  return (
    <article className="pcard">
      <div className="pcard-wrap">
      <Link href={`/protocols/${b.slug}`} className="pcard-art">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" loading="lazy" />
        ) : (
          <span className="goal-ph" aria-hidden />
        )}
        <span className="badges">
          <span className="badge-o">Save {save}%</span>
          {b.price_aud_monthly_sub >= 99 && <span className="badge-o">Free shipping</span>}
        </span>
      </Link>
      <AddButton type="bundle" sku={b.sku} label="+" className="plus" />
      </div>
      <span className="pcard-kicker">{b.sport}</span>
      <h3 className="pcard-name">
        <Link href={`/protocols/${b.slug}`}>{b.name}</Link>
      </h3>
      <span className="pcard-meta">{b.items.length} products</span>
      <span className="pcard-price">From {aud(b.price_aud_monthly_sub * 100)}/month</span>
      <span className="pcard-rrp">RRP {aud(b.value_aud * 100)}</span>
    </article>
  );
}
