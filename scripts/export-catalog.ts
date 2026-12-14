// Writes exports/products.json and exports/products.xlsx from the catalog.
// Run: npm run export:catalog
// The live site also serves them at /api/export/products.json and /api/export/products.xlsx.
import { mkdirSync, writeFileSync } from "node:fs";
import { catalogJson, catalogXlsx } from "../src/lib/export";

const out = process.argv[2] || "exports";
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/products.json`, JSON.stringify(catalogJson(), null, 2));
catalogXlsx().then((buf) => {
  writeFileSync(`${out}/products.xlsx`, buf);
  console.log(`Wrote ${out}/products.json and ${out}/products.xlsx`);
});
