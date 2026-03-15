"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AlertCircle, ArrowUpDown, MoreHorizontal, PackageSearch, Search, Sparkles, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import type { SKU } from "@/lib/types";

export default function SKUPage() {
  const [items, setItems] = useState<SKU[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage] = useState(20);
  const [sortBy, setSortBy] = useState("updated_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: String(perPage), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set("q", search);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      if (brandFilter !== "all") params.set("brand", brandFilter);
      const res = await fetch(`/api/skus?${params}`);
      if (!res.ok) throw new Error("failed");
      const json = await res.json();
      setItems(json.data); setTotal(json.total);
    } catch { setError(true); } finally { setLoading(false); }
  }, [page, perPage, search, categoryFilter, brandFilter, sortBy, sortOrder]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { const t = setTimeout(() => setPage(1), 200); return () => clearTimeout(t); }, [search]);

  const toggleSort = (col: string) => {
    if (sortBy === col) setSortOrder(sortOrder === "desc" ? "asc" : "desc");
    else { setSortBy(col); setSortOrder("desc"); }
  };

  const activeFilters = [categoryFilter, brandFilter].filter((f) => f !== "all").length;
  const totalPages = Math.ceil(total / perPage);

  if (error) return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">SKU管理</h1>
      <Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>SKU一覧の取得に失敗しました。</AlertDescription></Alert>
      <Button variant="outline" onClick={fetchData}>リトライ</Button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">SKU管理</h1>
          <p className="text-sm text-muted-foreground mt-1">商品SKUの登録と管理</p>
        </div>
        <Button onClick={() => setShowImportDialog(true)}><Upload className="mr-2 size-4" />CSVインポート</Button>
      </div>

      {/* Filters */}
      <Card className="border-border/60 shadow-sm">
        <CardContent className="py-3 px-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="SKUコード、商品名、ブランドで検索..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
            </div>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36 h-9"><SelectValue placeholder="カテゴリ" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                <SelectItem value="ファッション">ファッション</SelectItem>
                <SelectItem value="ビューティー">ビューティー</SelectItem>
                <SelectItem value="ホームグッズ">ホームグッズ</SelectItem>
              </SelectContent>
            </Select>
            <Select value={brandFilter} onValueChange={(v) => { setBrandFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36 h-9"><SelectValue placeholder="ブランド" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                <SelectItem value="Sandro">Sandro</SelectItem>
                <SelectItem value="Maje">Maje</SelectItem>
                <SelectItem value="Claudie Pierlot">Claudie Pierlot</SelectItem>
                <SelectItem value="Diptyque">Diptyque</SelectItem>
                <SelectItem value="La Redoute">La Redoute</SelectItem>
              </SelectContent>
            </Select>
            {activeFilters > 0 && (
              <Button variant="ghost" size="sm" className="h-9 text-xs text-muted-foreground" onClick={() => { setCategoryFilter("all"); setBrandFilter("all"); setPage(1); }}>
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
              <PackageSearch className="size-8 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-medium">SKUがまだ登録されていません</p>
              <p className="text-xs text-muted-foreground">CSVファイルをインポートして商品情報を取り込みましょう</p>
            </div>
            <Button onClick={() => setShowImportDialog(true)}>CSVインポート</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="font-semibold text-xs">SKUコード</TableHead>
                    <TableHead className="font-semibold text-xs"><Button variant="ghost" size="sm" onClick={() => toggleSort("product_name")} className="gap-1 px-0 text-xs font-semibold">商品名<ArrowUpDown className="size-3" /></Button></TableHead>
                    <TableHead className="font-semibold text-xs">カテゴリ</TableHead>
                    <TableHead className="font-semibold text-xs">ブランド</TableHead>
                    <TableHead className="font-semibold text-xs"><Button variant="ghost" size="sm" onClick={() => toggleSort("completeness_score")} className="gap-1 px-0 text-xs font-semibold">完全性<ArrowUpDown className="size-3" /></Button></TableHead>
                    <TableHead className="font-semibold text-xs">欠損属性</TableHead>
                    <TableHead className="font-semibold text-xs">ステータス</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((sku) => (
                    <TableRow key={sku.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="font-mono text-xs text-muted-foreground">{sku.sku_code}</TableCell>
                      <TableCell className="font-medium text-sm">{sku.product_name}</TableCell>
                      <TableCell className="text-sm">{sku.category}</TableCell>
                      <TableCell className="text-sm">{sku.brand}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[130px]">
                          <Progress
                            value={sku.completeness_score}
                            className="h-2 flex-1"
                          />
                          <span className={`text-xs font-medium w-10 text-right ${sku.completeness_score >= 80 ? "text-emerald-600" : sku.completeness_score >= 60 ? "text-amber-600" : "text-red-600"}`}>
                            {sku.completeness_score}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {sku.missing_attributes.map((a) => (
                            <span key={a} className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">{a}</span>
                          ))}
                          {sku.missing_attributes.length === 0 && <span className="text-xs text-emerald-600 font-medium">完全</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${sku.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                          {sku.status === "active" ? "有効" : "無効"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild><Link href="/content/new"><Sparkles className="mr-2 size-3.5" />コンテンツ生成</Link></DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => { setDeleteTarget(sku.id); setShowDeleteDialog(true); }}><Trash2 className="mr-2 size-3.5" />削除</DropdownMenuItem>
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
                    <Button key={pageNum} variant={page === pageNum ? "default" : "ghost"} size="sm" className="size-8 p-0" onClick={() => setPage(pageNum)}>{pageNum}</Button>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" className="h-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>次へ</Button>
            </div>
          </div>
        </>
      )}

      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>CSVインポート</DialogTitle><DialogDescription>CSVファイルを選択してSKUデータをインポートします。</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
              <Upload className="size-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium">クリックしてCSVを選択</p>
              <p className="text-xs text-muted-foreground mt-1">またはドラッグ&ドロップ</p>
              <Input type="file" accept=".csv" className="mt-3" />
            </div>
            <Button className="w-full" onClick={() => { setShowImportDialog(false); toast.success("CSVインポートが完了しました。15件のSKUを追加しました。"); }}>インポート開始</Button>
          </div>
        </DialogContent>
      </Dialog>
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>SKU削除の確認</AlertDialogTitle><AlertDialogDescription>このSKUを削除しますか？関連するコンテンツも削除されます。この操作は取り消せません。</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>キャンセル</AlertDialogCancel><AlertDialogAction onClick={() => { setShowDeleteDialog(false); setDeleteTarget(null); toast("SKUを削除しました"); }}>削除</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
