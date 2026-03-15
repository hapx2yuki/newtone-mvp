import { NextResponse } from "next/server";
import { brandRules } from "@/lib/seed-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const rule = brandRules.find((r) => r.id === id);
  if (!rule) return NextResponse.json({ error: "Rule not found" }, { status: 404 });
  return NextResponse.json(rule);
}

export async function PUT() {
  return NextResponse.json({ success: true, message: "ブランドルールを更新しました" });
}

export async function DELETE() {
  return NextResponse.json({ success: true, message: "ブランドルールを削除しました" });
}
