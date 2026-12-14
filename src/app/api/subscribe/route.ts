import { NextResponse } from "next/server";

// Newsletter signup. Forwards the email to NEWSLETTER_WEBHOOK_URL (for example a
// Klaviyo, Mailchimp, Zapier or Make webhook) when it is set.
export async function POST(req: Request) {
  let email = "";
  try {
    email = String((await req.json()).email || "").trim().toLowerCase();
  } catch {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  const hook = process.env.NEWSLETTER_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "first-order-popup", subscribed_at: new Date().toISOString() }),
      });
    } catch (e) {
      console.error("newsletter webhook failed", e);
    }
  } else {
    console.log("newsletter signup (no webhook configured)");
  }
  return NextResponse.json({ ok: true });
}
