import "server-only";
import type { User } from "@supabase/supabase-js";
import { stripe, stripeReady } from "./stripe";
import { getProfile, supabaseAdmin } from "./supabase/server";

// Returns the Stripe customer for a logged-in user, linking or creating one.
// On first use we look for an earlier guest customer with the same email so
// past orders show up in the account's history.
export async function ensureStripeCustomer(user: User, opts: { create: boolean }): Promise<string | null> {
  if (!stripeReady()) return null;
  const profile = await getProfile(user.id);
  if (profile?.stripe_customer_id) return profile.stripe_customer_id;
  const email = user.email;
  if (!email) return null;

  const s = stripe();
  const existing = (await s.customers.list({ email, limit: 10 })).data.filter((c) => !c.deleted);
  // Prefer the customer with a subscription, else the most recent one.
  let customerId: string | null = null;
  for (const c of existing) {
    const subs = await s.subscriptions.list({ customer: c.id, status: "all", limit: 1 });
    if (subs.data.length) {
      customerId = c.id;
      break;
    }
  }
  customerId ??= existing[0]?.id ?? null;
  if (!customerId && opts.create) {
    const c = await s.customers.create({
      email,
      name: profile?.full_name || undefined,
      phone: profile?.phone || undefined,
      metadata: { supabase_user_id: user.id },
    });
    customerId = c.id;
  }
  if (customerId) {
    await supabaseAdmin()
      .from("profiles")
      .upsert({ id: user.id, email, stripe_customer_id: customerId, updated_at: new Date().toISOString() });
    await s.customers.update(customerId, { metadata: { supabase_user_id: user.id } });
  }
  return customerId;
}
