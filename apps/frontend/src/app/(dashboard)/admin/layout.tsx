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
import { Logo } from "@/components/brand/logo";
import { ClipboardList, Users, Briefcase, Wrench, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { useLogout } from "@/features/auth/hooks/use-auth";
import { initials } from "@/features/admin/components/admin-ui";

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
  const logout = useLogout();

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
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-brand-dark text-xs font-bold text-white">
                  {user ? initials(user.name) : "UA"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col leading-tight min-w-0 flex-1">
                <span className="text-sm font-medium text-white truncate">
                  {user?.name ?? "Usuário Adm"}
                </span>
                <span className="text-xs text-gray-400 truncate">{user?.email ?? "user.adm@test.com"}</span>
              </div>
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
        <main className="flex-1 overflow-auto bg-muted">{children}</main>
      </div>
    </SidebarProvider>
  );
}
