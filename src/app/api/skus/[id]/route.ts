import { NextResponse } from "next/server";
import { skus } from "@/lib/seed-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sku = skus.find((s) => s.id === id);
  if (!sku) return NextResponse.json({ error: "SKU not found" }, { status: 404 });
  return NextResponse.json(sku);
}
