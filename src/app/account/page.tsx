import type { Metadata } from "next";
import Link from "next/link";
import type Stripe from "stripe";
import { currentCustomerId } from "@/lib/account";
import { aud } from "@/lib/pricing";
import { stripe, stripeReady } from "@/lib/stripe";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };
export const dynamic = "force-dynamic";

const portalLogin = process.env.NEXT_PUBLIC_STRIPE_PORTAL_LOGIN_URL;

export default async function Account({ searchParams }: { searchParams: Promise<{ switched?: string; error?: string }> }) {
  const sp = await searchParams;
  const customerId = await currentCustomerId();
  let customer: Stripe.Customer | null = null;
  let subs: Stripe.Subscription[] = [];
  if (customerId && stripeReady()) {
    try {
      const c = await stripe().customers.retrieve(customerId);
      if (!c.deleted) customer = c;
      subs = (await stripe().subscriptions.list({ customer: customerId, status: "all", limit: 20, expand: ["data.items.data.price.product"] })).data.filter((s) =>
        ["active", "trialing", "past_due", "incomplete"].includes(s.status),
      );
    } catch (e) {
      console.error("account load error", e);
    }
  }

  if (!customer) {
    return (
      <section className="section">
        <div className="wrap prose">
          <span className="eyebrow">Account</span>
          <h1>Manage your subscription</h1>
          <p className="muted">
            Sign in with the email you used at checkout. We'll email you a one-time code, then you can update your card
            and address, view invoices, pause or cancel.
          </p>
          {portalLogin ? (
            <a href={portalLogin} className="btn">Sign in with your email</a>
          ) : (
            <p className="notice">Account sign-in is being switched on. Contact us and we'll update your subscription for you.</p>
          )}
          <p className="muted small" style={{ marginTop: "1.5rem" }}>
            Ordered on this device? You're signed in automatically after checkout and can switch between monthly and 3
            months upfront here. New here? <Link href="/protocols" style={{ textDecoration: "underline" }}>Find your protocol</Link>.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="wrap">
        <span className="eyebrow">Account</span>
        <h1>G'day{customer.name ? `, ${customer.name.split(" ")[0]}` : ""}</h1>
        <p className="muted">{customer.email}</p>
        {sp.switched && <p className="notice">Done. You're now on {sp.switched === "quarterly" ? "3 months upfront" : "monthly"} billing. Any unused time was credited to your bill.</p>}
        {sp.error && <p className="notice error">We couldn't change that. Please try again or contact us.</p>}

        {subs.length === 0 && <p className="muted">You have no active subscriptions.</p>}
        {subs.map((s) => {
          const months = s.items.data[0]?.price.recurring?.interval_count ?? 1;
          const total = s.items.data.reduce((t, it) => t + (it.price.unit_amount ?? 0) * (it.quantity ?? 1), 0);
          const next = s.items.data[0]?.current_period_end;
          const plan = months === 3 ? "quarterly" : "monthly";
          return (
            <div key={s.id} className="summary" style={{ position: "static", margin: "1.5rem 0", maxWidth: 720 }}>
              <h3>
                {plan === "quarterly" ? "3 months upfront" : "Monthly"} subscription{" "}
                <span className={`tag${s.status === "active" ? " ok" : ""}`}>{s.cancel_at_period_end ? "Cancels at period end" : s.status}</span>
              </h3>
              {s.items.data.map((it) => (
                <div className="row small" key={it.id}>
                  <span>
                    {it.quantity && it.quantity > 1 ? `${it.quantity} × ` : ""}
                    {(it.price.product as Stripe.Product).name}
                  </span>
                  <span>{aud((it.price.unit_amount ?? 0) * (it.quantity ?? 1))}</span>
                </div>
              ))}
              <div className="row total">
                <span>{plan === "quarterly" ? "Every 3 months" : "Every month"}</span>
                <span>{aud(total)}</span>
              </div>
              {next && <p className="muted small">Next billing and delivery: {new Date(next * 1000).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}</p>}
              <form action="/api/account/frequency" method="post" style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: ".8rem" }}>
                <input type="hidden" name="subscription" value={s.id} />
                <input type="hidden" name="plan" value={plan === "quarterly" ? "monthly" : "quarterly"} />
                <button className="btn btn-sm">
                  {plan === "quarterly" ? "Switch to monthly billing" : "Switch to 3 months upfront (save more)"}
                </button>
              </form>
              <p className="muted small" style={{ marginTop: ".5rem" }}>Switching takes effect today. Unused time on your current plan is credited.</p>
            </div>
          );
        })}

        <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
          <form action="/api/portal" method="post">
            <button className="btn btn-ghost">Card, address, invoices & cancel</button>
          </form>
          <Link href="/build" className="btn btn-ghost">Add products</Link>
          <form action="/api/account/signout" method="post">
            <button className="link-btn" style={{ padding: ".8rem" }}>Sign out on this device</button>
          </form>
        </div>
      </div>
    </section>
  );
}
