import type { Metadata } from "next";
import { notFound } from "next/navigation";

// DRAFT POLICY TEXT: review with your adviser and fill in the [bracketed] details before launch.
const PAGES: Record<string, { title: string; body: { h?: string; p: string }[] }> = {
  shipping: {
    title: "Shipping",
    body: [
      { p: "We ship Australia-wide from [dispatch city]. Orders placed before 2 pm AEST on a business day ship the same day." },
      { h: "Cost", p: "Free shipping on deliveries of $99 or more. Otherwise $9.95 per delivery. Monthly subscriptions ship every month; 3-months-upfront plans ship as one box every 3 months." },
      { h: "Delivery times", p: "Metro areas usually 2 to 5 business days, regional 4 to 8 business days. We email tracking as soon as your box ships." },
    ],
  },
  returns: {
    title: "Returns & cancellations",
    body: [
      { h: "Cancel any time", p: "Cancel or change your subscription from your account at any time. Cancelling stops future charges; boxes already paid for will still ship." },
      { h: "Changing billing frequency", p: "Switch between monthly and 3 months upfront from your account. The change applies straight away and any unused time on your old plan is credited." },
      { h: "Returns", p: "Unopened products and tools can be returned within 30 days for a refund. For hygiene reasons we can't accept opened supplements or mouth tape unless faulty. Your rights under the Australian Consumer Law are not affected." },
      { h: "Faulty or damaged items", p: "Email [support email] with your order number and a photo and we'll replace or refund it." },
    ],
  },
  terms: {
    title: "Terms of sale",
    body: [
      { p: "These terms apply to purchases from Iron Protocol, operated by [business name], ABN [ABN]." },
      { h: "Subscriptions", p: "By subscribing you authorise us to charge your payment method every month or every 3 months, depending on the plan you choose, until you cancel. Prices are in AUD and include GST." },
      { h: "Product use", p: "Our products are supplementary sports foods and general goods. They are not intended to diagnose, treat, cure or prevent any disease. Read the label and use only as directed. Seek medical advice if you are pregnant, have a medical condition or take medication." },
      { h: "Contact", p: "[support email] · [phone] · [address]" },
    ],
  },
  privacy: {
    title: "Privacy policy",
    body: [
      { p: "We collect your name, email, phone and delivery address to fulfil your orders and manage your subscription. Payments are processed by Stripe; we never see or store your full card number." },
      { p: "We don't sell your personal information. We use it to deliver orders, send receipts and service emails and, if you opt in, marketing you can unsubscribe from at any time." },
      { p: "To access or correct your information, email [support email]. We handle personal information in line with the Australian Privacy Principles." },
    ],
  },
};

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}
export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const p = PAGES[(await params).page];
  return p ? { title: p.title, alternates: { canonical: `/policies/${(await params).page}` } } : {};
}

export default async function Policy({ params }: { params: Promise<{ page: string }> }) {
  const p = PAGES[(await params).page];
  if (!p) notFound();
  return (
    <section className="section">
      <div className="wrap prose">
        <h1>{p.title}</h1>
        {p.body.map((b, i) => (
          <div key={i}>
            {b.h && <h2>{b.h}</h2>}
            <p className="muted">{b.p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
