import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string; next?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Log in" sub="See your orders, reorder in one click and manage your subscription." error={sp.error} notice={sp.notice}>
      <form action={signIn} className="form">
        <input type="hidden" name="next" value={sp.next ?? ""} />
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="btn btn-block">Log in</button>
      </form>
      <p className="small"><Link href="/account/forgot">Forgot your password?</Link></p>
      <p className="small muted">New here? <Link href="/account/signup">Create an account</Link></p>
    </AuthShell>
  );
}
