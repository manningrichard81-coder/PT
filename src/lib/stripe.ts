import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;
export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Payments are not set up yet: STRIPE_SECRET_KEY is missing.");
  client ??= new Stripe(key);
  return client;
}
export const stripeReady = () => !!process.env.STRIPE_SECRET_KEY;
