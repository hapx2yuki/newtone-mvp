import { NextResponse } from "next/server";
import { skus } from "@/lib/seed-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase() ?? "";
  const category = searchParams.get("category") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const perPage = parseInt(searchParams.get("per_page") ?? "20", 10);
  const sortBy = searchParams.get("sort_by") ?? "updated_at";
  const sortOrder = searchParams.get("sort_order") ?? "desc";

  let filtered = [...skus];
  if (q) {
    filtered = filtered.filter(
      (s) =>
        s.product_name.toLowerCase().includes(q) ||
        s.sku_code.toLowerCase().includes(q) ||
        s.brand.toLowerCase().includes(q)
    );
  }
  if (category) filtered = filtered.filter((s) => s.category === category);
  if (brand) filtered = filtered.filter((s) => s.brand === brand);

  filtered.sort((a, b) => {
    const aVal = a[sortBy as keyof typeof a] ?? "";
    const bVal = b[sortBy as keyof typeof b] ?? "";
    const cmp = String(aVal).localeCompare(String(bVal));
    return sortOrder === "desc" ? -cmp : cmp;
  });

  const total = filtered.length;
  const start = (page - 1) * perPage;
  const data = filtered.slice(start, start + perPage);

  return NextResponse.json({
    data,
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  });
}
