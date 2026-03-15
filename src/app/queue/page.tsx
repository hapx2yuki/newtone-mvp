"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertCircle, ArrowUpDown, CheckCircle2, MoreHorizontal, Sparkles } from "lucide-react";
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
const statusVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary", in_review: "outline", approved: "default", rejected: "destructive",
};
const priorityLabels: Record<string, string> = {
  high: "高", normal: "通常", low: "低",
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

  const totalPages = Math.ceil(total / perPage);

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">承認キュー</h1>
        <Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>承認キューの読み込みに失敗しました。再度お試しください。</AlertDescription></Alert>
        <Button variant="outline" onClick={fetchData}>リトライ</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">承認キュー</h1>
        <Button asChild><Link href="/content/new"><Sparkles className="mr-2 size-4" />新規生成</Link></Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Input placeholder="SKU名、タイトル、ブランドで検索..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-64" />
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-36"><SelectValue placeholder="ステータス" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべて</SelectItem>
            <SelectItem value="pending">承認待ち</SelectItem>
            <SelectItem value="in_review">レビュー中</SelectItem>
            <SelectItem value="approved">承認済み</SelectItem>
            <SelectItem value="rejected">差し戻し</SelectItem>
          </SelectContent>
        </Select>
        <Select value={channelFilter} onValueChange={(v) => { setChannelFilter(v); setPage(1); }}>
          <SelectTrigger className="w-32"><SelectValue placeholder="チャネル" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべて</SelectItem>
            <SelectItem value="rakuten">楽天市場</SelectItem>
            <SelectItem value="amazon">Amazon</SelectItem>
            <SelectItem value="own_ec">自社EC</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={(v) => { setPriorityFilter(v); setPage(1); }}>
          <SelectTrigger className="w-28"><SelectValue placeholder="優先度" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべて</SelectItem>
            <SelectItem value="high">高</SelectItem>
            <SelectItem value="normal">通常</SelectItem>
            <SelectItem value="low">低</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{selected.size}件選択中</span>
          <Button size="sm" onClick={handleBulkApprove}>一括承認</Button>
          <Button size="sm" variant="destructive" onClick={() => setShowRejectDialog(true)}>一括差し戻し</Button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
          <CheckCircle2 className="size-12" />
          <p className="text-sm">承認待ちのコンテンツはありません。新しいコンテンツを生成しましょう</p>
          <Button asChild><Link href="/content/new">コンテンツ生成</Link></Button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10"><Checkbox checked={selected.size === items.length && items.length > 0} onCheckedChange={toggleAll} /></TableHead>
                  <TableHead>SKU名</TableHead>
                  <TableHead>コンテンツタイトル</TableHead>
                  <TableHead>チャネル</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead>優先度</TableHead>
                  <TableHead>担当者</TableHead>
                  <TableHead><Button variant="ghost" size="sm" onClick={() => toggleSort("submitted_at")} className="gap-1 px-0">提出日<ArrowUpDown className="size-3" /></Button></TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/50">
                    <TableCell><Checkbox checked={selected.has(item.id)} onCheckedChange={() => toggleSelect(item.id)} /></TableCell>
                    <TableCell className="font-medium">{item.sku_name}</TableCell>
                    <TableCell><Link href={`/content/${item.content_item_id}`} className="text-primary hover:underline">{item.content_title.length > 30 ? item.content_title.slice(0, 30) + "..." : item.content_title}</Link></TableCell>
                    <TableCell><Badge variant="outline">{channelLabels[item.content_channel] ?? item.content_channel}</Badge></TableCell>
                    <TableCell><Badge variant={statusVariants[item.queue_status] ?? "secondary"}>{statusLabels[item.queue_status] ?? item.queue_status}</Badge></TableCell>
                    <TableCell><Badge variant={item.priority === "high" ? "destructive" : item.priority === "low" ? "outline" : "secondary"}>{priorityLabels[item.priority] ?? item.priority}</Badge></TableCell>
                    <TableCell>{item.assignee_name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{new Date(item.submitted_at).toLocaleDateString("ja-JP")}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link href={`/content/${item.content_item_id}`}>詳細表示</Link></DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast.success("コンテンツを承認しました")}>承認</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast("コンテンツを差し戻しました")}>差し戻し</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">全{total}件中 {(page - 1) * perPage + 1}-{Math.min(page * perPage, total)}件</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>前へ</Button>
              <span className="text-sm">{page} / {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>次へ</Button>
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
