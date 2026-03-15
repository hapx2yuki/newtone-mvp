"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { AlertCircle, Plus, ShieldCheck } from "lucide-react";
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

  if (error) return (<div className="space-y-4"><h1 className="text-2xl font-bold">ブランドルール管理</h1><Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>ブランドルールの取得に失敗しました。</AlertDescription></Alert><Button variant="outline" onClick={fetchData}>リトライ</Button></div>);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">ブランドルール管理</h1><Button onClick={() => setShowCreateDialog(true)}><Plus className="mr-2 size-4" />ルール作成</Button></div>
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : rules.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground"><ShieldCheck className="size-12" /><p className="text-sm">ブランドルールがまだ設定されていません。最初のルールを作成してAI生成の品質を向上させましょう</p><Button onClick={() => setShowCreateDialog(true)}>ルール作成</Button></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rules.map((rule) => (
            <Card key={rule.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex-row items-center justify-between gap-2">
                <div className="space-y-1">
                  <CardTitle className="text-base">{rule.rule_name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{rule.brand}</Badge>
                    {rule.category_scope && <Badge variant="outline">{rule.category_scope}</Badge>}
                  </div>
                </div>
                <Switch checked={rule.is_active} onCheckedChange={() => handleToggle(rule.id)} />
              </CardHeader>
              <CardContent>
                <Accordion type="multiple" className="w-full">
                  <AccordionItem value="tone">
                    <AccordionTrigger className="text-sm">トーン説明</AccordionTrigger>
                    <AccordionContent><p className="text-sm">{rule.tone_description}</p></AccordionContent>
                  </AccordionItem>
                  {rule.preferred_expressions.length > 0 && (
                    <AccordionItem value="preferred">
                      <AccordionTrigger className="text-sm">推奨語 ({rule.preferred_expressions.length})</AccordionTrigger>
                      <AccordionContent><div className="flex flex-wrap gap-1">{rule.preferred_expressions.map((e) => <Badge key={e} variant="default">{e}</Badge>)}</div></AccordionContent>
                    </AccordionItem>
                  )}
                  {rule.forbidden_expressions.length > 0 && (
                    <AccordionItem value="forbidden">
                      <AccordionTrigger className="text-sm">禁止語 ({rule.forbidden_expressions.length})</AccordionTrigger>
                      <AccordionContent><div className="flex flex-wrap gap-1">{rule.forbidden_expressions.map((e) => <Badge key={e} variant="destructive">{e}</Badge>)}</div></AccordionContent>
                    </AccordionItem>
                  )}
                  {rule.fixed_text_blocks.length > 0 && (
                    <AccordionItem value="fixed">
                      <AccordionTrigger className="text-sm">固定文言 ({rule.fixed_text_blocks.length})</AccordionTrigger>
                      <AccordionContent><div className="space-y-2">{rule.fixed_text_blocks.map((b, i) => <div key={i} className="bg-muted/50 p-2 rounded text-sm"><p className="font-medium text-xs text-muted-foreground mb-1">{b.label}</p><p>{b.text}</p></div>)}</div></AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline">編集</Button>
                  <Button size="sm" variant="destructive" onClick={() => { setDeleteTarget(rule.id); setShowDeleteDialog(true); }}>削除</Button>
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
            <div className="space-y-1"><Label>ルール名</Label><Input placeholder="例: Sandro トーンガイド" /></div>
            <div className="space-y-1"><Label>ブランド</Label><Input placeholder="例: Sandro" /></div>
            <div className="space-y-1"><Label>トーン説明</Label><Textarea placeholder="ブランドのトーンを説明してください..." /></div>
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
