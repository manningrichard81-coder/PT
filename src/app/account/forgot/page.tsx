import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { forgotPassword } from "../actions";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function Forgot() {
  return (
    <AuthShell title="Reset password" sub="Enter your email and we'll send you a link to set a new password.">
      <form action={forgotPassword} className="form">
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <button className="btn btn-block">Send reset link</button>
      </form>
      <p className="small"><Link href="/account/login">Back to log in</Link></p>
    </AuthShell>
  );
}
