"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">プロフィール</h1>
        <p className="text-sm text-muted-foreground mt-1">アカウント情報の管理</p>
      </div>
      <Card className="border-border/60 shadow-sm overflow-hidden">
        <div className="h-20 gradient-hero" />
        <CardContent className="relative pt-0 pb-6 px-6">
          <div className="flex items-end gap-5 -mt-10">
            <Avatar className="size-20 border-4 border-card shadow-lg">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">田中</AvatarFallback>
            </Avatar>
            <div className="pb-1 space-y-1">
              <h2 className="text-xl font-bold tracking-tight">{name}</h2>
              <p className="text-sm text-muted-foreground">{email}</p>
              <div className="flex gap-1.5 mt-1">
                <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-2.5 py-0.5 text-[11px] font-medium text-primary">管理者</span>
                <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">レビュー担当</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">基本情報</CardTitle>
          <CardDescription className="text-xs">ユーザー名とメールアドレスの編集</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5"><Label className="text-sm">ユーザー名</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="h-9" /></div>
          <div className="space-y-1.5"><Label className="text-sm">メールアドレス</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-9" /></div>
          <Button className="h-8" onClick={() => toast.success("プロフィールを更新しました")}>保存</Button>
        </CardContent>
      </Card>
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">パスワード変更</CardTitle>
          <CardDescription className="text-xs">セキュリティのため定期的に変更してください</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5"><Label className="text-sm">現在のパスワード</Label><Input type="password" className="h-9" /></div>
          <Separator className="opacity-50" />
          <div className="space-y-1.5"><Label className="text-sm">新しいパスワード</Label><Input type="password" className="h-9" /></div>
          <div className="space-y-1.5"><Label className="text-sm">新しいパスワード（確認）</Label><Input type="password" className="h-9" /></div>
          <Button className="h-8" onClick={() => toast.success("パスワードを変更しました")}>パスワード変更</Button>
        </CardContent>
      </Card>
    </div>
  );
}
