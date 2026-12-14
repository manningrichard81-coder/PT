import { catalogJson, catalogXlsx } from "@/lib/export";

// GET /api/export/products.json  or  /api/export/products.xlsx
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === "products.json") {
    return new Response(JSON.stringify(catalogJson(), null, 2), {
      headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="iron-protocol-products.json"' },
    });
  }
  if (file === "products.xlsx") {
    const buf = await catalogXlsx();
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="iron-protocol-products.xlsx"',
      },
    });
  }
  return new Response("Not found", { status: 404 });
}
