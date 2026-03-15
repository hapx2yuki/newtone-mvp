"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  ClipboardCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import type { DashboardKPI, TrendDataPoint, ChannelDistribution, ActivityItem } from "@/lib/types";

interface DashboardData {
  kpis: DashboardKPI;
  trends: TrendDataPoint[];
  channelDistribution: ChannelDistribution[];
  recentActivity: ActivityItem[];
  sparklines: Record<string, number[]>;
}

const PIE_COLORS = ["hsl(220, 70%, 50%)", "hsl(160, 60%, 45%)", "hsl(30, 80%, 55%)"];

function SparklineChart({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Area type="monotone" dataKey="v" stroke={color} fill={color} fillOpacity={0.15} strokeWidth={1.5} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function KPICard({
  label,
  value,
  unit,
  trend,
  sparklineData,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  trend: number;
  sparklineData: number[];
  color: string;
}) {
  const isPositive = trend > 0;
  const isGoodTrend =
    label === "差し戻し率" || label === "平均レビュー時間"
      ? !isPositive
      : isPositive;
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold">{value}</span>
          <span className="text-sm text-muted-foreground">{unit}</span>
          <span className={`ml-auto flex items-center text-xs ${isGoodTrend ? "text-green-600" : "text-red-600"}`}>
            {isPositive ? <TrendingUp className="mr-0.5 size-3" /> : <TrendingDown className="mr-0.5 size-3" />}
            {Math.abs(trend)}
          </span>
        </div>
        <SparklineChart data={sparklineData} color={color} />
      </CardContent>
    </Card>
  );
}

function ActionBadge({ action }: { action: string }) {
  const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    submitted: { label: "提出", variant: "secondary" },
    approved: { label: "承認", variant: "default" },
    rejected: { label: "差し戻し", variant: "destructive" },
    comment: { label: "コメント", variant: "outline" },
  };
  const config = variants[action] ?? { label: action, variant: "outline" as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)}分前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}時間前`;
  return `${Math.floor(diff / 86400)}日前`;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [period, setPeriod] = useState("30");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/dashboard?period=${period}`);
      if (!res.ok) throw new Error("fetch failed");
      const json = await res.json();
      setData(json);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>
            ダッシュボードデータの取得に失敗しました。接続を確認してリトライしてください。
          </AlertDescription>
        </Alert>
        <Button variant="outline" onClick={fetchData}>リトライ</Button>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <Skeleton className="h-[120px] w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[100px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <Skeleton className="h-[300px] lg:col-span-3" />
          <Skeleton className="h-[300px] lg:col-span-2" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <Skeleton className="h-[250px] lg:col-span-3" />
          <Skeleton className="h-[250px] lg:col-span-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">ダッシュボード</h1>

      {/* Hero KPI */}
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="flex items-center gap-4 py-6">
          <div>
            <p className="text-sm font-medium text-muted-foreground">承認待ち件数</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold">{data.kpis.pending_count}</span>
              <span className="text-lg text-muted-foreground">件</span>
            </div>
          </div>
          <span className={`flex items-center text-sm ${data.kpis.pending_trend <= 0 ? "text-green-600" : "text-red-600"}`}>
            {data.kpis.pending_trend <= 0 ? <ArrowDown className="mr-1 size-4" /> : <ArrowUp className="mr-1 size-4" />}
            前日比 {Math.abs(data.kpis.pending_trend)}件
          </span>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard label="公開率" value={data.kpis.publish_rate} unit="%" trend={data.kpis.publish_rate_trend} sparklineData={data.sparklines.publish_rate} color="hsl(220, 70%, 50%)" />
        <KPICard label="平均レビュー時間" value={data.kpis.avg_review_hours} unit="時間" trend={data.kpis.avg_review_trend} sparklineData={data.sparklines.avg_review_hours} color="hsl(160, 60%, 45%)" />
        <KPICard label="SKUカバレッジ" value={data.kpis.sku_coverage} unit="%" trend={data.kpis.sku_coverage_trend} sparklineData={data.sparklines.sku_coverage} color="hsl(30, 80%, 55%)" />
        <KPICard label="差し戻し率" value={data.kpis.rejection_rate} unit="%" trend={data.kpis.rejection_rate_trend} sparklineData={data.sparklines.rejection_rate} color="hsl(340, 65%, 50%)" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3 hover:shadow-md transition-shadow">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">承認・公開トレンド</CardTitle>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7日</SelectItem>
                <SelectItem value="30">30日</SelectItem>
                <SelectItem value="90">90日</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.trends}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
                <Legend />
                <Line type="monotone" dataKey="approved_count" name="承認数" stroke="hsl(220, 70%, 50%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="published_count" name="公開数" stroke="hsl(160, 60%, 45%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-base">チャネル別構成比</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data.channelDistribution} dataKey="count" nameKey="channel" cx="50%" cy="50%" innerRadius="55%" outerRadius="80%" paddingAngle={3} label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                  {data.channelDistribution.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Activity + Quick Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-base">直近アクティビティ</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px]">
              <div className="space-y-4">
                {data.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback className="text-xs">{activity.actor_name.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{activity.actor_name}</span>
                        <ActionBadge action={activity.action} />
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">{activity.content_title}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{timeAgo(activity.acted_at)}</span>
                  </div>
                ))}
                {data.recentActivity.length === 0 && (
                  <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
                    <BarChart3 className="size-10" />
                    <p className="text-sm">まだデータがありません。最初のSKUをインポートしてコンテンツ生成を開始しましょう</p>
                    <Button asChild>
                      <Link href="/skus">SKUインポート</Link>
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-base">クイックアクション</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" asChild>
              <Link href="/content/new">
                <Sparkles className="mr-2 size-4" />
                新規コンテンツ生成
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/queue">
                <ClipboardCheck className="mr-2 size-4" />
                承認キューを確認
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
