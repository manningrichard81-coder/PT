"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { bundleBySku, productBySku } from "@/data/catalog";
import { EVIDENCE, GRADE_LABEL } from "@/data/evidence";
import { aud, priceCart, type CartLine } from "@/lib/pricing";
import { EMPTY, recommend, type Answers } from "@/lib/wizard";
import { useCart } from "@/components/CartProvider";

type Opt<K extends keyof Answers> = { v: Answers[K]; label: string; hint?: string };
interface Step<K extends keyof Answers = keyof Answers> {
  key: K;
  q: string;
  sub?: string;
  opts: Opt<K>[];
  show?: (a: Answers) => boolean;
}

const STEPS: Step[] = [
  { key: "age18", q: "Are you 18 or over?", opts: [{ v: true, label: "Yes" }, { v: false, label: "No" }] },
  {
    key: "goal",
    q: "What are you training for?",
    opts: [
      { v: "muscle", label: "Build muscle", hint: "Size, hypertrophy, bodybuilding" },
      { v: "strength", label: "Get stronger", hint: "Powerlifting, heavy lifting" },
      { v: "endurance", label: "Endurance or a race", hint: "Running, cycling, triathlon" },
      { v: "hybrid", label: "Hybrid", hint: "HYROX, CrossFit, lift and run" },
      { v: "fight", label: "Fight or contact sport", hint: "MMA, BJJ, boxing, rugby" },
      { v: "fatloss", label: "Lose fat, keep muscle" },
      { v: "sleep", label: "Sleep and recovery" },
    ],
  },
  {
    key: "race",
    q: "What's your event?",
    show: (a) => a.goal === "endurance",
    opts: [
      { v: "short", label: "5 to 10 km" },
      { v: "half", label: "Half marathon" },
      { v: "marathon", label: "Marathon or ultra" },
      { v: "tri", label: "Triathlon" },
      { v: "cycling", label: "Cycling event" },
      { v: "none", label: "No event, just training" },
    ],
  },
  {
    key: "weeksToEvent",
    q: "How long until your event?",
    show: (a) => (a.goal === "endurance" && a.race !== "none") || a.goal === "hybrid" || a.goal === "fight",
    opts: [
      { v: "under4", label: "Under 4 weeks" },
      { v: "4to8", label: "4 to 8 weeks" },
      { v: "over8", label: "More than 8 weeks" },
      { v: "none", label: "No event booked" },
    ],
  },
  { key: "days", q: "How many days a week do you train?", opts: [{ v: "2-3", label: "2 to 3" }, { v: "4-5", label: "4 to 5" }, { v: "6+", label: "6 or more" }] },
  {
    key: "protein",
    q: "Do you eat protein at every meal?",
    sub: "Meat, fish, eggs, dairy, tofu or legumes with breakfast, lunch and dinner.",
    show: (a) => a.goal !== "sleep",
    opts: [{ v: "ok", label: "Yes, most days" }, { v: "low", label: "Not really" }, { v: "unsure", label: "Not sure" }],
  },
  { key: "dairy", q: "Are you OK with dairy (whey)?", show: (a) => a.goal !== "sleep" && a.protein !== "ok", opts: [{ v: true, label: "Yes" }, { v: false, label: "No, I avoid dairy" }] },
  { key: "caffeine", q: "How do you go with caffeine?", opts: [{ v: "yes", label: "Love it" }, { v: "sensitive", label: "Sensitive to it" }, { v: "no", label: "I avoid it" }] },
  { key: "fish", q: "Do you eat oily fish (salmon, sardines) twice a week?", opts: [{ v: true, label: "Yes" }, { v: false, label: "No" }] },
  { key: "sleep", q: "How's your sleep?", opts: [{ v: "good", label: "Solid" }, { v: "fair", label: "Could be better" }, { v: "poor", label: "Poor" }] },
  {
    key: "snore",
    q: "Do you snore heavily, or has anyone noticed you stop breathing in your sleep?",
    show: (a) => a.goal === "sleep" || a.sleep !== "good",
    opts: [{ v: false, label: "No" }, { v: true, label: "Yes or not sure" }],
  },
  { key: "medical", q: "Do you have a medical condition or take regular medication?", opts: [{ v: false, label: "No" }, { v: true, label: "Yes" }] },
];

export function Wizard() {
  const [a, setA] = useState<Answers>(EMPTY);
  const [i, setI] = useState(0);
  const steps = STEPS.filter((s) => !s.show || s.show(a));
  const done = i >= steps.length || a.age18 === false;
  const step = steps[i];

  const choose = (key: keyof Answers, v: unknown) => {
    const next = { ...a, [key]: v } as Answers;
    setA(next);
    setI((n) => n + 1);
  };

  if (done) return <Results a={a} restart={() => { setA(EMPTY); setI(0); }} />;

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <span className="eyebrow">Protocol quiz · {i + 1} of {steps.length}</span>
      <div style={{ height: 4, background: "var(--line)", borderRadius: 4, margin: "0 0 2rem" }}>
        <div style={{ width: `${(i / steps.length) * 100}%`, height: "100%", background: "var(--accent)", borderRadius: 4, transition: "width .2s" }} />
      </div>
      <h1 style={{ fontSize: "clamp(1.6rem,4vw,2.4rem)" }}>{step.q}</h1>
      {step.sub && <p className="muted">{step.sub}</p>}
      <div className="pick-list" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", marginTop: "1.5rem" }}>
        {step.opts.map((o) => (
          <button key={String(o.v)} type="button" className={`pick${a[step.key] === o.v && i < steps.length ? "" : ""}`} onClick={() => choose(step.key, o.v)}>
            <span>
              <strong>{o.label}</strong>
              {o.hint && (
                <>
                  <br />
                  <span className="muted small">{o.hint}</span>
                </>
              )}
            </span>
            <span className="muted">→</span>
          </button>
        ))}
      </div>
      {i > 0 && (
        <button className="link-btn" style={{ marginTop: "1.5rem" }} onClick={() => setI((n) => n - 1)}>
          ← Back
        </button>
      )}
    </div>
  );
}

function Results({ a, restart }: { a: Answers; restart: () => void }) {
  const r = useMemo(() => recommend(a), [a]);
  const [chosen, setChosen] = useState<string[]>(() => r.picks.filter((p) => p.core).map((p) => p.sku));
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  if (r.blocked)
    return (
      <div className="prose">
        <h1>Thanks for being upfront</h1>
        <p className="muted">{r.blocked}</p>
        <button className="btn btn-ghost" onClick={restart}>Start again</button>
      </div>
    );

  const lines: CartLine[] = chosen.map((sku) => ({ type: "product", sku, qty: 1 }));
  const monthly = priceCart(lines, "monthly");
  const quarterly = priceCart(lines, "quarterly");
  const bundle = r.bundleSku ? bundleBySku(r.bundleSku) : undefined;
  const toggle = (sku: string) => setChosen((c) => (c.includes(sku) ? c.filter((s) => s !== sku) : [...c, sku]));

  const Row = ({ sku, why }: { sku: string; why: string }) => {
    const p = productBySku(sku);
    const ev = EVIDENCE[sku];
    if (!p) return null;
    const on = chosen.includes(sku);
    return (
      <div className={`pick${on ? " on" : ""}`} style={{ alignItems: "flex-start", cursor: "default" }}>
        <label style={{ display: "flex", gap: ".8rem", cursor: "pointer", flex: 1 }}>
          <input type="checkbox" checked={on} onChange={() => toggle(sku)} style={{ marginTop: ".3rem", accentColor: "var(--accent)" }} />
          <span>
            <strong>{p.name}</strong> {ev && <span className={`tag${ev.grade === "A" ? " ok" : ""}`}>{GRADE_LABEL[ev.grade]}{ev.grade !== "tool" ? ` · AIS ${ev.grade}` : ""}</span>}
            <br />
            <span className="small">{why}</span>
            {ev && (
              <>
                <br />
                <span className="muted small">{ev.summary}</span>
                {ev.sources.length > 0 && (
                  <span className="small" style={{ display: "block", marginTop: ".2rem" }}>
                    {ev.sources.map((s, j) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", color: "var(--muted)", marginRight: ".8rem" }}>
                        {j === 0 ? "Source: " : ""}{s.label}
                      </a>
                    ))}
                  </span>
                )}
              </>
            )}
          </span>
        </label>
        <span style={{ whiteSpace: "nowrap" }}>
          {p.subscribable && p.price_aud_monthly_sub != null ? `${aud(p.price_aud_monthly_sub * 100)}/mo` : aud(p.price_aud * 100)}
        </span>
      </div>
    );
  };

  const core = r.picks.filter((p) => p.core);
  const extra = r.picks.filter((p) => !p.core);
  return (
    <div className="two-col">
      <div>
        <span className="eyebrow">Your protocol</span>
        <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)" }}>Here's what we'd take in your shoes</h1>
        {r.notes.map((n) => (
          <p key={n} className="notice">{n}</p>
        ))}
        <h2 style={{ fontSize: "1.2rem", marginTop: "1.5rem" }}>Core stack</h2>
        <div style={{ display: "grid", gap: ".6rem" }}>{core.map((p) => <Row key={p.sku} sku={p.sku} why={p.why} />)}</div>
        {extra.length > 0 && (
          <>
            <h2 style={{ fontSize: "1.2rem", marginTop: "2rem" }}>Worth considering</h2>
            <div style={{ display: "grid", gap: ".6rem" }}>{extra.map((p) => <Row key={p.sku} sku={p.sku} why={p.why} />)}</div>
          </>
        )}
        <p className="muted small" style={{ marginTop: "2rem" }}>
          Evidence grades follow the Australian Institute of Sport Sports Supplement Framework (A strong, B emerging, C limited).
          This quiz gives general information, not medical advice. Supplements don't replace a varied diet. If you compete
          in a drug-tested sport, check every product with your sport's anti-doping body.
        </p>
        <button className="link-btn" onClick={restart}>Retake the quiz</button>
      </div>
      <aside className="summary">
        <h3>Your stack · {chosen.length} items</h3>
        <div className="row"><span>Monthly</span><strong>{aud(monthly.recurringSubtotal)}/mo</strong></div>
        <div className="row"><span>3 months upfront</span><strong>{aud(quarterly.recurringSubtotal)}</strong></div>
        {monthly.oneTimeSubtotal > 0 && <div className="row"><span>One-off tools</span><strong>{aud(monthly.oneTimeSubtotal)}</strong></div>}
        {monthly.stackApplied && <p className="small" style={{ color: "var(--ok)" }}>Stack discount applied: extra 10% off.</p>}
        <button
          className="btn btn-block"
          style={{ marginTop: "1rem" }}
          disabled={!chosen.length}
          onClick={() => {
            chosen.forEach((sku) => add("product", sku));
            setAdded(true);
          }}
        >
          Add my stack to basket
        </button>
        {added && <p className="small" style={{ marginTop: ".6rem" }}>Added. <Link href="/cart" style={{ textDecoration: "underline" }}>Go to basket →</Link></p>}
        {bundle && (
          <p className="muted small" style={{ marginTop: "1rem" }}>
            Prefer a ready-made stack? The <Link href={`/protocols/${bundle.slug}`} style={{ textDecoration: "underline" }}>{bundle.name}</Link> is {aud(bundle.price_aud_monthly_sub * 100)}/month.
          </p>
        )}
      </aside>
    </div>
  );
}
