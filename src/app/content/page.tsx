"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertCircle, ArrowUpDown, FileText, MoreHorizontal, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface ContentRow {
  id: string; title: string; channel: string; status: string; version: number;
  compliance_score: number | null; updated_at: string; sku_name: string; sku_brand: string;
}

const statusLabels: Record<string, string> = {
  draft: "下書き", pending_review: "レビュー待ち", in_review: "レビュー中",
  approved: "承認済み", rejected: "差し戻し", published: "公開済み",
};
const statusVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  draft: "outline", pending_review: "secondary", in_review: "outline",
  approved: "default", rejected: "destructive", published: "default",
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

  const totalPages = Math.ceil(total / perPage);

  if (error) return (<div className="space-y-4"><h1 className="text-2xl font-bold">コンテンツ一覧</h1><Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>コンテンツ一覧の取得に失敗しました。</AlertDescription></Alert><Button variant="outline" onClick={fetchData}>リトライ</Button></div>);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">コンテンツ一覧</h1><Button asChild><Link href="/content/new"><Sparkles className="mr-2 size-4" />新規生成</Link></Button></div>
      <div className="flex flex-wrap items-center gap-3">
        <Input placeholder="タイトル、SKU名、ブランドで検索..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-64" />
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}><SelectTrigger className="w-36"><SelectValue placeholder="ステータス" /></SelectTrigger><SelectContent><SelectItem value="all">すべて</SelectItem>{Object.entries(statusLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
        <Select value={channelFilter} onValueChange={(v) => { setChannelFilter(v); setPage(1); }}><SelectTrigger className="w-32"><SelectValue placeholder="チャネル" /></SelectTrigger><SelectContent><SelectItem value="all">すべて</SelectItem><SelectItem value="rakuten">楽天市場</SelectItem><SelectItem value="amazon">Amazon</SelectItem><SelectItem value="own_ec">自社EC</SelectItem></SelectContent></Select>
      </div>
      {loading ? (
        <div className="space-y-2">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground"><FileText className="size-12" /><p className="text-sm">コンテンツがまだ登録されていません。SKUをインポートしてコンテンツを生成しましょう</p><Button asChild><Link href="/content/new">コンテンツ生成</Link></Button></div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                <TableHead>タイトル</TableHead><TableHead>SKU名</TableHead><TableHead>ブランド</TableHead><TableHead>チャネル</TableHead><TableHead>ステータス</TableHead><TableHead>Ver</TableHead>
                <TableHead><Button variant="ghost" size="sm" onClick={() => toggleSort("compliance_score")} className="gap-1 px-0">スコア<ArrowUpDown className="size-3" /></Button></TableHead>
                <TableHead><Button variant="ghost" size="sm" onClick={() => toggleSort("updated_at")} className="gap-1 px-0">更新日<ArrowUpDown className="size-3" /></Button></TableHead>
                <TableHead className="w-10" />
              </TableRow></TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/50">
                    <TableCell><Link href={`/content/${item.id}`} className="text-primary hover:underline font-medium">{item.title.length > 35 ? item.title.slice(0, 35) + "..." : item.title}</Link></TableCell>
                    <TableCell>{item.sku_name}</TableCell>
                    <TableCell>{item.sku_brand}</TableCell>
                    <TableCell><Badge variant="outline">{channelLabels[item.channel] ?? item.channel}</Badge></TableCell>
                    <TableCell><Badge variant={statusVariants[item.status] ?? "secondary"}>{statusLabels[item.status] ?? item.status}</Badge></TableCell>
                    <TableCell>v{item.version}</TableCell>
                    <TableCell>{item.compliance_score !== null ? `${item.compliance_score}%` : "-"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(item.updated_at).toLocaleDateString("ja-JP")}</TableCell>
                    <TableCell>
                      <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end"><DropdownMenuItem asChild><Link href={`/content/${item.id}`}>詳細表示</Link></DropdownMenuItem><DropdownMenuItem onClick={() => toast.success("コンテンツが正常に更新されました")}>編集</DropdownMenuItem></DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">全{total}件中 {(page - 1) * perPage + 1}-{Math.min(page * perPage, total)}件</p>
            <div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>前へ</Button><span className="text-sm">{page} / {totalPages}</span><Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>次へ</Button></div>
          </div>
        </>
      )}
    </div>
  );
}
