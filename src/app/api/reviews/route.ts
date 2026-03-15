import { NextResponse } from "next/server";
import { reviewHistories } from "@/lib/seed-data";

export async function GET() {
  const sorted = [...reviewHistories].sort(
    (a, b) => new Date(b.acted_at).getTime() - new Date(a.acted_at).getTime()
  );
  return NextResponse.json({ data: sorted });
}
