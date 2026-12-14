"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { products, SPORT_LABELS } from "@/data/catalog";
import { aud, priceCart, STACK_MIN, type CartLine } from "@/lib/pricing";
import { useCart } from "@/components/CartProvider";

const SPORTS = ["all", "strength", "power", "endurance", "hybrid", "combat", "recovery"];

export function Builder() {
  const [sport, setSport] = useState("all");
  const [picked, setPicked] = useState<string[]>([]);
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const supps = products.filter((p) => p.category === "Supplements" && (sport === "all" || p.sports.includes(sport) || p.sports.includes("all")));
  const tools = products.filter((p) => p.category === "Tools" && (sport === "all" || p.sports.includes(sport) || p.sports.includes("all")));
  const toggle = (sku: string) => setPicked((ps) => (ps.includes(sku) ? ps.filter((s) => s !== sku) : [...ps, sku]));

  const lines: CartLine[] = picked.map((sku) => ({ type: "product", sku, qty: 1 }));
  const monthly = useMemo(() => priceCart(lines, "monthly"), [picked]); // eslint-disable-line react-hooks/exhaustive-deps
  const quarterly = useMemo(() => priceCart(lines, "quarterly"), [picked]); // eslint-disable-line react-hooks/exhaustive-deps
  const suppCount = picked.filter((s) => products.find((p) => p.sku === s)?.subscribable).length;

  const Pick = ({ sku }: { sku: string }) => {
    const p = products.find((x) => x.sku === sku)!;
    const on = picked.includes(sku);
    return (
      <button type="button" className={`pick${on ? " on" : ""}`} onClick={() => toggle(sku)} aria-pressed={on}>
        <span>
          <strong>{p.name}</strong>
          <br />
          <span className="muted small">
            {p.size} · {p.subcategory}
          </span>
        </span>
        <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>
          {p.subscribable && p.price_aud_monthly_sub != null ? `${aud(p.price_aud_monthly_sub * 100)}/mo` : aud(p.price_aud * 100)}
          <br />
          <span className="small" style={{ color: on ? "var(--accent)" : "var(--muted)" }}>{on ? "✓ In stack" : "+ Add"}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="two-col" style={{ marginTop: "2rem" }}>
      <div>
        <div className="chips">
          {SPORTS.map((s) => (
            <button key={s} className={`chip${sport === s ? " on" : ""}`} onClick={() => setSport(s)}>
              {SPORT_LABELS[s]}
            </button>
          ))}
        </div>
        <h2 style={{ fontSize: "1.2rem" }}>1. Supplements</h2>
        <div className="pick-list">
          {supps.map((p) => (
            <Pick key={p.sku} sku={p.sku} />
          ))}
        </div>
        <h2 style={{ fontSize: "1.2rem", marginTop: "2rem" }}>2. Add-ons: breathing, sleep & testing</h2>
        <p className="muted small">Mouth tape and nasal strips refill with every delivery. Hardware ships once with your first box.</p>
        <div className="pick-list">
          {tools.map((p) => (
            <Pick key={p.sku} sku={p.sku} />
          ))}
        </div>
      </div>
      <aside className="summary">
        <h3>Your stack</h3>
        {picked.length === 0 && <p className="muted small">Nothing picked yet.</p>}
        {monthly.lines.map((l) => (
          <div className="row small" key={l.sku}>
            <span>{l.name}</span>
            <span>{aud(l.unit)}{l.recurring ? "/mo" : ""}</span>
          </div>
        ))}
        <div className={`notice small`} style={{ margin: ".8rem 0" }}>
          {suppCount >= STACK_MIN
            ? "Stack discount unlocked: extra 10% off your subscription."
            : `Add ${STACK_MIN - suppCount} more supplement${STACK_MIN - suppCount === 1 ? "" : "s"} to unlock an extra 10% off.`}
        </div>
        <div className="row">
          <span>Monthly</span>
          <strong>{aud(monthly.recurringSubtotal)}/mo</strong>
        </div>
        <div className="row">
          <span>3 months upfront</span>
          <strong>{aud(quarterly.recurringSubtotal)}</strong>
        </div>
        {monthly.oneTimeSubtotal > 0 && (
          <div className="row">
            <span>One-off tools</span>
            <strong>{aud(monthly.oneTimeSubtotal)}</strong>
          </div>
        )}
        <button
          className="btn btn-block"
          style={{ marginTop: "1rem" }}
          disabled={!picked.length}
          onClick={() => {
            picked.forEach((sku) => add("product", sku));
            setAdded(true);
          }}
        >
          Add stack to basket
        </button>
        {added && (
          <p className="small" style={{ marginTop: ".7rem" }}>
            Added. <Link href="/cart" style={{ textDecoration: "underline" }}>Go to basket →</Link>
          </p>
        )}
      </aside>
    </div>
  );
}
