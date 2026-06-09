"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useRouter } from "next/navigation";
import { useTickets } from "@/features/tickets/hooks/use-tickets";
import { useAuthStore } from "@/features/auth/stores/auth.store";

const statusBadge: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-700", TRIAGE: "bg-purple-100 text-purple-700",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700", WAITING: "bg-orange-100 text-orange-700",
  RESOLVED: "bg-green-100 text-green-700", CLOSED: "bg-gray-100 text-gray-700",
  CANCELED: "bg-red-100 text-red-700",
};

function formatDate(d: string) {
  return new Date(d).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ClientTicketsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: ticketsData, isLoading } = useTickets(user?.id ? { createdById: user.id } : undefined);

  const tickets = ticketsData ?? [];

  return (
    <div className="p-6">
      <h1 className="text-lg font-semibold mb-4">Meus Chamados</h1>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">#</TableHead>
              <TableHead>Título</TableHead>
              <TableHead className="w-[120px]">Status</TableHead>
              <TableHead className="w-[140px]">Criado em</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="text-center text-muted-foreground">
                <TableCell colSpan={4} className="py-8">Carregando...</TableCell>
              </TableRow>
            ) : tickets.length === 0 ? (
              <TableRow className="text-center text-muted-foreground">
                <TableCell colSpan={4} className="py-8">Nenhum chamado encontrado</TableCell>
              </TableRow>
            ) : (
              tickets.map((t: any) => (
                <TableRow
                  key={t.id}
                  className="cursor-pointer hover:bg-muted"
                  onClick={() => router.push(`/client/tickets/${t.id}`)}
                >
                  <TableCell className="font-medium">{String(t.code).padStart(5, "0")}</TableCell>
                  <TableCell>{t.title}</TableCell>
                  <TableCell>
                    <Badge className={statusBadge[t.status] ?? "bg-gray-100"}>
                      {t.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(t.createdAt)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
