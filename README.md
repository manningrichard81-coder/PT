# Iron Protocol store

Next.js store for ironprotocol.com.au: sport protocols (bundles), build-your-own stacks, basket,
Stripe subscriptions (monthly or 3 months upfront), customer account, JSON/Excel catalog export and SEO.

## Edit products and prices
Everything reads from `src/data/products.json`. Change a price there and the site, checkout, sitemap,
Google feed and exports all update. Prices are AUD incl. GST.

## Run locally
```
npm install
cp .env.example .env.local   # add your Stripe test key
npm run dev                  # http://localhost:3000
```

## Go live (Vercel, about 15 minutes)
Every push to a branch gets its own preview URL in Vercel > Deployments. Functions run in Sydney (`vercel.json`).

1. vercel.com > Add New > Project > import this GitHub repo. Framework is detected as Next.js.
2. Add environment variables (see `.env.example`):
   `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PORTAL_LOGIN_URL`, `NEXT_PUBLIC_SITE_URL=https://ironprotocol.com.au`.
3. Vercel > Project > Settings > Domains > add `ironprotocol.com.au` and `www.ironprotocol.com.au`,
   then update DNS at your registrar to the records Vercel shows. Turn off GitHub Pages for this repo.
4. Stripe Dashboard > Settings > Billing > Customer portal: switch on, allow cancel, payment method and
   address updates, and copy the "Login link" into `NEXT_PUBLIC_STRIPE_PORTAL_LOGIN_URL`.
5. Do a test order with card 4242 4242 4242 4242, then swap to your live `sk_live_` key.

## How payments work
- The basket posts to `/api/checkout`, which re-prices everything server-side from the catalog and opens
  Stripe Checkout. Subscriptions recur every 1 or 3 months; tools (hardware) are charged once on the first order.
- After paying, the customer is signed in on that device (signed cookie). `/account` shows their subscriptions
  and lets them switch between monthly and 3 months upfront. Card, address, invoices and cancelling go
  through Stripe's hosted customer portal, which they can also reach from any device with an email code.
- Orders, customers and subscriptions show up in the Stripe Dashboard.

## Catalog export
- Live: `/api/export/products.json` and `/api/export/products.xlsx`
- Local: `npm run export:catalog` writes `exports/products.json` and `exports/products.xlsx`

## SEO
Per-page titles/descriptions, canonical URLs, Open Graph, `sitemap.xml`, `robots.txt`, schema.org
Product/Offer/Breadcrumb/OnlineStore JSON-LD, and a Google Merchant Center feed at `/feeds/google.xml`.

## Customer accounts (email + password)
Uses Supabase Auth (free tier, choose the Sydney region). Orders and subscriptions stay in Stripe; each account is linked to a Stripe customer, so order history and reorder come straight from Stripe.

1. supabase.com > New project > Region: Sydney (ap-southeast-2).
2. SQL Editor > run `supabase/schema.sql`.
3. Authentication > URL Configuration: Site URL = your site; add `https://*-rich-16d3.vercel.app/**` and your domain + `/**` to Redirect URLs.
4. Authentication > Emails: set up custom SMTP (e.g. Resend) before launch; Supabase's built-in sender only allows a few emails an hour.
5. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` in Vercel, then redeploy.

Without these variables the site falls back to guest checkout and the Stripe portal sign-in.
