import { authReady } from "@/lib/supabase/env";

export function AuthShell({ title, sub, error, notice, children }: { title: string; sub?: string; error?: string; notice?: string; children: React.ReactNode }) {
  return (
    <section className="section">
      <div className="wrap auth">
        <h1 className="display">{title}</h1>
        {sub && <p className="muted">{sub}</p>}
        {!authReady() && <p className="notice">Customer accounts are being switched on. You can still check out as a guest.</p>}
        {notice && <p className="notice">{notice}</p>}
        {error && <p className="notice error">{error}</p>}
        {children}
      </div>
    </section>
  );
}
