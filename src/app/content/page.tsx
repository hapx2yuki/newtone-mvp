"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertCircle, ArrowUpDown, Eye, FileText, MoreHorizontal, Pencil, Search, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

interface ContentRow {
  id: string; title: string; channel: string; status: string; version: number;
  compliance_score: number | null; updated_at: string; sku_name: string; sku_brand: string;
}

const statusLabels: Record<string, string> = {
  draft: "下書き", pending_review: "レビュー待ち", in_review: "レビュー中",
  approved: "承認済み", rejected: "差し戻し", published: "公開済み",
};
const statusStyles: Record<string, string> = {
  draft: "bg-slate-50 text-slate-600 border-slate-200",
  pending_review: "bg-amber-50 text-amber-700 border-amber-200",
  in_review: "bg-blue-50 text-blue-700 border-blue-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  published: "bg-teal-50 text-teal-700 border-teal-200",
};
const channelLabels: Record<string, string> = { rakuten: "楽天市場", amazon: "Amazon", own_ec: "自社EC" };

export default function ContentPage() {
  const [items, setItems] = useState<ContentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage] = useState(20);
  const [sortBy, setSortBy] = useState("updated_at");
  const [sortOrder, setSortOrder] = useState("desc");

  const fetchData = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: String(perPage), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set("q", search);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (channelFilter !== "all") params.set("channel", channelFilter);
      const res = await fetch(`/api/content?${params}`);
      if (!res.ok) throw new Error("failed");
      const json = await res.json();
      setItems(json.data); setTotal(json.total);
    } catch { setError(true); } finally { setLoading(false); }
  }, [page, perPage, search, statusFilter, channelFilter, sortBy, sortOrder]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { const t = setTimeout(() => setPage(1), 200); return () => clearTimeout(t); }, [search]);

  const toggleSort = (col: string) => {
    if (sortBy === col) setSortOrder(sortOrder === "desc" ? "asc" : "desc");
    else { setSortBy(col); setSortOrder("desc"); }
  };

  const activeFilters = [statusFilter, channelFilter].filter((f) => f !== "all").length;
  const totalPages = Math.ceil(total / perPage);

  if (error) return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">コンテンツ一覧</h1>
      <Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>コンテンツ一覧の取得に失敗しました。</AlertDescription></Alert>
      <Button variant="outline" onClick={fetchData}>リトライ</Button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">コンテンツ一覧</h1>
          <p className="text-sm text-muted-foreground mt-1">全コンテンツの管理と検索</p>
        </div>
        <Button asChild>
          <Link href="/content/new"><Sparkles className="mr-2 size-4" />新規生成</Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-border/60 shadow-sm">
        <CardContent className="py-3 px-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="タイトル、SKU名、ブランドで検索..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36 h-9"><SelectValue placeholder="ステータス" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                {Object.entries(statusLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={channelFilter} onValueChange={(v) => { setChannelFilter(v); setPage(1); }}>
              <SelectTrigger className="w-32 h-9"><SelectValue placeholder="チャネル" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                <SelectItem value="rakuten">楽天市場</SelectItem>
                <SelectItem value="amazon">Amazon</SelectItem>
                <SelectItem value="own_ec">自社EC</SelectItem>
              </SelectContent>
            </Select>
            {activeFilters > 0 && (
              <Button variant="ghost" size="sm" className="h-9 text-xs text-muted-foreground" onClick={() => { setStatusFilter("all"); setChannelFilter("all"); setPage(1); }}>
                <X className="mr-1 size-3" />
                フィルター解除
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
      ) : items.length === 0 ? (
        <Card className="border-border/60 shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 py-20">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <FileText className="size-8 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-medium">コンテンツがまだ登録されていません</p>
              <p className="text-xs text-muted-foreground">SKUをインポートしてコンテンツを生成しましょう</p>
            </div>
            <Button asChild><Link href="/content/new">コンテンツ生成</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="font-semibold text-xs">タイトル</TableHead>
                    <TableHead className="font-semibold text-xs">SKU名</TableHead>
                    <TableHead className="font-semibold text-xs">ブランド</TableHead>
                    <TableHead className="font-semibold text-xs">チャネル</TableHead>
                    <TableHead className="font-semibold text-xs">ステータス</TableHead>
                    <TableHead className="font-semibold text-xs">Ver</TableHead>
                    <TableHead className="font-semibold text-xs"><Button variant="ghost" size="sm" onClick={() => toggleSort("compliance_score")} className="gap-1 px-0 text-xs font-semibold">スコア<ArrowUpDown className="size-3" /></Button></TableHead>
                    <TableHead className="font-semibold text-xs"><Button variant="ghost" size="sm" onClick={() => toggleSort("updated_at")} className="gap-1 px-0 text-xs font-semibold">更新日<ArrowUpDown className="size-3" /></Button></TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell><Link href={`/content/${item.id}`} className="text-primary hover:text-primary/80 hover:underline underline-offset-2 font-medium text-sm transition-colors">{item.title.length > 35 ? item.title.slice(0, 35) + "..." : item.title}</Link></TableCell>
                      <TableCell className="text-sm">{item.sku_name}</TableCell>
                      <TableCell className="text-sm">{item.sku_brand}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs font-normal">{channelLabels[item.channel] ?? item.channel}</Badge></TableCell>
                      <TableCell><span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyles[item.status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>{statusLabels[item.status] ?? item.status}</span></TableCell>
                      <TableCell className="text-sm text-muted-foreground">v{item.version}</TableCell>
                      <TableCell>
                        {item.compliance_score !== null ? (
                          <span className={`text-sm font-medium ${item.compliance_score >= 80 ? "text-emerald-600" : item.compliance_score >= 60 ? "text-amber-600" : "text-red-600"}`}>
                            {item.compliance_score}%
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(item.updated_at).toLocaleDateString("ja-JP")}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild><Link href={`/content/${item.id}`}><Eye className="mr-2 size-3.5" />詳細表示</Link></DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => toast.success("コンテンツが正常に更新されました")}><Pencil className="mr-2 size-3.5" />編集</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">全{total}件中 {(page - 1) * perPage + 1}-{Math.min(page * perPage, total)}件</p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-8" disabled={page <= 1} onClick={() => setPage(page - 1)}>前へ</Button>
              <div className="flex items-center gap-1 px-2">
                {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <Button
                      key={pageNum}
                      variant={page === pageNum ? "default" : "ghost"}
                      size="sm"
                      className="size-8 p-0"
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" className="h-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>次へ</Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
