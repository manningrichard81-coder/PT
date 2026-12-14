import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// The account cookie holds the Stripe customer id, signed so it can't be forged.
// It is set after a completed checkout on this device.
const COOKIE = "ip_acct";
const secret = () => createHmac("sha256", process.env.STRIPE_SECRET_KEY || "dev").update("ip-account-cookie-v1").digest();
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export function accountCookieValue(customerId: string) {
  return `${customerId}.${sign(customerId)}`;
}
export function verifyAccountCookie(value: string | undefined): string | null {
  if (!value) return null;
  const i = value.lastIndexOf(".");
  if (i < 1) return null;
  const id = value.slice(0, i);
  const a = Buffer.from(value.slice(i + 1));
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
export async function currentCustomerId() {
  return verifyAccountCookie((await cookies()).get(COOKIE)?.value);
}
export const ACCOUNT_COOKIE = COOKIE;
export const ACCOUNT_COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
};
