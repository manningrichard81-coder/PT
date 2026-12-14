"use client";
import { useEffect, useState } from "react";

// First-order discount popup. Shows once per browser after 12 seconds or when
// the mouse leaves the window, and hides for 30 days after it is closed.
const KEY = "ip-popup-v1";
export const FIRST_ORDER_CODE = "IRON20";

export function EmailPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  useEffect(() => {
    try {
      const until = Number(localStorage.getItem(KEY) || 0);
      if (until > Date.now()) return;
    } catch {}
    if (location.pathname.startsWith("/success") || location.pathname.startsWith("/account")) return;
    const show = () => setOpen(true);
    const t = setTimeout(show, 12000);
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) show();
    };
    document.addEventListener("mouseout", onLeave);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mouseout", onLeave);
    };
  }, []);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(KEY, String(Date.now() + 30 * 864e5));
    } catch {}
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      if (!r.ok) throw new Error();
      setState("done");
      try {
        localStorage.setItem(KEY, String(Date.now() + 365 * 864e5));
      } catch {}
    } catch {
      setState("error");
    }
  }

  if (!open) return null;
  return (
    <div className="popup-bg" role="dialog" aria-modal="true" aria-labelledby="popup-title" onClick={close}>
      <div className="popup" onClick={(e) => e.stopPropagation()}>
        <button className="popup-x" aria-label="Close" onClick={close}>×</button>
        <div className="popup-art" aria-hidden />
        <div className="popup-body">
          {state === "done" ? (
            <>
              <h2 id="popup-title">You're in.</h2>
              <p>Use this code at checkout for 20% off your first order:</p>
              <p className="code">{FIRST_ORDER_CODE}</p>
              <button className="btn btn-block" onClick={close}>Start shopping</button>
            </>
          ) : (
            <>
              <h2 id="popup-title">Take 20% off your first order</h2>
              <p>Join the Iron Protocol list for training tips, new protocols and member-only offers.</p>
              <form onSubmit={submit}>
                <input type="email" required placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
                <button className="btn btn-block" disabled={state === "busy"}>{state === "busy" ? "Joining…" : "Get my 20% off"}</button>
              </form>
              {state === "error" && <p className="error small">Something went wrong. Please try again.</p>}
              <p className="small muted">One use per customer on your first order. By subscribing you agree to our <a href="/policies/privacy">privacy policy</a>. Unsubscribe any time.</p>
              <button className="btn btn-ghost btn-block" onClick={close}>No thanks</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
