"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertCircle, ArrowUpDown, CheckCircle2, Eye, MoreHorizontal, Search, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

interface QueueItem {
  id: string;
  content_item_id: string;
  assignee_name: string;
  queue_status: string;
  priority: string;
  submitted_at: string;
  content_title: string;
  content_channel: string;
  sku_name: string;
  sku_brand: string;
}

const statusLabels: Record<string, string> = {
  pending: "承認待ち", in_review: "レビュー中", approved: "承認済み", rejected: "差し戻し",
};
const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  in_review: "bg-blue-50 text-blue-700 border-blue-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};
const priorityLabels: Record<string, string> = {
  high: "高", normal: "通常", low: "低",
};
const priorityStyles: Record<string, string> = {
  high: "bg-red-50 text-red-700 border-red-200",
  normal: "bg-slate-50 text-slate-600 border-slate-200",
  low: "bg-slate-50 text-slate-500 border-slate-200",
};
const channelLabels: Record<string, string> = {
  rakuten: "楽天市場", amazon: "Amazon", own_ec: "自社EC",
};

export default function QueuePage() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [sortBy, setSortBy] = useState("submitted_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: String(perPage), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set("q", search);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (channelFilter !== "all") params.set("channel", channelFilter);
      if (priorityFilter !== "all") params.set("priority", priorityFilter);
      const res = await fetch(`/api/queue?${params}`);
      if (!res.ok) throw new Error("fetch failed");
      const json = await res.json();
      setItems(json.data);
      setTotal(json.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, perPage, search, statusFilter, channelFilter, priorityFilter, sortBy, sortOrder]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); }, 200);
    return () => clearTimeout(timer);
  }, [search]);

  const toggleSort = (col: string) => {
    if (sortBy === col) { setSortOrder(sortOrder === "desc" ? "asc" : "desc"); }
    else { setSortBy(col); setSortOrder("desc"); }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const toggleAll = () => {
    if (selected.size === items.length) setSelected(new Set());
    else setSelected(new Set(items.map((i) => i.id)));
  };

  const handleBulkApprove = () => {
    toast.success(`${selected.size}件のコンテンツを一括承認しました`);
    setSelected(new Set());
  };

  const handleBulkReject = () => {
    toast(`${selected.size}件のコンテンツを差し戻しました`);
    setSelected(new Set());
    setShowRejectDialog(false);
  };

  const activeFilters = [statusFilter, channelFilter, priorityFilter].filter((f) => f !== "all").length;
  const totalPages = Math.ceil(total / perPage);

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">承認キュー</h1>
        <Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>承認キューの読み込みに失敗しました。再度お試しください。</AlertDescription></Alert>
        <Button variant="outline" onClick={fetchData}>リトライ</Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">承認キュー</h1>
          <p className="text-sm text-muted-foreground mt-1">レビュー待ちコンテンツの管理</p>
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
              <Input
                placeholder="SKU名、タイトル、ブランドで検索..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36 h-9"><SelectValue placeholder="ステータス" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                <SelectItem value="pending">承認待ち</SelectItem>
                <SelectItem value="in_review">レビュー中</SelectItem>
                <SelectItem value="approved">承認済み</SelectItem>
                <SelectItem value="rejected">差し戻し</SelectItem>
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
            <Select value={priorityFilter} onValueChange={(v) => { setPriorityFilter(v); setPage(1); }}>
              <SelectTrigger className="w-28 h-9"><SelectValue placeholder="優先度" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                <SelectItem value="high">高</SelectItem>
                <SelectItem value="normal">通常</SelectItem>
                <SelectItem value="low">低</SelectItem>
              </SelectContent>
            </Select>
            {activeFilters > 0 && (
              <Button variant="ghost" size="sm" className="h-9 text-xs text-muted-foreground" onClick={() => { setStatusFilter("all"); setChannelFilter("all"); setPriorityFilter("all"); setPage(1); }}>
                <X className="mr-1 size-3" />
                フィルター解除
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <Card className="border-primary/20 bg-primary/5 shadow-sm">
          <CardContent className="py-2.5 px-4 flex items-center gap-3">
            <span className="text-sm font-medium">{selected.size}件選択中</span>
            <Button size="sm" className="h-8" onClick={handleBulkApprove}>一括承認</Button>
            <Button size="sm" className="h-8" variant="destructive" onClick={() => setShowRejectDialog(true)}>一括差し戻し</Button>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
      ) : items.length === 0 ? (
        <Card className="border-border/60 shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 py-20">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <CheckCircle2 className="size-8 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-medium">承認待ちのコンテンツはありません</p>
              <p className="text-xs text-muted-foreground">新しいコンテンツを生成しましょう</p>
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
                    <TableHead className="w-10"><Checkbox checked={selected.size === items.length && items.length > 0} onCheckedChange={toggleAll} /></TableHead>
                    <TableHead className="font-semibold text-xs">SKU名</TableHead>
                    <TableHead className="font-semibold text-xs">コンテンツタイトル</TableHead>
                    <TableHead className="font-semibold text-xs">チャネル</TableHead>
                    <TableHead className="font-semibold text-xs">ステータス</TableHead>
                    <TableHead className="font-semibold text-xs">優先度</TableHead>
                    <TableHead className="font-semibold text-xs">担当者</TableHead>
                    <TableHead className="font-semibold text-xs"><Button variant="ghost" size="sm" onClick={() => toggleSort("submitted_at")} className="gap-1 px-0 text-xs font-semibold">提出日<ArrowUpDown className="size-3" /></Button></TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell><Checkbox checked={selected.has(item.id)} onCheckedChange={() => toggleSelect(item.id)} /></TableCell>
                      <TableCell className="font-medium text-sm">{item.sku_name}</TableCell>
                      <TableCell><Link href={`/content/${item.content_item_id}`} className="text-primary hover:text-primary/80 hover:underline underline-offset-2 text-sm transition-colors">{item.content_title.length > 30 ? item.content_title.slice(0, 30) + "..." : item.content_title}</Link></TableCell>
                      <TableCell><Badge variant="outline" className="text-xs font-normal">{channelLabels[item.content_channel] ?? item.content_channel}</Badge></TableCell>
                      <TableCell><span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyles[item.queue_status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>{statusLabels[item.queue_status] ?? item.queue_status}</span></TableCell>
                      <TableCell><span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${priorityStyles[item.priority] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>{priorityLabels[item.priority] ?? item.priority}</span></TableCell>
                      <TableCell className="text-sm">{item.assignee_name}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{new Date(item.submitted_at).toLocaleDateString("ja-JP")}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild><Link href={`/content/${item.content_item_id}`}><Eye className="mr-2 size-3.5" />詳細表示</Link></DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => toast.success("コンテンツを承認しました")}>承認</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => toast("コンテンツを差し戻しました")}>差し戻し</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* Pagination */}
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

      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>一括差し戻しの確認</AlertDialogTitle>
            <AlertDialogDescription>選択した{selected.size}件のコンテンツを差し戻しますか？この操作は取り消せません。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkReject}>差し戻し</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
