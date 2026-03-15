"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AlertCircle, ArrowUpDown, MoreHorizontal, PackageSearch, Upload } from "lucide-react";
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

  const totalPages = Math.ceil(total / perPage);

  if (error) return (<div className="space-y-4"><h1 className="text-2xl font-bold">SKU管理</h1><Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>SKU一覧の取得に失敗しました。</AlertDescription></Alert><Button variant="outline" onClick={fetchData}>リトライ</Button></div>);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">SKU管理</h1><Button onClick={() => setShowImportDialog(true)}><Upload className="mr-2 size-4" />CSVインポート</Button></div>
      <div className="flex flex-wrap items-center gap-3">
        <Input placeholder="SKUコード、商品名、ブランドで検索..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-64" />
        <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1); }}><SelectTrigger className="w-36"><SelectValue placeholder="カテゴリ" /></SelectTrigger><SelectContent><SelectItem value="all">すべて</SelectItem><SelectItem value="ファッション">ファッション</SelectItem><SelectItem value="ビューティー">ビューティー</SelectItem><SelectItem value="ホームグッズ">ホームグッズ</SelectItem></SelectContent></Select>
        <Select value={brandFilter} onValueChange={(v) => { setBrandFilter(v); setPage(1); }}><SelectTrigger className="w-36"><SelectValue placeholder="ブランド" /></SelectTrigger><SelectContent><SelectItem value="all">すべて</SelectItem><SelectItem value="Sandro">Sandro</SelectItem><SelectItem value="Maje">Maje</SelectItem><SelectItem value="Claudie Pierlot">Claudie Pierlot</SelectItem><SelectItem value="Diptyque">Diptyque</SelectItem><SelectItem value="La Redoute">La Redoute</SelectItem></SelectContent></Select>
      </div>
      {loading ? (
        <div className="space-y-2">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground"><PackageSearch className="size-12" /><p className="text-sm">SKUがまだ登録されていません。CSVファイルをインポートして商品情報を取り込みましょう</p><Button onClick={() => setShowImportDialog(true)}>CSVインポート</Button></div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                <TableHead>SKUコード</TableHead>
                <TableHead><Button variant="ghost" size="sm" onClick={() => toggleSort("product_name")} className="gap-1 px-0">商品名<ArrowUpDown className="size-3" /></Button></TableHead>
                <TableHead>カテゴリ</TableHead><TableHead>ブランド</TableHead>
                <TableHead><Button variant="ghost" size="sm" onClick={() => toggleSort("completeness_score")} className="gap-1 px-0">完全性<ArrowUpDown className="size-3" /></Button></TableHead>
                <TableHead>欠損属性</TableHead><TableHead>ステータス</TableHead><TableHead className="w-10" />
              </TableRow></TableHeader>
              <TableBody>
                {items.map((sku) => (
                  <TableRow key={sku.id} className="hover:bg-muted/50">
                    <TableCell className="font-mono text-xs">{sku.sku_code}</TableCell>
                    <TableCell className="font-medium">{sku.product_name}</TableCell>
                    <TableCell>{sku.category}</TableCell>
                    <TableCell>{sku.brand}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 min-w-[120px]">
                        <Progress value={sku.completeness_score} className="h-2 flex-1" />
                        <span className="text-xs text-muted-foreground w-10">{sku.completeness_score}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">{sku.missing_attributes.map((a) => <Badge key={a} variant="secondary" className="text-xs">{a}</Badge>)}{sku.missing_attributes.length === 0 && <span className="text-xs text-muted-foreground">なし</span>}</div>
                    </TableCell>
                    <TableCell><Badge variant={sku.status === "active" ? "default" : "secondary"}>{sku.status === "active" ? "有効" : "無効"}</Badge></TableCell>
                    <TableCell>
                      <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link href={`/content/new`}>コンテンツ生成</Link></DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => { setDeleteTarget(sku.id); setShowDeleteDialog(true); }}>削除</DropdownMenuItem>
                        </DropdownMenuContent>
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
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>CSVインポート</DialogTitle><DialogDescription>CSVファイルを選択してSKUデータをインポートします。</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <Input type="file" accept=".csv" />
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
