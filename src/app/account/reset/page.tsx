import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { resetPassword } from "../actions";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function Reset({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="New password" error={sp.error}>
      <form action={resetPassword} className="form">
        <label>New password <span className="muted small">(at least 8 characters)</span><input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        <button className="btn btn-block">Save password</button>
      </form>
    </AuthShell>
  );
}
