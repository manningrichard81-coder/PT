import ExcelJS from "exceljs";
import { bundles, productBySku, products } from "@/data/catalog";
import { SITE_URL } from "./site";

// One flat row per sellable item (products and protocol bundles).
export interface FlatRow {
  type: "product" | "bundle";
  sku: string;
  name: string;
  category: string;
  subcategory: string;
  size: string;
  servings: number | "";
  description: string;
  price_one_off_aud: number;
  subscribable: boolean;
  price_monthly_aud: number | "";
  price_3_month_upfront_aud: number | "";
  sports: string;
  bundle_items: string;
  compliance: string;
  url: string;
}

export function flatRows(): FlatRow[] {
  const p: FlatRow[] = products.map((x) => ({
    type: "product",
    sku: x.sku,
    name: x.name,
    category: x.category,
    subcategory: x.subcategory,
    size: x.size,
    servings: x.servings ?? "",
    description: x.description,
    price_one_off_aud: x.price_aud,
    subscribable: x.subscribable,
    price_monthly_aud: x.price_aud_monthly_sub ?? "",
    price_3_month_upfront_aud: x.price_aud_3_month_upfront ?? "",
    sports: x.sports.join("; "),
    bundle_items: "",
    compliance: x.compliance,
    url: `${SITE_URL}/products/${x.slug}`,
  }));
  const b: FlatRow[] = bundles.map((x) => ({
    type: "bundle",
    sku: x.sku,
    name: x.name,
    category: "Protocols",
    subcategory: x.sport,
    size: `${x.items.length} items`,
    servings: "",
    description: x.description,
    price_one_off_aud: x.value_aud,
    subscribable: true,
    price_monthly_aud: x.price_aud_monthly_sub,
    price_3_month_upfront_aud: x.price_aud_3_month_upfront,
    sports: x.sport,
    bundle_items: x.items.map((i) => `${i.qty}x ${i.sku} ${productBySku(i.sku)?.name ?? ""}`.trim()).join("; "),
    compliance: "",
    url: `${SITE_URL}/protocols/${x.slug}`,
  }));
  return [...p, ...b];
}

export function catalogJson() {
  return {
    store: "Iron Protocol",
    currency: "AUD",
    prices_include_gst: true,
    exported_at: new Date().toISOString(),
    count: products.length + bundles.length,
    items: flatRows(),
  };
}

const HEADERS: { key: keyof FlatRow; header: string; width: number; money?: boolean }[] = [
  { key: "type", header: "Type", width: 10 },
  { key: "sku", header: "SKU", width: 16 },
  { key: "name", header: "Name", width: 38 },
  { key: "category", header: "Category", width: 13 },
  { key: "subcategory", header: "Subcategory", width: 26 },
  { key: "size", header: "Size", width: 18 },
  { key: "servings", header: "Servings", width: 10 },
  { key: "price_one_off_aud", header: "One-off price (AUD)", width: 18, money: true },
  { key: "subscribable", header: "Subscribable", width: 13 },
  { key: "price_monthly_aud", header: "Monthly sub (AUD)", width: 18, money: true },
  { key: "price_3_month_upfront_aud", header: "3 months upfront (AUD)", width: 22, money: true },
  { key: "sports", header: "Sports", width: 26 },
  { key: "bundle_items", header: "Bundle items", width: 60 },
  { key: "compliance", header: "Compliance", width: 13 },
  { key: "description", header: "Description", width: 70 },
  { key: "url", header: "URL", width: 55 },
];

export async function catalogXlsx(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Iron Protocol";
  const ws = wb.addWorksheet("Products", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = HEADERS.map((h) => ({ key: h.key, header: h.header, width: h.width, style: h.money ? { numFmt: '"$"#,##0.00' } : {} }));
  for (const r of flatRows()) ws.addRow({ ...r, subscribable: r.subscribable ? "Yes" : "No" });
  ws.getRow(1).font = { bold: true };
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: HEADERS.length } };
  return Buffer.from(await wb.xlsx.writeBuffer());
}
