import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { currentCustomerId } from "@/lib/account";
import { listInvoices, listOrders, type OrderSummary } from "@/lib/orders";
import { aud, PLAN_LABELS } from "@/lib/pricing";
import { stripe, stripeReady } from "@/lib/stripe";
import { authReady } from "@/lib/supabase/env";
import { currentUser, getProfile, type Profile } from "@/lib/supabase/server";
import { ReorderButton } from "@/components/ReorderButton";
import { signOut, updateProfile } from "./actions";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };
export const dynamic = "force-dynamic";

const portalLogin = process.env.NEXT_PUBLIC_STRIPE_PORTAL_LOGIN_URL;
const fmtDate = (s: number) => new Date(s * 1000).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });

type Sp = { switched?: string; error?: string; notice?: string; welcome?: string };

export default async function Account({ searchParams }: { searchParams: Promise<Sp> }) {
  const sp = await searchParams;
  const accounts = authReady();
  const user = accounts ? await currentUser() : null;
  if (accounts && !user) redirect("/account/login?next=/account");
  const profile = user ? await getProfile(user.id).catch(() => null) : null;

  const customerId = await currentCustomerId().catch(() => null);
  let customer: Stripe.Customer | null = null;
  let subs: Stripe.Subscription[] = [];
  let orders: OrderSummary[] = [];
  let invoices: Stripe.Invoice[] = [];
  if (customerId && stripeReady()) {
    try {
      const c = await stripe().customers.retrieve(customerId);
      if (!c.deleted) customer = c;
      [subs, orders, invoices] = await Promise.all([
        stripe()
          .subscriptions.list({ customer: customerId, status: "all", limit: 20, expand: ["data.items.data.price.product"] })
          .then((r) => r.data.filter((s) => ["active", "trialing", "past_due", "incomplete"].includes(s.status))),
        listOrders(customerId),
        listInvoices(customerId),
      ]);
    } catch (e) {
      console.error("account load error", e);
    }
  }

  if (!accounts && !customer) return <GuestAccount />;

  const name = profile?.full_name || customer?.name || "";
  return (
    <section className="section acct">
      <div className="wrap">
        <h1 className="display">{name ? `G'day, ${name.split(" ")[0]}` : "Your account"}</h1>
        <p className="muted">{user?.email ?? customer?.email}</p>
        {sp.welcome && <p className="notice">Welcome to Iron Protocol. Your account is ready.</p>}
        {sp.notice && <p className="notice">{sp.notice}</p>}
        {sp.switched && <p className="notice">Done. You're now on {sp.switched === "quarterly" ? "3 months upfront" : "monthly"} billing. Any unused time was credited to your bill.</p>}
        {sp.error && <p className="notice error">We couldn't change that. Please try again or contact us.</p>}

        <div className="acct-grid" style={{ marginTop: "2rem" }}>
          <div>
            <h2>Subscriptions</h2>
            {subs.length === 0 && (
              <p className="muted">
                No active subscriptions. <Link className="u" href="/wizard">Find your protocol</Link>
              </p>
            )}
            {subs.map((s) => (
              <SubscriptionCard key={s.id} s={s} />
            ))}

            <h2 style={{ marginTop: "2.5rem" }}>Order history</h2>
            {orders.length === 0 && <p className="muted">Your orders will appear here.</p>}
            {orders.map((o) => (
              <div className="order" key={o.id}>
                <div className="order-head">
                  <strong>{fmtDate(o.date)}</strong>
                  <span className="muted small">{PLAN_LABELS[o.plan]}</span>
                  <strong>{aud(o.total)}</strong>
                </div>
                <p className="small muted" style={{ margin: "0 0 .7rem" }}>
                  {o.items.map((i) => `${i.qty > 1 ? i.qty + " × " : ""}${i.name}`).join(", ")}
                </p>
                <ReorderButton lines={o.reorder} plan={o.plan} />
              </div>
            ))}

            {invoices.length > 0 && (
              <>
                <h2 style={{ marginTop: "2.5rem" }}>Billing history</h2>
                {invoices.map((i) => (
                  <div className="row small" key={i.id} style={{ display: "flex", justifyContent: "space-between", padding: ".5rem 0", borderBottom: "1px solid var(--line)" }}>
                    <span>{fmtDate(i.created)}</span>
                    <span>{aud(i.amount_paid || i.amount_due)}</span>
                    {i.hosted_invoice_url ? <a className="u" href={i.hosted_invoice_url} target="_blank" rel="noopener noreferrer">Receipt</a> : <span />}
                  </div>
                ))}
              </>
            )}
          </div>

          <aside className="summary">
            {user ? <ProfileForm profile={profile} email={user.email ?? ""} /> : <h3>Account</h3>}
            <div style={{ display: "grid", gap: ".6rem", marginTop: "1rem" }}>
              {customer && (
                <form action="/api/portal" method="post">
                  <button className="btn btn-ghost btn-block">Card, address & cancel</button>
                </form>
              )}
              {user ? (
                <form action={signOut}>
                  <button className="link-btn">Log out</button>
                </form>
              ) : (
                <form action="/api/account/signout" method="post">
                  <button className="link-btn">Sign out on this device</button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function ProfileForm({ profile, email }: { profile: Profile | null; email: string }) {
  return (
    <form action={updateProfile} className="form" style={{ margin: 0 }}>
      <h3 style={{ margin: 0 }}>Profile</h3>
      <label>Name<input name="name" defaultValue={profile?.full_name ?? ""} autoComplete="name" /></label>
      <label>Mobile<input name="phone" defaultValue={profile?.phone ?? ""} autoComplete="tel" /></label>
      <label>Email<input value={email} disabled /></label>
      <button className="btn btn-sm">Save profile</button>
      <Link className="small u" href="/account/forgot">Change password</Link>
    </form>
  );
}

function SubscriptionCard({ s }: { s: Stripe.Subscription }) {
  const months = s.items.data[0]?.price.recurring?.interval_count ?? 1;
  const total = s.items.data.reduce((t, it) => t + (it.price.unit_amount ?? 0) * (it.quantity ?? 1), 0);
  const next = s.items.data[0]?.current_period_end;
  const plan = months === 3 ? "quarterly" : "monthly";
  return (
    <div className="order">
      <div className="order-head">
        <strong>{plan === "quarterly" ? "3 months upfront" : "Monthly"}</strong>
        <span className={`tag${s.status === "active" ? " ok" : ""}`}>{s.cancel_at_period_end ? "Cancels at period end" : s.status}</span>
      </div>
      {s.items.data.map((it) => (
        <div className="row small" key={it.id} style={{ display: "flex", justifyContent: "space-between" }}>
          <span>
            {it.quantity && it.quantity > 1 ? `${it.quantity} × ` : ""}
            {(it.price.product as Stripe.Product).name}
          </span>
          <span>{aud((it.price.unit_amount ?? 0) * (it.quantity ?? 1))}</span>
        </div>
      ))}
      <div className="row" style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, marginTop: ".4rem" }}>
        <span>{plan === "quarterly" ? "Every 3 months" : "Every month"}</span>
        <span>{aud(total)}</span>
      </div>
      {next && <p className="muted small">Next billing and delivery: {fmtDate(next)}</p>}
      <form action="/api/account/frequency" method="post" style={{ marginTop: ".6rem" }}>
        <input type="hidden" name="subscription" value={s.id} />
        <input type="hidden" name="plan" value={plan === "quarterly" ? "monthly" : "quarterly"} />
        <button className="btn btn-sm">{plan === "quarterly" ? "Switch to monthly billing" : "Switch to 3 months upfront (save more)"}</button>
      </form>
    </div>
  );
}

function GuestAccount() {
  return (
    <section className="section">
      <div className="wrap prose">
        <h1 className="display">Manage your subscription</h1>
        <p className="muted">Sign in with the email you used at checkout. We'll email you a one-time code, then you can update your card and address, view invoices, pause or cancel.</p>
        {portalLogin ? <a href={portalLogin} className="btn">Sign in with your email</a> : <p className="notice">Account sign-in is being switched on. Contact us and we'll update your subscription for you.</p>}
        <p className="muted small" style={{ marginTop: "1.5rem" }}>
          New here? <Link href="/wizard" style={{ textDecoration: "underline" }}>Find your protocol</Link>.
        </p>
      </div>
    </section>
  );
}
