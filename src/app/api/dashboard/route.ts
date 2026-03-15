import { NextResponse } from "next/server";
import { getDashboardKPIs, getRecentActivity, getChannelDistribution, generateTrendData, getSparklineData } from "@/lib/seed-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") ?? "30";
  const days = parseInt(period, 10);

  const kpis = getDashboardKPIs();
  const trends = generateTrendData(days);
  const channelDistribution = getChannelDistribution();
  const recentActivity = getRecentActivity();
  const sparklines = {
    publish_rate: getSparklineData("publish_rate"),
    avg_review_hours: getSparklineData("avg_review_hours"),
    sku_coverage: getSparklineData("sku_coverage"),
    rejection_rate: getSparklineData("rejection_rate"),
  };

  return NextResponse.json({
    kpis,
    trends,
    channelDistribution,
    recentActivity,
    sparklines,
  });
}
