"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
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

  if (error) return (<div className="space-y-4"><h1 className="text-2xl font-bold">コンテンツ生成</h1><Alert variant="destructive"><AlertCircle className="size-4" /><AlertDescription>コンテンツの生成に失敗しました。パラメータを確認してリトライしてください。</AlertDescription></Alert><Button variant="outline" onClick={fetchData}>リトライ</Button></div>);
  if (loading) return (<div className="space-y-4"><h1 className="text-2xl font-bold">コンテンツ生成</h1><div className="grid grid-cols-1 gap-4 lg:grid-cols-2"><div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div><Skeleton className="h-64" /></div></div>);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">コンテンツ生成</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {/* Step 1: SKU */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader><CardTitle className="text-sm">1. SKU選択</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Select value={selectedSku} onValueChange={setSelectedSku}>
                <SelectTrigger><SelectValue placeholder="対象SKUを選択..." /></SelectTrigger>
                <SelectContent>{skuList.map((s) => <SelectItem key={s.id} value={s.id}>{s.product_name} ({s.sku_code})</SelectItem>)}</SelectContent>
              </Select>
              {selectedSkuData && (
                <div className="text-sm space-y-1 bg-muted/50 p-3 rounded">
                  <div className="flex justify-between"><span className="text-muted-foreground">ブランド</span><span>{selectedSkuData.brand}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">カテゴリ</span><span>{selectedSkuData.category}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">価格</span><span>{selectedSkuData.price_jpy.toLocaleString()}円</span></div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 2: Brand Rule */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader><CardTitle className="text-sm">2. ブランドルール選択</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Select value={selectedRule} onValueChange={setSelectedRule}>
                <SelectTrigger><SelectValue placeholder="ブランドルールを選択..." /></SelectTrigger>
                <SelectContent>{ruleList.map((r) => <SelectItem key={r.id} value={r.id}>{r.rule_name}</SelectItem>)}</SelectContent>
              </Select>
              {selectedRuleData && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">{selectedRuleData.tone_description.slice(0, 80)}...</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedRuleData.preferred_expressions.slice(0, 5).map((e) => <Badge key={e} variant="secondary">{e}</Badge>)}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 3: Channel */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader><CardTitle className="text-sm">3. チャネル選択</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={selectedChannel} onValueChange={setSelectedChannel} className="space-y-2">
                {templateList.map((t) => (
                  <div key={t.channel} className="flex items-center gap-2">
                    <RadioGroupItem value={t.channel} id={t.channel} />
                    <Label htmlFor={t.channel} className="flex items-center gap-2">
                      {t.template_name}
                      <Badge variant="outline" className="text-xs">最大{t.max_body_length}文字</Badge>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Step 4: Parameters */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader><CardTitle className="text-sm">4. 生成パラメータ</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="tone">ブランドトーン強度</Label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{strongTone ? "強め" : "標準"}</span>
                  <Switch id="tone" checked={strongTone} onCheckedChange={setStrongTone} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>追加キーワード</Label>
                <Input placeholder="キーワードをカンマ区切りで入力..." value={keywords} onChange={(e) => setKeywords(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>追加指示（任意）</Label>
                <Textarea placeholder="AIへの追加指示を入力..." value={instructions} onChange={(e) => setInstructions(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          <Button className="w-full" size="lg" disabled={!canGenerate || generating} onClick={handleGenerate}>
            {generating ? <><Loader2 className="mr-2 size-4 animate-spin" />生成中...</> : <><Sparkles className="mr-2 size-4" />コンテンツを生成</>}
          </Button>
        </div>

        {/* Preview */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader><CardTitle className="text-base">プレビュー</CardTitle></CardHeader>
            <CardContent>
              {preview ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{preview}</p>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{preview.length}文字</span>
                    {selectedTemplateData && <span>上限: {selectedTemplateData.max_body_length}文字</span>}
                  </div>
                  <Button variant="outline" className="w-full">承認キューに追加</Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
                  <Sparkles className="size-10" />
                  <p className="text-sm text-center">生成するSKUとブランドルールを選択してください</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
