"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { currentUser, supabaseAdmin, supabaseServer } from "@/lib/supabase/server";
import { stripe, stripeReady } from "@/lib/stripe";
import { getProfile } from "@/lib/supabase/server";

const back = (path: string, params: Record<string, string>) => redirect(`${path}?${new URLSearchParams(params)}`);
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || "https";
  return host ? `${proto}://${host}` : SITE_URL;
}

export async function signUp(form: FormData) {
  const name = str(form, "name");
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!EMAIL.test(email)) back("/account/signup", { error: "Please enter a valid email address." });
  if (password.length < 8) back("/account/signup", { error: "Your password needs at least 8 characters." });
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { full_name: name }, emailRedirectTo: `${await origin()}/auth/callback?next=/account` },
  });
  if (error) back("/account/signup", { error: error.message });
  if (data.session) redirect("/account?welcome=1");
  back("/account/login", { notice: `Check ${email} for a link to confirm your account.` });
}

export async function signIn(form: FormData) {
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = str(form, "next");
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) back("/account/login", { error: error.message === "Email not confirmed" ? "Please confirm your email first. Check your inbox." : "That email and password don't match." });
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/account");
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/account/login?notice=You%27re%20signed%20out.");
}

export async function forgotPassword(form: FormData) {
  const email = str(form, "email").toLowerCase();
  if (EMAIL.test(email)) {
    const sb = await supabaseServer();
    await sb.auth.resetPasswordForEmail(email, { redirectTo: `${await origin()}/auth/callback?next=/account/reset` });
  }
  // Same answer whether or not the account exists.
  back("/account/login", { notice: "If that email has an account, a reset link is on its way." });
}

export async function resetPassword(form: FormData) {
  const password = String(form.get("password") ?? "");
  if (password.length < 8) back("/account/reset", { error: "Your password needs at least 8 characters." });
  const sb = await supabaseServer();
  const { error } = await sb.auth.updateUser({ password });
  if (error) back("/account/reset", { error: "That reset link has expired. Request a new one." });
  redirect("/account?notice=Password%20updated.");
}

export async function updateProfile(form: FormData) {
  const user = await currentUser();
  if (!user) redirect("/account/login");
  const full_name = str(form, "name").slice(0, 120);
  const phone = str(form, "phone").slice(0, 40);
  await supabaseAdmin().from("profiles").upsert({ id: user.id, email: user.email, full_name, phone, updated_at: new Date().toISOString() });
  const profile = await getProfile(user.id);
  if (profile?.stripe_customer_id && stripeReady()) {
    await stripe().customers.update(profile.stripe_customer_id, { name: full_name || undefined, phone: phone || undefined });
  }
  redirect("/account?notice=Profile%20saved.");
}
