"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Logo } from "@/components/brand/logo";
import { ClipboardList, Users, Briefcase, Wrench, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { useLogout } from "@/features/auth/hooks/use-auth";
import { useUpdateUser } from "@/features/admin/hooks/use-users";
import { initials } from "@/features/admin/components/admin-ui";
import { useState } from "react";

const nav = [
  { label: "Chamados", href: "/admin/tickets", icon: ClipboardList },
  { label: "Técnicos", href: "/admin/technicians", icon: Users },
  { label: "Clientes", href: "/admin/clients", icon: Briefcase },
  { label: "Serviços", href: "/admin/services", icon: Wrench },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.token);
  const logout = useLogout();
  const updateUser = useUpdateUser();

  const [profileOpen, setProfileOpen] = useState(false);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  function openProfile() {
    setName(user?.name ?? "");
    setPassword("");
    setProfileOpen(true);
  }

  function handleSave() {
    if (!user || !token) return;
    updateUser.mutate(
      { id: user.id, name, ...(password ? { password } : {}) },
      {
        onSuccess: (updated) => {
          setAuth(token, { ...user, name: updated.name ?? name });
          setProfileOpen(false);
        },
      },
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-sidebar">
        <Sidebar>
          <SidebarHeader className="px-5 py-6">
            <Logo subtitle="Admin" theme="dark" />
          </SidebarHeader>
          <SidebarContent className="px-3">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {nav.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        size="lg"
                        isActive={pathname.startsWith(item.href)}
                        className="gap-3 px-3 text-sidebar-foreground data-active:bg-brand data-active:text-white [&_svg]:size-5"
                        render={
                          <Link href={item.href}>
                            <item.icon />
                            <span className="text-[15px]">{item.label}</span>
                          </Link>
                        }
                      />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-sidebar-border px-5 py-4">
            <div className="flex items-center gap-2">
              <button
                onClick={openProfile}
                className="flex items-center gap-3 flex-1 min-w-0 rounded-md p-1 -m-1 transition-colors hover:bg-sidebar-accent cursor-pointer"
              >
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-brand-dark text-xs font-bold text-white">
                    {user ? initials(user.name) : "AD"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col leading-tight min-w-0 flex-1 text-left">
                  <span className="text-sm font-medium text-white truncate">
                    {user?.name ?? "Admin"}
                  </span>
                  <span className="text-xs text-gray-400 truncate">{user?.email ?? ""}</span>
                </div>
              </button>
              <button
                onClick={logout}
                className="flex size-8 shrink-0 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-sidebar-accent hover:text-white"
                title="Sair"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 overflow-hidden bg-muted flex flex-col">{children}</main>
      </div>

      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Meu Perfil</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="profile">
            <TabsList className="w-full">
              <TabsTrigger value="profile" className="flex-1">Perfil</TabsTrigger>
              <TabsTrigger value="password" className="flex-1">Senha</TabsTrigger>
            </TabsList>
            <TabsContent value="profile" className="mt-4 space-y-4">
              <div className="flex justify-center">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="bg-brand-dark text-2xl font-bold text-white">
                    {user ? initials(name || user.name) : "AD"}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user?.email ?? ""} disabled />
              </div>
              <Button className="w-full" onClick={handleSave} disabled={updateUser.isPending}>
                {updateUser.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </TabsContent>
            <TabsContent value="password" className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label>Nova senha</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button className="w-full" onClick={handleSave} disabled={updateUser.isPending}>
                {updateUser.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
