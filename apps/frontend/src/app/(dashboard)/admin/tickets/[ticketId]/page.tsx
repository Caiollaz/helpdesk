"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, AlertCircle, Calendar, Clock4, User } from "lucide-react";
import { useTicket } from "@/features/tickets/hooks/use-tickets";
import { useUpdateTicket } from "@/features/tickets/hooks/use-update-ticket";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Initials, TicketStatusBadge } from "@/features/admin/components/admin-ui";
import { cn } from "@/lib/utils";
import type { TicketStatus } from "@/features/tickets/types/ticket.types";

const statusBadge: Record<string, string> = {
  OPEN: "bg-feedback-open/10 text-feedback-open border-feedback-open/20",
  TRIAGE: "bg-purple-50 text-purple-700 border-purple-200",
  IN_PROGRESS: "bg-feedback-progress/10 text-feedback-progress border-feedback-progress/20",
  WAITING: "bg-orange-50 text-orange-700 border-orange-200",
  RESOLVED: "bg-blue-50 text-blue-700 border-blue-200",
  CLOSED: "bg-feedback-done/10 text-feedback-done border-feedback-done/20",
  CANCELED: "bg-feedback-danger/10 text-feedback-danger border-feedback-danger/20",
};

const priorityBadge: Record<string, string> = {
  LOW: "bg-gray-50 text-gray-600 border-gray-200",
  MEDIUM: "bg-blue-50 text-blue-600 border-blue-200",
  HIGH: "bg-orange-50 text-orange-600 border-orange-200",
  URGENT: "bg-red-50 text-red-600 border-red-200",
};

const priorityLabel: Record<string, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
  URGENT: "Urgente",
};

const statusLabel: Record<string, string> = {
  OPEN: "Aberto",
  TRIAGE: "Triagem",
  IN_PROGRESS: "Em andamento",
  WAITING: "Aguardando",
  RESOLVED: "Resolvido",
  CLOSED: "Encerrado",
  CANCELED: "Cancelado",
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TicketDetailPage({
  params,
}: {
  params: Promise<{ ticketId: string }>;
}) {
  const { ticketId } = use(params);
  const router = useRouter();
  const { data: ticket, isLoading } = useTicket(ticketId);
  const updateTicket = useUpdateTicket();

  if (isLoading) {
    return (
      <div className="flex flex-col flex-1 min-h-0 p-6">
        <Skeleton className="h-5 w-28 mb-4" />
        <Skeleton className="h-8 w-96 mb-6" />
        <div className="flex gap-6 flex-1">
          <Skeleton className="flex-1" />
          <Skeleton className="w-64" />
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center flex-1">
        <AlertCircle className="size-10 text-muted-foreground mb-3" />
        <p className="text-muted-foreground">Chamado não encontrado</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          Voltar
        </Button>
      </div>
    );
  }

  function handleStatusChange(status: string) {
    updateTicket.mutate({ id: ticket.id, status });
  }

  const t = ticket as any;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Top bar */}
      <div className="flex items-center gap-4 px-6 py-4 border-b bg-card shrink-0">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0"
        >
          <ArrowLeft className="size-4" />
          Voltar
        </button>
        <Separator orientation="vertical" className="h-5" />
        <span className="font-mono text-sm text-muted-foreground">
          #{String(t.code).padStart(5, "0")}
        </span>
        <h1 className="text-base font-semibold text-foreground truncate flex-1 min-w-0">
          {t.title}
        </h1>
      </div>

      {/* Content: left main + right panel */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <div className="flex items-center gap-2 mb-6">
            <Badge className={cn("text-xs border", statusBadge[t.status] ?? "bg-gray-50")}>
              {statusLabel[t.status] ?? t.status}
            </Badge>
            <Badge className={cn("text-xs border", priorityBadge[t.priority] ?? "bg-gray-50")}>
              {priorityLabel[t.priority] ?? t.priority}
            </Badge>
            {t.category && (
              <Badge variant="secondary" className="text-xs">
                {t.category.name}
              </Badge>
            )}
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Descrição</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {t.description || "Nenhuma descrição fornecida."}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right panel */}
        <div className="w-72 shrink-0 border-l bg-card/50 p-6 flex flex-col gap-6 overflow-auto">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Detalhes
            </h3>
            <div className="space-y-4">
              {t.createdBy && (
                <div className="flex items-start gap-3">
                  <User className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Cliente</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Initials name={t.createdBy.name} className="h-4 w-4 text-[9px]" />
                      <p className="text-sm font-medium text-foreground truncate">
                        {t.createdBy.name}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              {t.assignee && (
                <div className="flex items-start gap-3">
                  <User className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Técnico</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Initials name={t.assignee.name} className="h-4 w-4 text-[9px]" />
                      <p className="text-sm font-medium text-foreground truncate">
                        {t.assignee.name}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Calendar className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Criado em</p>
                  <p className="text-sm font-medium text-foreground">
                    {formatDateTime(t.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock4 className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Atualizado em</p>
                  <p className="text-sm font-medium text-foreground">
                    {formatDateTime(t.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Status
            </h3>
            <Select value={t.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="OPEN">Aberto</SelectItem>
                <SelectItem value="TRIAGE">Triagem</SelectItem>
                <SelectItem value="IN_PROGRESS">Em andamento</SelectItem>
                <SelectItem value="WAITING">Aguardando</SelectItem>
                <SelectItem value="RESOLVED">Resolvido</SelectItem>
                <SelectItem value="CLOSED">Encerrado</SelectItem>
                <SelectItem value="CANCELED">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
