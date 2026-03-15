"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

export default function ProfilePage() {
  const [name, setName] = useState("田中美咲");
  const [email, setEmail] = useState("tanaka.misaki@example.com");

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">プロフィール</h1>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="flex items-center gap-6 py-6">
          <Avatar className="size-20">
            <AvatarFallback className="text-2xl">田中</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-xl font-bold">{name}</h2>
            <p className="text-sm text-muted-foreground">{email}</p>
            <div className="flex gap-2">
              <Badge variant="default">管理者</Badge>
              <Badge variant="secondary">レビュー担当</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader><CardTitle className="text-base">基本情報</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1"><Label>ユーザー名</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="space-y-1"><Label>メールアドレス</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <Button onClick={() => toast.success("プロフィールを更新しました")}>保存</Button>
        </CardContent>
      </Card>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader><CardTitle className="text-base">パスワード変更</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1"><Label>現在のパスワード</Label><Input type="password" /></div>
          <Separator />
          <div className="space-y-1"><Label>新しいパスワード</Label><Input type="password" /></div>
          <div className="space-y-1"><Label>新しいパスワード（確認）</Label><Input type="password" /></div>
          <Button onClick={() => toast.success("パスワードを変更しました")}>パスワード変更</Button>
        </CardContent>
      </Card>
    </div>
  );
}
