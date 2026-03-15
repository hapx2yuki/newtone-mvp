"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { SKU, BrandRule, ChannelTemplate } from "@/lib/types";

export default function ContentNewPage() {
  const [skuList, setSkuList] = useState<SKU[]>([]);
  const [ruleList, setRuleList] = useState<BrandRule[]>([]);
  const [templateList, setTemplateList] = useState<ChannelTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [selectedSku, setSelectedSku] = useState("");
  const [selectedRule, setSelectedRule] = useState("");
  const [selectedChannel, setSelectedChannel] = useState("");
  const [keywords, setKeywords] = useState("");
  const [instructions, setInstructions] = useState("");
  const [strongTone, setStrongTone] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [skuRes, ruleRes, tmplRes] = await Promise.all([
        fetch("/api/skus?per_page=100"), fetch("/api/brand-rules"), fetch("/api/templates"),
      ]);
      if (!skuRes.ok || !ruleRes.ok || !tmplRes.ok) throw new Error("failed");
      const [skuJson, ruleJson, tmplJson] = await Promise.all([skuRes.json(), ruleRes.json(), tmplRes.json()]);
      setSkuList(skuJson.data); setRuleList(ruleJson.data.filter((r: BrandRule) => r.is_active)); setTemplateList(tmplJson.data);
    } catch { setError(true); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const selectedSkuData = skuList.find((s) => s.id === selectedSku);
  const selectedRuleData = ruleList.find((r) => r.id === selectedRule);
  const selectedTemplateData = templateList.find((t) => t.channel === selectedChannel);
  const canGenerate = selectedSku && selectedRule && selectedChannel;

  const stepsComplete = [!!selectedSku, !!selectedRule, !!selectedChannel].filter(Boolean).length;

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const sku = selectedSkuData;
    const rule = selectedRuleData;
    if (sku && rule) {
      setPreview(`【${sku.brand}】${sku.product_name}の商品説明文\n\n${sku.description}\n\n${rule.tone_description}\n\nこのコンテンツはAIにより自動生成されました。ブランドルール「${rule.rule_name}」に基づき、${strongTone ? "強め" : "標準"}のトーンで作成されています。`);
    }
    setGenerating(false);
    toast.success("コンテンツが正常に生成されました。承認キューに追加しました。");
  };

  if (error) return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">コンテンツ生成</h1>
      <Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>コンテンツの生成に失敗しました。パラメータを確認してリトライしてください。</AlertDescription></Alert>
      <Button variant="outline" onClick={fetchData}>リトライ</Button>
    </div>
  );
  if (loading) return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">コンテンツ生成</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">コンテンツ生成</h1>
        <p className="text-sm text-muted-foreground mt-1">AIによる商品コンテンツの自動生成</p>
      </div>

      {/* Progress indicator */}
      <Card className="border-border/60 shadow-sm">
        <CardContent className="py-3 px-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">進捗</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center gap-1.5">
                  <div className={`flex size-6 items-center justify-center rounded-full text-[11px] font-semibold transition-colors ${step <= stepsComplete ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    {step <= stepsComplete ? <CheckCircle className="size-3.5" /> : step}
                  </div>
                  <span className={`text-xs ${step <= stepsComplete ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                    {step === 1 ? "SKU" : step === 2 ? "ルール" : "チャネル"}
                  </span>
                  {step < 3 && <Separator className="w-6 opacity-30" />}
                </div>
              ))}
            </div>
            <span className="ml-auto text-xs text-muted-foreground">{stepsComplete}/3 完了</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {/* Step 1: SKU */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className={`flex size-6 items-center justify-center rounded-full text-[11px] font-semibold ${selectedSku ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>1</div>
                <CardTitle className="text-sm font-semibold">SKU選択</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select value={selectedSku} onValueChange={setSelectedSku}>
                <SelectTrigger className="h-9"><SelectValue placeholder="対象SKUを選択..." /></SelectTrigger>
                <SelectContent>{skuList.map((s) => <SelectItem key={s.id} value={s.id}>{s.product_name} ({s.sku_code})</SelectItem>)}</SelectContent>
              </Select>
              {selectedSkuData && (
                <div className="text-sm space-y-1.5 bg-muted/30 p-3 rounded-lg border border-border/40">
                  <div className="flex justify-between"><span className="text-muted-foreground">ブランド</span><span className="font-medium">{selectedSkuData.brand}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">カテゴリ</span><span>{selectedSkuData.category}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">価格</span><span className="font-medium">{selectedSkuData.price_jpy.toLocaleString()}円</span></div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 2: Brand Rule */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className={`flex size-6 items-center justify-center rounded-full text-[11px] font-semibold ${selectedRule ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>2</div>
                <CardTitle className="text-sm font-semibold">ブランドルール選択</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select value={selectedRule} onValueChange={setSelectedRule}>
                <SelectTrigger className="h-9"><SelectValue placeholder="ブランドルールを選択..." /></SelectTrigger>
                <SelectContent>{ruleList.map((r) => <SelectItem key={r.id} value={r.id}>{r.rule_name}</SelectItem>)}</SelectContent>
              </Select>
              {selectedRuleData && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">{selectedRuleData.tone_description.slice(0, 80)}...</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedRuleData.preferred_expressions.slice(0, 5).map((e) => <Badge key={e} variant="secondary" className="text-[11px]">{e}</Badge>)}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 3: Channel */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className={`flex size-6 items-center justify-center rounded-full text-[11px] font-semibold ${selectedChannel ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>3</div>
                <CardTitle className="text-sm font-semibold">チャネル選択</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <RadioGroup value={selectedChannel} onValueChange={setSelectedChannel} className="space-y-2">
                {templateList.map((t) => (
                  <div key={t.channel} className={`flex items-center gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${selectedChannel === t.channel ? "border-primary bg-primary/5" : "border-border/60 hover:bg-muted/30"}`}>
                    <RadioGroupItem value={t.channel} id={t.channel} />
                    <Label htmlFor={t.channel} className="flex items-center gap-2 cursor-pointer flex-1">
                      <span className="text-sm font-medium">{t.template_name}</span>
                      <Badge variant="outline" className="text-[11px] font-normal ml-auto">最大{t.max_body_length}文字</Badge>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Step 4: Parameters */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">生成パラメータ</CardTitle>
              <CardDescription className="text-xs">任意設定 - デフォルト値で生成可能</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/40">
                <Label htmlFor="tone" className="text-sm">ブランドトーン強度</Label>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium ${strongTone ? "text-primary" : "text-muted-foreground"}`}>{strongTone ? "強め" : "標準"}</span>
                  <Switch id="tone" checked={strongTone} onCheckedChange={setStrongTone} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">追加キーワード</Label>
                <Input placeholder="キーワードをカンマ区切りで入力..." value={keywords} onChange={(e) => setKeywords(e.target.value)} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">追加指示（任意）</Label>
                <Textarea placeholder="AIへの追加指示を入力..." value={instructions} onChange={(e) => setInstructions(e.target.value)} className="min-h-[80px] resize-none" />
              </div>
            </CardContent>
          </Card>

          <Button className="w-full h-11 shadow-sm" size="lg" disabled={!canGenerate || generating} onClick={handleGenerate}>
            {generating ? <><Loader2 className="mr-2 size-4 animate-spin" />生成中...</> : <><Sparkles className="mr-2 size-4" />コンテンツを生成</>}
          </Button>
        </div>

        {/* Preview */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">プレビュー</CardTitle>
              <CardDescription className="text-xs">生成されたコンテンツのプレビュー</CardDescription>
            </CardHeader>
            <CardContent>
              {preview ? (
                <div className="space-y-4">
                  <div className="bg-muted/20 rounded-lg p-4 border border-border/40">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{preview}</p>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{preview.length}文字</span>
                    {selectedTemplateData && <span>上限: {selectedTemplateData.max_body_length}文字</span>}
                  </div>
                  <Button variant="outline" className="w-full">承認キューに追加</Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 py-16 text-muted-foreground">
                  <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                    <Sparkles className="size-8" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-sm font-medium">プレビュー待ち</p>
                    <p className="text-xs text-muted-foreground">生成するSKUとブランドルールを選択してください</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
