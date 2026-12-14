"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { aud, PLAN_LABELS, priceCart, type Plan } from "@/lib/pricing";

const PLAN_NOTES: Record<Plan, string> = {
  monthly: "Billed and shipped every month. Cancel any time.",
  quarterly: "3 months billed once and shipped in one box. Renews every 3 months. Best price.",
  "one-off": "Single order at full price. No subscription.",
};

export function Cart() {
  const { lines, priced, plan, setPlan, setQty, remove } = useCart();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (!lines.length)
    return (
      <div>
        <p className="muted">Your basket is empty.</p>
        <Link href="/protocols" className="btn">Browse protocols</Link>{" "}
        <Link href="/build" className="btn btn-ghost">Build your stack</Link>
      </div>
    );

  const cycle = plan === "quarterly" ? "/3 months" : plan === "monthly" ? "/month" : "";

  async function checkout() {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, plan, email: email || undefined }),
      });
      const j = await r.json();
      if (!r.ok || !j.url) throw new Error(j.error || "Checkout failed");
      window.location.href = j.url;
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="two-col">
      <div>
        {priced.lines.map((l) => (
          <div className="line" key={l.type + l.sku}>
            <div>
              <strong>{l.name}</strong> {l.type === "bundle" && <span className="tag ok">Protocol</span>}{" "}
              {!l.recurring && plan !== "one-off" && <span className="tag">Ships once</span>}
              <div className="muted small">{l.description}</div>
              <button className="link-btn" onClick={() => remove(l.type, l.sku)}>Remove</button>
            </div>
            <div className="qty">
              <button aria-label="Decrease" onClick={() => setQty(l.type, l.sku, l.qty - 1)}>−</button>
              <span>{l.qty}</span>
              <button aria-label="Increase" onClick={() => setQty(l.type, l.sku, l.qty + 1)}>+</button>
            </div>
            <div style={{ textAlign: "right", minWidth: 110 }}>
              <strong>{aud(l.unit * l.qty)}</strong>
              <div className="muted small">{l.recurring ? cycle : "once"}</div>
              {l.list > l.unit && <div className="muted small" style={{ textDecoration: "line-through" }}>{aud(l.list * l.qty)}</div>}
            </div>
          </div>
        ))}
        <p style={{ marginTop: "1.5rem" }}>
          <Link href="/shop?c=tools" className="btn btn-ghost btn-sm">+ Add mouth tape or testing tools</Link>
        </p>
      </div>

      <aside className="summary">
        <h3>How do you want to pay?</h3>
        <div className="plan-toggle" role="radiogroup">
          {(["monthly", "quarterly", "one-off"] as Plan[]).map((p) => {
            const preview = priceCart(lines, p);
            return (
              <label key={p} className={`plan-opt${plan === p ? " on" : ""}`}>
                <input type="radio" name="plan" checked={plan === p} onChange={() => setPlan(p)} />
                <span>
                  <strong>
                    {PLAN_LABELS[p]} · {aud(preview.firstCharge)}
                  </strong>
                  <span className="muted small">{PLAN_NOTES[p]}</span>
                </span>
              </label>
            );
          })}
        </div>
        {priced.stackApplied && <div className="notice small">Stack discount applied: extra 10% off your supplements.</div>}
        <div className="row"><span>Subscription</span><span>{aud(priced.recurringSubtotal)}{priced.recurringSubtotal ? cycle : ""}</span></div>
        {priced.oneTimeSubtotal > 0 && <div className="row"><span>One-off items</span><span>{aud(priced.oneTimeSubtotal)}</span></div>}
        <div className="row"><span>Shipping{priced.shippingRecurring ? " per delivery" : ""}</span><span>{priced.shipping ? aud(priced.shipping) : "Free"}</span></div>
        {priced.savings > 0 && <div className="row" style={{ color: "var(--ok)" }}><span>You save</span><span>{aud(priced.savings)}</span></div>}
        <div className="row total"><span>Due today</span><span>{aud(priced.firstCharge)}</span></div>
        {priced.mode === "subscription" && (
          <p className="muted small">
            Then {aud(priced.recurringSubtotal + priced.shipping)} {cycle.replace("/", "every ")} until you change or cancel.
          </p>
        )}
        <label className="small muted" htmlFor="email" style={{ display: "block", marginTop: ".8rem" }}>Email (optional, saves typing at checkout)</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          style={{ width: "100%", padding: ".6rem .7rem", borderRadius: 8, border: "1px solid var(--line)", background: "var(--panel-2)", color: "var(--text)", margin: ".3rem 0 1rem" }}
        />
        <button className="btn btn-block" onClick={checkout} disabled={busy}>
          {busy ? "Opening secure checkout…" : "Checkout securely"}
        </button>
        {err && <p className="error small" style={{ marginTop: ".6rem" }}>{err}</p>}
        <p className="muted small" style={{ marginTop: ".8rem" }}>Payments by Stripe. Manage, switch billing frequency or cancel from your account.</p>
      </aside>
    </div>
  );
}
