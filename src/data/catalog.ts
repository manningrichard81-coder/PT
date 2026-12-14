// Iron Protocol catalog adapter.
//
// The source of truth is ./products.json (39 products, 7 bundles, AUD incl. GST).
// Edit that file to change the range or prices. Every page, the checkout, the
// sitemap and the JSON / Excel exports read from it.
import raw from "./products.json";

export type Compliance = "food" | "tga" | "check" | "device-check" | "none";

export interface RawProduct {
  sku: string;
  name: string;
  category: string;
  subcategory: string;
  size: string;
  servings?: number | null;
  description: string;
  price_aud: number;
  subscribable: boolean;
  price_aud_monthly_sub: number | null;
  price_aud_3_month_upfront: number | null;
  sports: string[];
  compliance: Compliance;
  price_is_estimate?: boolean;
}

export interface RawBundle {
  sku: string;
  name: string;
  sport: string;
  description: string;
  items: { sku: string; qty: number }[];
  value_aud: number;
  price_aud_monthly_sub: number;
  price_aud_3_month_upfront: number;
  suggested_add_ons: string[];
  price_is_estimate?: boolean;
}

export interface Product extends RawProduct {
  slug: string;
}
export interface Bundle extends RawBundle {
  slug: string;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\+/g, " plus ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const data = raw as unknown as {
  store: string;
  currency: string;
  pricing_rules: Record<string, string | number>;
  compliance_key: Record<string, string>;
  products: RawProduct[];
  bundles: RawBundle[];
};

export const PRICING_RULES = data.pricing_rules;
export const COMPLIANCE_KEY = data.compliance_key;

export const products: Product[] = data.products.map((p) => ({ ...p, slug: slugify(p.name) }));
export const bundles: Bundle[] = data.bundles.map((b) => ({
  ...b,
  slug: slugify(b.name.replace(/protocol/i, "")),
}));

export const productBySku = (sku: string) => products.find((p) => p.sku === sku);
export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const bundleBySku = (sku: string) => bundles.find((b) => b.sku === sku);
export const bundleBySlug = (slug: string) => bundles.find((b) => b.slug === slug);

export const SPORT_LABELS: Record<string, string> = {
  all: "All training",
  strength: "Strength",
  power: "Power",
  endurance: "Endurance",
  hybrid: "Hybrid",
  combat: "Combat",
  recovery: "Recovery",
};

export const subcategories = Array.from(new Set(products.map((p) => p.subcategory)));
export const subcategorySlug = slugify;
