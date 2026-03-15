"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">設定</h1>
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
            <Card key={i} className="hover:shadow-md transition-shadow">
              <CardHeader><CardTitle className="text-base flex items-center gap-2">{tmpl.name}<Badge variant="outline">{tmpl.channel}</Badge></CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1"><Label>タイトル上限</Label><Input type="number" defaultValue={tmpl.maxTitle} /></div>
                  <div className="space-y-1"><Label>本文上限</Label><Input type="number" defaultValue={tmpl.maxBody} /></div>
                </div>
                <div className="flex items-center justify-between">
                  <Label>HTML許可</Label>
                  <Switch defaultChecked={tmpl.html} />
                </div>
                <Button size="sm" onClick={() => toast.success("設定を更新しました")}>保存</Button>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="notifications" className="mt-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader><CardTitle className="text-base">通知設定</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between"><Label>承認完了時に通知</Label><Switch checked={notifyApproval} onCheckedChange={setNotifyApproval} /></div>
              <Separator />
              <div className="flex items-center justify-between"><Label>差し戻し時に通知</Label><Switch checked={notifyReject} onCheckedChange={setNotifyReject} /></div>
              <Separator />
              <div className="flex items-center justify-between"><Label>コメント時に通知</Label><Switch checked={notifyComment} onCheckedChange={setNotifyComment} /></div>
              <Button onClick={() => toast.success("設定を更新しました")}>保存</Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="api" className="mt-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader><CardTitle className="text-base">API連携設定</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1"><Label>楽天APIキー</Label><Input type="password" defaultValue="rk_live_xxxxxxxx" /></div>
              <div className="space-y-1"><Label>Amazon SP-API認証情報</Label><Input type="password" defaultValue="amz_sp_xxxxxxxx" /></div>
              <Separator />
              <p className="text-sm text-muted-foreground">API連携を設定すると、コンテンツの自動公開が可能になります。</p>
              <Button onClick={() => toast.success("設定を更新しました")}>保存</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
