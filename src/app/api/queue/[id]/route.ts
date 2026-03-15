import { NextResponse } from "next/server";

export async function PUT() {
  return NextResponse.json({ success: true, message: "承認ステータスを更新しました" });
}
