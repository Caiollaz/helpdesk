"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { initials } from "@/features/admin/components/admin-ui";
import { useUpdateUser } from "@/features/admin/hooks/use-users";
import { useState } from "react";

export default function TechnicianProfilePage() {
  const user = useAuthStore((s) => s.user);
  const updateUser = useUpdateUser();
  const [name, setName] = useState(user?.name ?? "");
  const [password, setPassword] = useState("");

  function handleSave() {
    if (!user) return;
    updateUser.mutate({ id: user.id, name, ...(password ? { password } : {}) });
  }

  return (
    <div className="mx-auto max-w-lg p-6">
      <h1 className="text-lg font-semibold mb-4">Meu Perfil</h1>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="text-lg">{user ? initials(user.name) : "T"}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{user?.name ?? "Técnico"}</CardTitle>
              <CardDescription>{user?.role ?? "MEMBER"}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user?.email ?? ""} disabled />
          </div>
          <div className="space-y-2">
            <Label>Nova senha</Label>
            <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button className="w-full" onClick={handleSave} disabled={updateUser.isPending}>
            {updateUser.isPending ? "Salvando..." : "Salvar"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
