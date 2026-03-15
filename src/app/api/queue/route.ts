import { NextResponse } from "next/server";
import { approvalQueueItems, contentItems, skus } from "@/lib/seed-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "";
  const priority = searchParams.get("priority") ?? "";
  const channel = searchParams.get("channel") ?? "";
  const q = searchParams.get("q")?.toLowerCase() ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const perPage = parseInt(searchParams.get("per_page") ?? "10", 10);
  const sortBy = searchParams.get("sort_by") ?? "submitted_at";
  const sortOrder = searchParams.get("sort_order") ?? "desc";

  let filtered = [...approvalQueueItems];
  if (status) filtered = filtered.filter((a) => a.queue_status === status);
  if (priority) filtered = filtered.filter((a) => a.priority === priority);

  if (channel || q) {
    filtered = filtered.filter((a) => {
      const ci = contentItems.find((c) => c.id === a.content_item_id);
      if (!ci) return false;
      if (channel && ci.channel !== channel) return false;
      if (q) {
        const sku = skus.find((s) => s.id === ci.sku_id);
        return (
          ci.title.toLowerCase().includes(q) ||
          (sku?.product_name.toLowerCase().includes(q) ?? false) ||
          (sku?.brand.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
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
  const data = filtered.slice(start, start + perPage).map((a) => {
    const ci = contentItems.find((c) => c.id === a.content_item_id);
    const sku = ci ? skus.find((s) => s.id === ci.sku_id) : null;
    return {
      ...a,
      content_title: ci?.title ?? "",
      content_channel: ci?.channel ?? "",
      content_status: ci?.status ?? "",
      sku_name: sku?.product_name ?? "",
      sku_brand: sku?.brand ?? "",
    };
  });

  return NextResponse.json({ data, total, page, per_page: perPage, total_pages: Math.ceil(total / perPage) });
}
