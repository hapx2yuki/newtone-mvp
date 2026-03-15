import { NextResponse } from "next/server";
import { brandRules } from "@/lib/seed-data";

export async function GET() {
  return NextResponse.json({ data: brandRules });
}
