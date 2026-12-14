import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { signUp } from "../actions";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function Signup({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Create an account" sub="Track orders, reorder your stack and manage your subscription in one place." error={sp.error}>
      <form action={signUp} className="form">
        <label>Name<input name="name" autoComplete="name" /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password <span className="muted small">(at least 8 characters)</span><input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        <button className="btn btn-block">Create account</button>
      </form>
      <p className="small muted">Already have an account? <Link href="/account/login">Log in</Link></p>
      <p className="small muted">Bought from us before as a guest? Use the same email and your past orders will appear in your account.</p>
    </AuthShell>
  );
}
