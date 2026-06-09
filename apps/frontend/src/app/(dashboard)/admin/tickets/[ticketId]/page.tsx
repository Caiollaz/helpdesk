"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock4, CircleCheck } from "lucide-react";
import { Initials, TicketStatusBadge } from "@/features/admin/components/admin-ui";
import { useTicket } from "@/features/tickets/hooks/use-tickets";

const labelClass = "text-sm font-bold text-gray-400";

function formatDate(d: string) {
  return new Date(d).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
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
  const { data: t, isLoading } = useTicket(ticketId);

  if (isLoading) {
    return <div className="p-8 text-gray-400">Carregando...</div>;
  }

  if (!t) {
    return <div className="p-8 text-gray-400">Chamado não encontrado</div>;
  }

  const ticket = t as any;

  return (
    <div className="p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground hover:text-brand"
          >
            <ArrowLeft className="size-4" /> Voltar
          </button>
          <h1 className="text-2xl font-bold text-brand">Chamado detalhado</h1>
        </div>
        <div className="flex gap-3">
          {ticket.status === "OPEN" || ticket.status === "TRIAGE" ? (
            <button className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-medium text-secondary-foreground transition-colors hover:bg-gray-500">
              <Clock4 className="size-4" /> Em atendimento
            </button>
          ) : null}
          {ticket.status === "RESOLVED" ? (
            <button className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-medium text-secondary-foreground transition-colors hover:bg-gray-500">
              <CircleCheck className="size-4" /> Encerrado
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/5">
          <div className="flex items-start justify-between">
            <span className="font-medium text-gray-300">
              #{String(ticket.code).padStart(5, "0")}
            </span>
            <TicketStatusBadge status={ticket.status} />
          </div>
          <h2 className="mt-2 text-xl font-bold text-foreground">
            {ticket.title}
          </h2>

          <div className="mt-6 space-y-1.5">
            <p className={labelClass}>Descrição</p>
            <p className="text-foreground">{ticket.description}</p>
          </div>

          {ticket.category && (
            <div className="mt-6 space-y-1.5">
              <p className={labelClass}>Categoria</p>
              <p className="text-foreground">{ticket.category.name}</p>
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <p className={labelClass}>Criado em</p>
              <p className="text-foreground">{formatDate(ticket.createdAt)}</p>
            </div>
            <div className="space-y-1.5">
              <p className={labelClass}>Atualizado em</p>
              <p className="text-foreground">{formatDate(ticket.updatedAt)}</p>
            </div>
          </div>

          {ticket.createdBy && (
            <div className="mt-6 space-y-2">
              <p className={labelClass}>Cliente</p>
              <div className="flex items-center gap-2">
                <Initials name={ticket.createdBy.name} className="h-7 w-7" />
                <span className="text-foreground">{ticket.createdBy.name}</span>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-2">
            <p className={labelClass}>Prioridade</p>
            <span className="text-foreground">{ticket.priority}</span>
          </div>
        </div>

        <div className="h-fit rounded-2xl bg-card p-6 ring-1 ring-foreground/5">
          <p className={labelClass}>Técnico responsável</p>
          {ticket.assignee ? (
            <div className="mt-2 flex items-center gap-3">
              <Initials name={ticket.assignee.name} />
              <div className="flex flex-col leading-tight">
                <span className="font-medium text-foreground">{ticket.assignee.name}</span>
                <span className="text-sm text-gray-400">{ticket.assignee.email}</span>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-gray-400">Não atribuído</p>
          )}

          {ticket.resolvedAt && (
            <>
              <p className={`${labelClass} mt-6`}>Resolvido em</p>
              <p className="mt-2 text-foreground">{formatDate(ticket.resolvedAt)}</p>
            </>
          )}
          {ticket.closedAt && (
            <>
              <p className={`${labelClass} mt-6`}>Fechado em</p>
              <p className="mt-2 text-foreground">{formatDate(ticket.closedAt)}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
