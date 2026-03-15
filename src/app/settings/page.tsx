"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function SettingsPage() {
  const [notifyApproval, setNotifyApproval] = useState(true);
  const [notifyReject, setNotifyReject] = useState(true);
  const [notifyComment, setNotifyComment] = useState(false);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">設定</h1>
        <p className="text-sm text-muted-foreground mt-1">システム設定と外部連携の管理</p>
      </div>
      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">チャネルテンプレート</TabsTrigger>
          <TabsTrigger value="notifications">通知設定</TabsTrigger>
          <TabsTrigger value="api">API連携</TabsTrigger>
        </TabsList>
        <TabsContent value="templates" className="space-y-4 mt-4">
          {[
            { name: "楽天市場 標準商品ページ", channel: "楽天市場", maxTitle: 120, maxBody: 5000, html: true },
            { name: "Amazon 商品詳細ページ", channel: "Amazon", maxTitle: 200, maxBody: 2000, html: false },
            { name: "自社EC 商品詳細", channel: "自社EC", maxTitle: 80, maxBody: 10000, html: true },
          ].map((tmpl, i) => (
            <Card key={i} className="border-border/60 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base font-semibold">{tmpl.name}</CardTitle>
                  <Badge variant="outline" className="text-[11px] font-normal">{tmpl.channel}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label className="text-sm">タイトル上限</Label><Input type="number" defaultValue={tmpl.maxTitle} className="h-9" /></div>
                  <div className="space-y-1.5"><Label className="text-sm">本文上限</Label><Input type="number" defaultValue={tmpl.maxBody} className="h-9" /></div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/40">
                  <Label className="text-sm">HTML許可</Label>
                  <Switch defaultChecked={tmpl.html} />
                </div>
                <Button size="sm" className="h-8" onClick={() => toast.success("設定を更新しました")}>保存</Button>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="notifications" className="mt-4">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">通知設定</CardTitle>
              <CardDescription className="text-xs">各イベントの通知ON/OFFを管理</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/30 transition-colors">
                <div>
                  <Label className="text-sm font-medium">承認完了時に通知</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">コンテンツが承認されたとき</p>
                </div>
                <Switch checked={notifyApproval} onCheckedChange={setNotifyApproval} />
              </div>
              <Separator className="opacity-50" />
              <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/30 transition-colors">
                <div>
                  <Label className="text-sm font-medium">差し戻し時に通知</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">コンテンツが差し戻されたとき</p>
                </div>
                <Switch checked={notifyReject} onCheckedChange={setNotifyReject} />
              </div>
              <Separator className="opacity-50" />
              <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/30 transition-colors">
                <div>
                  <Label className="text-sm font-medium">コメント時に通知</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">レビューコメントが投稿されたとき</p>
                </div>
                <Switch checked={notifyComment} onCheckedChange={setNotifyComment} />
              </div>
              <div className="pt-3">
                <Button className="h-8" onClick={() => toast.success("設定を更新しました")}>保存</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="api" className="mt-4">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">API連携設定</CardTitle>
              <CardDescription className="text-xs">外部サービスとの連携を管理</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label className="text-sm">楽天APIキー</Label><Input type="password" defaultValue="rk_live_xxxxxxxx" className="h-9 font-mono text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-sm">Amazon SP-API認証情報</Label><Input type="password" defaultValue="amz_sp_xxxxxxxx" className="h-9 font-mono text-xs" /></div>
              <Separator className="opacity-50" />
              <p className="text-xs text-muted-foreground">API連携を設定すると、コンテンツの自動公開が可能になります。</p>
              <Button className="h-8" onClick={() => toast.success("設定を更新しました")}>保存</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
