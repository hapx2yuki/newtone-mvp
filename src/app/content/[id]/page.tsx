"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertCircle, ChevronRight, Lock, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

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

interface ContentDetail {
  id: string; title: string; body: string; channel: string; status: string;
  version: number; compliance_score: number | null; violation_count: number;
  word_count: number; created_at: string; updated_at: string;
  sku: { product_name: string; brand: string; category: string; sku_code: string } | null;
  brand_rule: { rule_name: string; brand: string; tone_description: string; forbidden_expressions: string[]; fixed_text_blocks: { label: string; text: string }[] } | null;
  channel_template: { template_name: string; max_body_length: number } | null;
  queue_item: { assignee_name: string; queue_status: string; priority: string } | null;
  review_history: { id: string; action: string; actor_name: string; comment: string | null; diff_summary: string | null; acted_at: string }[];
  violations: string[];
}

const actionLabels: Record<string, string> = { submitted: "提出", approved: "承認", rejected: "差し戻し", comment: "コメント" };
const actionStyles: Record<string, string> = {
  submitted: "bg-blue-50 text-blue-700 border-blue-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  comment: "bg-slate-50 text-slate-600 border-slate-200",
};

export default function ContentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<ContentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [comment, setComment] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const res = await fetch(`/api/content/${id}`);
      if (!res.ok) throw new Error("failed");
      setData(await res.json());
    } catch { setError(true); } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (error) return (
    <div className="space-y-4">
      <Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>コンテンツの読み込みに失敗しました。</AlertDescription></Alert>
      <Button variant="outline" onClick={fetchData}>リトライ</Button>
    </div>
  );
  if (loading || !data) return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-64" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Skeleton className="h-[300px] lg:col-span-3 rounded-xl" />
        <Skeleton className="h-[200px] lg:col-span-2 rounded-xl" />
      </div>
    </div>
  );

  const handleApprove = () => { toast.success("コンテンツを承認しました"); };
  const handleReject = () => { toast("コンテンツを差し戻しました"); setShowRejectDialog(false); setRejectReason(""); };
  const handleComment = () => { if (comment.trim()) { toast.success("レビューコメントを送信しました"); setComment(""); } };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">ダッシュボード</Link>
        <ChevronRight className="size-3.5" />
        <Link href="/queue" className="hover:text-foreground transition-colors">承認キュー</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground font-medium">コンテンツ詳細</span>
      </nav>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Main content */}
        <div className="lg:col-span-3 space-y-4">
          <Tabs defaultValue="content">
            <TabsList>
              <TabsTrigger value="content">コンテンツ</TabsTrigger>
              <TabsTrigger value="diff">変更差分</TabsTrigger>
              <TabsTrigger value="history">レビュー履歴</TabsTrigger>
            </TabsList>
            <TabsContent value="content" className="space-y-4 mt-4">
              <Card className="border-border/60 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">{data.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.violations.length > 0 && (
                    <Alert variant="destructive">
                      <AlertCircle className="size-4" />
                      <AlertDescription>
                        ブランドルール違反が{data.violations.length}件検出されました: {data.violations.join("、")}
                      </AlertDescription>
                    </Alert>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{data.body}</p>
                  {data.brand_rule?.fixed_text_blocks.map((block, i) => (
                    <Card key={i} className="bg-muted/30 border-border/40">
                      <CardContent className="flex items-start gap-2.5 py-3">
                        <Tooltip>
                          <TooltipTrigger><Lock className="size-4 text-muted-foreground mt-0.5" /></TooltipTrigger>
                          <TooltipContent>この部分は法的要件のため編集できません</TooltipContent>
                        </Tooltip>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">{block.label}</p>
                          <p className="text-sm">{block.text}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="diff" className="mt-4">
              <Card className="border-border/60 shadow-sm">
                <CardContent className="py-6">
                  <p className="text-sm text-muted-foreground mb-3">バージョン{data.version}の変更差分です。</p>
                  <div className="rounded-lg bg-emerald-50 p-4 text-sm border border-emerald-200">
                    <p className="text-emerald-800">{data.body}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="history" className="mt-4">
              <Card className="border-border/60 shadow-sm">
                <CardContent className="py-6">
                  {data.review_history.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 py-10 text-muted-foreground">
                      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                        <MessageSquare className="size-7" />
                      </div>
                      <p className="text-sm">このコンテンツにはまだレビュー履歴がありません</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-4">
                        {data.review_history.map((review, i) => (
                          <div key={review.id}>
                            <div className="flex items-start gap-3">
                              <Avatar className="size-8 border border-border/60">
                                <AvatarFallback className="bg-primary/8 text-primary text-[10px] font-semibold">{review.actor_name.slice(0, 2)}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium">{review.actor_name}</span>
                                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${actionStyles[review.action] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                                    {actionLabels[review.action] ?? review.action}
                                  </span>
                                  <span className="text-xs text-muted-foreground ml-auto">{new Date(review.acted_at).toLocaleString("ja-JP")}</span>
                                </div>
                                {review.comment && <p className="text-sm text-foreground/80">{review.comment}</p>}
                                {review.diff_summary && <p className="text-xs text-muted-foreground">{review.diff_summary}</p>}
                              </div>
                            </div>
                            {i < data.review_history.length - 1 && <Separator className="mt-4 opacity-50" />}
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar info */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">SKU情報</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {data.sku && (<>
                <div className="flex justify-between"><span className="text-muted-foreground">商品名</span><span className="font-medium text-right max-w-[60%]">{data.sku.product_name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">ブランド</span><span>{data.sku.brand}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">カテゴリ</span><span>{data.sku.category}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">SKUコード</span><span className="font-mono text-xs text-muted-foreground">{data.sku.sku_code}</span></div>
              </>)}
              <Separator className="opacity-50" />
              <div className="flex justify-between items-center"><span className="text-muted-foreground">チャネル</span><Badge variant="outline" className="text-xs font-normal">{channelLabels[data.channel]}</Badge></div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">ステータス</span>
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyles[data.status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                  {statusLabels[data.status]}
                </span>
              </div>
              <div className="flex justify-between"><span className="text-muted-foreground">バージョン</span><span className="font-medium">v{data.version}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">文字数</span><span>{data.word_count.toLocaleString()}文字</span></div>
              {data.compliance_score !== null && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">スコア</span>
                  <span className={`font-semibold ${data.compliance_score >= 80 ? "text-emerald-600" : data.compliance_score >= 60 ? "text-amber-600" : "text-red-600"}`}>
                    {data.compliance_score}%
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">レビューアクション</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Textarea placeholder="レビューコメントを入力..." value={comment} onChange={(e) => setComment(e.target.value)} className="min-h-[80px] pr-12 resize-none" />
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute bottom-2 right-2 size-8 text-muted-foreground hover:text-primary"
                  onClick={handleComment}
                  disabled={!comment.trim()}
                >
                  <Send className="size-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 shadow-sm" onClick={handleApprove}>承認</Button>
                <Button className="flex-1" variant="destructive" onClick={() => setShowRejectDialog(true)}>差し戻し</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>コンテンツの差し戻し</AlertDialogTitle>
            <AlertDialogDescription>このコンテンツを差し戻しますか？差し戻し理由を入力してください。</AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea placeholder="差し戻し理由を入力..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} className="my-2" />
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={handleReject} disabled={rejectReason.length < 10}>差し戻し</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
