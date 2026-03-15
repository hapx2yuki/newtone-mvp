"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { BrandRule } from "@/lib/types";

export default function BrandRulesPage() {
  const [rules, setRules] = useState<BrandRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const res = await fetch("/api/brand-rules");
      if (!res.ok) throw new Error("failed");
      const json = await res.json();
      setRules(json.data);
    } catch { setError(true); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleToggle = (id: string) => {
    setRules((prev) => prev.map((r) => r.id === id ? { ...r, is_active: !r.is_active } : r));
    const rule = rules.find((r) => r.id === id);
    toast.success(rule?.is_active ? "ルールを無効にしました" : "ルールを有効にしました");
  };

  if (error) return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">ブランドルール管理</h1>
      <Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>ブランドルールの取得に失敗しました。</AlertDescription></Alert>
      <Button variant="outline" onClick={fetchData}>リトライ</Button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">ブランドルール管理</h1>
          <p className="text-sm text-muted-foreground mt-1">AI生成の品質を制御するルール設定</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}><Plus className="mr-2 size-4" />ルール作成</Button>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}</div>
      ) : rules.length === 0 ? (
        <Card className="border-border/60 shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 py-20">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <ShieldCheck className="size-8 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-medium">ブランドルールがまだ設定されていません</p>
              <p className="text-xs text-muted-foreground">最初のルールを作成してAI生成の品質を向上させましょう</p>
            </div>
            <Button onClick={() => setShowCreateDialog(true)}>ルール作成</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rules.map((rule) => (
            <Card key={rule.id} className={`border-border/60 shadow-sm transition-all duration-200 hover:shadow-md ${!rule.is_active ? "opacity-60" : ""}`}>
              <CardHeader className="flex-row items-start justify-between gap-2 pb-3">
                <div className="space-y-1.5">
                  <CardTitle className="text-base font-semibold">{rule.rule_name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[11px]">{rule.brand}</Badge>
                    {rule.category_scope && <Badge variant="outline" className="text-[11px]">{rule.category_scope}</Badge>}
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${rule.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-500"}`}>
                      {rule.is_active ? "有効" : "無効"}
                    </span>
                  </div>
                </div>
                <Switch checked={rule.is_active} onCheckedChange={() => handleToggle(rule.id)} />
              </CardHeader>
              <CardContent>
                <Accordion type="multiple" className="w-full">
                  <AccordionItem value="tone" className="border-border/40">
                    <AccordionTrigger className="text-sm py-2.5">トーン説明</AccordionTrigger>
                    <AccordionContent><p className="text-sm text-foreground/80">{rule.tone_description}</p></AccordionContent>
                  </AccordionItem>
                  {rule.preferred_expressions.length > 0 && (
                    <AccordionItem value="preferred" className="border-border/40">
                      <AccordionTrigger className="text-sm py-2.5">推奨語 ({rule.preferred_expressions.length})</AccordionTrigger>
                      <AccordionContent><div className="flex flex-wrap gap-1">{rule.preferred_expressions.map((e) => <span key={e} className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">{e}</span>)}</div></AccordionContent>
                    </AccordionItem>
                  )}
                  {rule.forbidden_expressions.length > 0 && (
                    <AccordionItem value="forbidden" className="border-border/40">
                      <AccordionTrigger className="text-sm py-2.5">禁止語 ({rule.forbidden_expressions.length})</AccordionTrigger>
                      <AccordionContent><div className="flex flex-wrap gap-1">{rule.forbidden_expressions.map((e) => <span key={e} className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">{e}</span>)}</div></AccordionContent>
                    </AccordionItem>
                  )}
                  {rule.fixed_text_blocks.length > 0 && (
                    <AccordionItem value="fixed" className="border-border/40">
                      <AccordionTrigger className="text-sm py-2.5">固定文言 ({rule.fixed_text_blocks.length})</AccordionTrigger>
                      <AccordionContent><div className="space-y-2">{rule.fixed_text_blocks.map((b, i) => <div key={i} className="bg-muted/30 p-3 rounded-lg border border-border/40 text-sm"><p className="font-medium text-xs text-muted-foreground mb-1">{b.label}</p><p className="text-foreground/80">{b.text}</p></div>)}</div></AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
                <div className="flex gap-2 mt-3 pt-3 border-t border-border/40">
                  <Button size="sm" variant="outline" className="h-8 text-xs">
                    <Pencil className="mr-1.5 size-3" />
                    編集
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 text-xs text-destructive hover:text-destructive" onClick={() => { setDeleteTarget(rule.id); setShowDeleteDialog(true); }}>
                    <Trash2 className="mr-1.5 size-3" />
                    削除
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>ブランドルール作成</DialogTitle><DialogDescription>新しいブランドルールを作成します。</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5"><Label className="text-sm">ルール名</Label><Input placeholder="例: Sandro トーンガイド" className="h-9" /></div>
            <div className="space-y-1.5"><Label className="text-sm">ブランド</Label><Input placeholder="例: Sandro" className="h-9" /></div>
            <div className="space-y-1.5"><Label className="text-sm">トーン説明</Label><Textarea placeholder="ブランドのトーンを説明してください..." className="min-h-[100px] resize-none" /></div>
            <Button className="w-full" onClick={() => { setShowCreateDialog(false); toast.success("ブランドルールを保存しました"); }}>保存</Button>
          </div>
        </DialogContent>
      </Dialog>
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>ルール削除の確認</AlertDialogTitle><AlertDialogDescription>このブランドルールを削除しますか？関連するコンテンツ生成に影響します。この操作は取り消せません。</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>キャンセル</AlertDialogCancel><AlertDialogAction onClick={() => { setShowDeleteDialog(false); setDeleteTarget(null); toast("ブランドルールを削除しました"); }}>削除</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
