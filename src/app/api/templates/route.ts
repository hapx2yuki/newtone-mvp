import { NextResponse } from "next/server";
import { channelTemplates } from "@/lib/seed-data";

export async function GET() {
  return NextResponse.json({ data: channelTemplates });
}
