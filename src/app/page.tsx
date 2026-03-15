"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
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
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  FileText,
  Package,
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

const PIE_COLORS = [
  "oklch(0.55 0.16 255)",
  "oklch(0.65 0.18 165)",
  "oklch(0.65 0.15 35)",
];

const KPI_CONFIGS = [
  { key: "publish_rate", label: "公開率", unit: "%", trendKey: "publish_rate_trend", sparkKey: "publish_rate", color: "oklch(0.55 0.16 255)", invertTrend: false, icon: FileText },
  { key: "avg_review_hours", label: "平均レビュー時間", unit: "時間", trendKey: "avg_review_trend", sparkKey: "avg_review_hours", color: "oklch(0.65 0.18 165)", invertTrend: true, icon: ClipboardCheck },
  { key: "sku_coverage", label: "SKUカバレッジ", unit: "%", trendKey: "sku_coverage_trend", sparkKey: "sku_coverage", color: "oklch(0.65 0.15 35)", invertTrend: false, icon: Package },
  { key: "rejection_rate", label: "差し戻し率", unit: "%", trendKey: "rejection_rate_trend", sparkKey: "rejection_rate", color: "oklch(0.60 0.2 310)", invertTrend: true, icon: BarChart3 },
];

function SparklineChart({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={48}>
      <AreaChart data={chartData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`spark-${color.replace(/[^a-z0-9]/g, "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          fill={`url(#spark-${color.replace(/[^a-z0-9]/g, "")})`}
          strokeWidth={2}
          dot={false}
        />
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
  invertTrend,
  icon: Icon,
}: {
  label: string;
  value: number;
  unit: string;
  trend: number;
  sparklineData: number[];
  color: string;
  invertTrend: boolean;
  icon: React.ComponentType<{ className?: string }>;
}) {
  const isPositive = trend > 0;
  const isGoodTrend = invertTrend ? !isPositive : isPositive;
  return (
    <Card className="group relative overflow-hidden border-border/60 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="absolute top-0 left-0 w-full h-0.5" style={{ backgroundColor: color }} />
      <CardContent className="pt-5 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg" style={{ backgroundColor: `color-mix(in oklch, ${color} 12%, transparent)` }}>
              <span style={{ color }}><Icon className="size-4" /></span>
            </div>
            <span className="text-sm font-medium text-muted-foreground">{label}</span>
          </div>
          <div className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${isGoodTrend ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
            {isPositive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {Math.abs(trend)}{unit === "%" ? "pt" : ""}
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold tracking-tight">{value}</span>
          <span className="text-sm font-medium text-muted-foreground">{unit}</span>
        </div>
        <SparklineChart data={sparklineData} color={color} />
      </CardContent>
    </Card>
  );
}

function ActionBadge({ action }: { action: string }) {
  const variants: Record<string, { label: string; className: string }> = {
    submitted: { label: "提出", className: "bg-blue-50 text-blue-700 border-blue-200" },
    approved: { label: "承認", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    rejected: { label: "差し戻し", className: "bg-red-50 text-red-700 border-red-200" },
    comment: { label: "コメント", className: "bg-slate-50 text-slate-700 border-slate-200" },
  };
  const config = variants[action] ?? { label: action, className: "bg-slate-50 text-slate-700 border-slate-200" };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${config.className}`}>
      {config.label}
    </span>
  );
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
        <h1 className="text-2xl font-bold tracking-tight">ダッシュボード</h1>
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
        <h1 className="text-2xl font-bold tracking-tight">ダッシュボード</h1>
        <Skeleton className="h-[140px] w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[160px] rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <Skeleton className="h-[340px] lg:col-span-3 rounded-xl" />
          <Skeleton className="h-[340px] lg:col-span-2 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">ダッシュボード</h1>
          <p className="text-sm text-muted-foreground mt-1">コンテンツパイプラインの全体像</p>
        </div>
        <Button asChild>
          <Link href="/content/new">
            <Sparkles className="mr-2 size-4" />
            新規コンテンツ生成
          </Link>
        </Button>
      </div>

      {/* Hero KPI */}
      <Card className="relative overflow-hidden border-0 gradient-hero text-white shadow-lg">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_oklch(1_0_0_/_0.08),_transparent_60%)]" />
        <CardContent className="relative flex items-center justify-between py-8 px-8">
          <div className="space-y-1">
            <p className="text-sm font-medium text-white/80">承認待ち件数</p>
            <div className="flex items-baseline gap-3">
              <span className="text-6xl font-bold tracking-tight">{data.kpis.pending_count}</span>
              <span className="text-xl font-medium text-white/70">件</span>
            </div>
            <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${data.kpis.pending_trend <= 0 ? "text-emerald-300" : "text-red-300"}`}>
              {data.kpis.pending_trend <= 0 ? <ArrowDown className="size-4" /> : <ArrowUp className="size-4" />}
              前日比 {Math.abs(data.kpis.pending_trend)}件
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <Button variant="secondary" size="sm" className="bg-white/15 text-white border-white/20 hover:bg-white/25 backdrop-blur-sm" asChild>
              <Link href="/queue">
                <ClipboardCheck className="mr-1.5 size-3.5" />
                キューを確認
                <ArrowRight className="ml-1.5 size-3.5" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_CONFIGS.map((config) => (
          <KPICard
            key={config.key}
            label={config.label}
            value={data.kpis[config.key as keyof DashboardKPI] as number}
            unit={config.unit}
            trend={data.kpis[config.trendKey as keyof DashboardKPI] as number}
            sparklineData={data.sparklines[config.sparkKey]}
            color={config.color}
            invertTrend={config.invertTrend}
            icon={config.icon}
          />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3 border-border/60 shadow-sm">
          <CardHeader className="flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">承認・公開トレンド</CardTitle>
              <CardDescription className="text-xs mt-0.5">期間内の承認数と公開数の推移</CardDescription>
            </div>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-24 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7日</SelectItem>
                <SelectItem value="30">30日</SelectItem>
                <SelectItem value="90">90日</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data.trends}>
                <defs>
                  <linearGradient id="gradApproved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.55 0.16 255)" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="oklch(0.55 0.16 255)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradPublished" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.65 0.18 165)" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="oklch(0.65 0.18 165)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 250)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "oklch(0.52 0.02 250)" }}
                  tickLine={false}
                  axisLine={{ stroke: "oklch(0.9 0.01 250)" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "oklch(0.52 0.02 250)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    fontSize: "12px",
                    border: "1px solid oklch(0.9 0.01 250)",
                    boxShadow: "0 4px 12px oklch(0 0 0 / 0.08)",
                    backgroundColor: "white",
                  }}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Area type="monotone" dataKey="approved_count" name="承認数" stroke="oklch(0.55 0.16 255)" fill="url(#gradApproved)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, strokeWidth: 2, fill: "white" }} />
                <Area type="monotone" dataKey="published_count" name="公開数" stroke="oklch(0.65 0.18 165)" fill="url(#gradPublished)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, strokeWidth: 2, fill: "white" }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 border-border/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">チャネル別構成比</CardTitle>
            <CardDescription className="text-xs mt-0.5">販売チャネルごとのコンテンツ分布</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.channelDistribution}
                  dataKey="count"
                  nameKey="channel"
                  cx="50%"
                  cy="50%"
                  innerRadius="52%"
                  outerRadius="82%"
                  paddingAngle={4}
                  cornerRadius={4}
                  label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                  stroke="none"
                >
                  {data.channelDistribution.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    fontSize: "12px",
                    border: "1px solid oklch(0.9 0.01 250)",
                    boxShadow: "0 4px 12px oklch(0 0 0 / 0.08)",
                    backgroundColor: "white",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Activity + Quick Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3 border-border/60 shadow-sm">
          <CardHeader className="flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">直近アクティビティ</CardTitle>
              <CardDescription className="text-xs mt-0.5">チーム全体のアクション履歴</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground" asChild>
              <Link href="/queue">
                すべて表示
                <ArrowRight className="ml-1 size-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            <ScrollArea className="h-[260px]">
              <div className="space-y-1">
                {data.recentActivity.map((activity, index) => (
                  <div key={activity.id}>
                    <div className="flex items-start gap-3 py-2.5 px-1 rounded-lg hover:bg-muted/40 transition-colors">
                      <Avatar className="size-8 mt-0.5 border border-border/60">
                        <AvatarFallback className="bg-primary/8 text-primary text-[10px] font-semibold">{activity.actor_name.slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{activity.actor_name}</span>
                          <ActionBadge action={activity.action} />
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">{activity.content_title}</p>
                      </div>
                      <span className="text-[11px] text-muted-foreground whitespace-nowrap mt-0.5">{timeAgo(activity.acted_at)}</span>
                    </div>
                    {index < data.recentActivity.length - 1 && <Separator className="opacity-50" />}
                  </div>
                ))}
                {data.recentActivity.length === 0 && (
                  <div className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
                    <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                      <BarChart3 className="size-7" />
                    </div>
                    <p className="text-sm">まだデータがありません</p>
                    <p className="text-xs text-muted-foreground">最初のSKUをインポートしてコンテンツ生成を開始しましょう</p>
                    <Button asChild size="sm">
                      <Link href="/skus">SKUインポート</Link>
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 border-border/60 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">クイックアクション</CardTitle>
            <CardDescription className="text-xs mt-0.5">よく使う操作へのショートカット</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button className="w-full justify-start h-11 shadow-sm" asChild>
              <Link href="/content/new">
                <Sparkles className="mr-2.5 size-4" />
                <div className="flex flex-col items-start">
                  <span className="text-sm">新規コンテンツ生成</span>
                </div>
                <ArrowRight className="ml-auto size-4 opacity-50" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-11" asChild>
              <Link href="/queue">
                <ClipboardCheck className="mr-2.5 size-4" />
                <div className="flex flex-col items-start">
                  <span className="text-sm">承認キューを確認</span>
                </div>
                <ArrowRight className="ml-auto size-4 opacity-50" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-11" asChild>
              <Link href="/content">
                <FileText className="mr-2.5 size-4" />
                <div className="flex flex-col items-start">
                  <span className="text-sm">コンテンツ一覧</span>
                </div>
                <ArrowRight className="ml-auto size-4 opacity-50" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-11" asChild>
              <Link href="/skus">
                <Package className="mr-2.5 size-4" />
                <div className="flex flex-col items-start">
                  <span className="text-sm">SKU管理</span>
                </div>
                <ArrowRight className="ml-auto size-4 opacity-50" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
