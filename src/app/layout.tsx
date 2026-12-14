import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { CartLink } from "@/components/CartLink";
import { JsonLd } from "@/components/JsonLd";
import { Announcement } from "@/components/Announcement";
import { EmailPopup } from "@/components/EmailPopup";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "creatine Australia",
    "supplement subscription Australia",
    "amino acids",
    "EAA",
    "bodybuilding supplements",
    "endurance supplements",
    "mouth tape",
    "fitness testing",
    "men's supplements",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_AU",
    url: SITE_URL,
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [{ url: "/img/hero.jpg", width: 1600, height: 893, alt: "Athlete doing a pull-up at sunset" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <CartProvider>
          <Announcement />
          <header className="site-header">
            <div className="wrap nav">
              <Link href="/" className="logo">
                IRON PROTOCOL
              </Link>
              <nav>
                <Link href="/wizard">Find my stack</Link>
                <Link href="/protocols">Protocols</Link>
                <Link href="/build">Build your stack</Link>
                <Link href="/shop">Shop</Link>
                <Link href="/shop?c=tools">Tools</Link>
                <Link href="/account">Account</Link>
                <CartLink />
              </nav>
            </div>
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            <div className="wrap footer-grid">
              <div>
                <div className="logo">IRON PROTOCOL</div>
                <p className="muted small">{SITE_TAGLINE}. Shipped Australia-wide.</p>
              </div>
              <div>
                <h4>Shop</h4>
                <Link href="/protocols">Sport protocols</Link>
                <Link href="/build">Build your stack</Link>
                <Link href="/shop">All products</Link>
                <Link href="/shop?c=tools">Breathing & testing tools</Link>
              </div>
              <div>
                <h4>Help</h4>
                <Link href="/account">Manage subscription</Link>
                <Link href="/policies/shipping">Shipping</Link>
                <Link href="/policies/returns">Returns & cancellations</Link>
                <Link href="/policies/terms">Terms</Link>
                <Link href="/policies/privacy">Privacy</Link>
              </div>
            </div>
            <div className="wrap disclaimer muted small">
              Supplements are not a substitute for a varied diet. Use only as directed and read the label. Sports foods are
              not suitable for children under 15 years of age or pregnant women and should only be used under medical or
              dietetic supervision. Prices in AUD and include GST.
            </div>
          </footer>
          <EmailPopup />
        </CartProvider>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "OnlineStore",
            name: SITE_NAME,
            url: SITE_URL,
            logo: `${SITE_URL}/icon.svg`,
            description: SITE_DESCRIPTION,
            areaServed: "AU",
          }}
        />
      </body>
    </html>
  );
}
