import { NextResponse } from "next/server";
import { contentItems, skus } from "@/lib/seed-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase() ?? "";
  const status = searchParams.get("status") ?? "";
  const channel = searchParams.get("channel") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const perPage = parseInt(searchParams.get("per_page") ?? "20", 10);
  const sortBy = searchParams.get("sort_by") ?? "updated_at";
  const sortOrder = searchParams.get("sort_order") ?? "desc";

  let filtered = [...contentItems];
  if (q) {
    filtered = filtered.filter((c) => {
      const sku = skus.find((s) => s.id === c.sku_id);
      return (
        c.title.toLowerCase().includes(q) ||
        (sku?.product_name.toLowerCase().includes(q) ?? false) ||
        (sku?.brand.toLowerCase().includes(q) ?? false)
      );
    });
  }
  if (status) filtered = filtered.filter((c) => c.status === status);
  if (channel) filtered = filtered.filter((c) => c.channel === channel);
  if (brand) {
    filtered = filtered.filter((c) => {
      const sku = skus.find((s) => s.id === c.sku_id);
      return sku?.brand === brand;
    });
  }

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
    data: data.map((c) => {
      const sku = skus.find((s) => s.id === c.sku_id);
      return { ...c, sku_name: sku?.product_name ?? "", sku_brand: sku?.brand ?? "" };
    }),
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  });
}
