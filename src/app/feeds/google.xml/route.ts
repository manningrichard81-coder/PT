import { products } from "@/data/catalog";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Google Merchant Center product feed (free listings in Google Shopping).
// Add https://ironprotocol.com.au/feeds/google.xml as a scheduled feed in Merchant Center.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const dynamic = "force-static";

export function GET() {
  const items = products
    .map(
      (p) => `<item>
<g:id>${p.sku}</g:id>
<g:title>${esc(`${SITE_NAME} ${p.name} ${p.size}`)}</g:title>
<g:description>${esc(p.description)}</g:description>
<g:link>${SITE_URL}/products/${p.slug}</g:link>
<g:image_link>${SITE_URL}/img/hero.jpg</g:image_link>
<g:availability>in_stock</g:availability>
<g:price>${p.price_aud.toFixed(2)} AUD</g:price>
<g:brand>${SITE_NAME}</g:brand>
<g:condition>new</g:condition>
<g:identifier_exists>no</g:identifier_exists>
<g:product_type>${esc(`${p.category} > ${p.subcategory}`)}</g:product_type>
<g:shipping><g:country>AU</g:country><g:price>${p.price_aud >= 99 ? "0.00" : "9.95"} AUD</g:price></g:shipping>
</item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>
<title>${SITE_NAME}</title><link>${SITE_URL}</link><description>${SITE_NAME} products</description>
${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
