"use client";

import { useRouter } from "next/navigation";
import { useState, useCallback } from "react";
import { useTickets } from "@/features/tickets/hooks/use-tickets";
import { useUpdateTicket } from "@/features/tickets/hooks/use-update-ticket";
import { useTicketUIStore } from "@/features/tickets/stores/ticket-ui.store";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { LayoutList, Columns3, Clock4, Filter } from "lucide-react";
import { TicketStatusBadge, Initials } from "@/features/admin/components/admin-ui";
import type { Ticket, TicketStatus } from "@/features/tickets/types/ticket.types";
import { TICKET_STATUSES } from "@/features/tickets/types/ticket.types";

const STATUS_COLUMNS: { key: TicketStatus; label: string; color: string }[] = [
  { key: "OPEN", label: "Aberto", color: "bg-feedback-open" },
  { key: "TRIAGE", label: "Triagem", color: "bg-purple-500" },
  { key: "IN_PROGRESS", label: "Em atendimento", color: "bg-feedback-progress" },
  { key: "WAITING", label: "Aguardando", color: "bg-orange-500" },
  { key: "RESOLVED", label: "Resolvido", color: "bg-blue-500" },
  { key: "CLOSED", label: "Encerrado", color: "bg-feedback-done" },
  { key: "CANCELED", label: "Cancelado", color: "bg-feedback-danger" },
];

const priorityDot: Record<string, string> = {
  LOW: "bg-gray-400",
  MEDIUM: "bg-blue-500",
  HIGH: "bg-orange-500",
  URGENT: "bg-red-500",
};

const priorityLabelShort: Record<string, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
  URGENT: "Urgente",
};

const statusDot: Record<string, string> = {
  OPEN: "bg-feedback-open",
  TRIAGE: "bg-purple-500",
  IN_PROGRESS: "bg-feedback-progress",
  WAITING: "bg-orange-500",
  RESOLVED: "bg-blue-500",
  CLOSED: "bg-feedback-done",
  CANCELED: "bg-feedback-danger",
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

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/* ─── Kanban Card ─── */

function TicketCard({
  ticket,
  isDragging,
  onDragStart,
  onDragEnd,
}: {
  ticket: any;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
}) {
  const router = useRouter();

  function handleClick(_e: React.MouseEvent) {
    if (isDragging) return;
    router.push(`/admin/tickets/${ticket.id}`);
  }

  return (
    <button
      draggable
      onClick={handleClick}
      onDragStart={(e) => onDragStart(e, ticket.id)}
      onDragEnd={onDragEnd}
      className={cn(
        "w-full min-h-37 rounded-md border bg-card p-3.5 text-left shadow-sm transition-all hover:border-brand/60 hover:bg-accent/50 hover:shadow cursor-grab active:cursor-grabbing flex flex-col",
        isDragging && "opacity-40 scale-95 shadow-none",
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-mono text-muted-foreground">
          #{String(ticket.code).padStart(5, "0")}
        </span>
        <div
          className={cn(
            "h-2 w-2 rounded-full shrink-0",
            priorityDot[ticket.priority] ?? "bg-gray-400",
          )}
        />
      </div>
      <p className="text-sm font-medium text-foreground line-clamp-3 leading-snug flex-1">
        {ticket.title}
      </p>
      <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-border/50">
        <Initials name={ticket.assignee?.name ?? ticket.createdBy?.name ?? "?"} className="h-4 w-4 text-[9px]" />
        <span className="text-[10px] text-muted-foreground truncate">
          {ticket.assignee?.name ?? ticket.createdBy?.name ?? "—"}
        </span>
      </div>
    </button>
  );
}

/* ─── Column Filter ─── */

function ColumnFilter({
  visible,
  onToggle,
}: {
  visible: Set<TicketStatus>;
  onToggle: (key: TicketStatus) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1">
            <Filter className="size-3.5" />
            Colunas
          </Button>
        }
      />
      <PopoverContent className="w-52 p-2">
        <div className="text-xs font-medium text-muted-foreground mb-1.5 px-1">
          Mostrar colunas
        </div>
        {STATUS_COLUMNS.map((col) => {
          const active = visible.has(col.key);
          return (
            <button
              key={col.key}
              onClick={() => onToggle(col.key)}
              className={cn(
                "flex items-center gap-2 w-full rounded-sm px-1.5 py-1 text-xs transition-colors text-left",
                active
                  ? "text-foreground bg-accent"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50",
              )}
            >
              <div
                className={cn(
                  "h-2.5 w-2.5 rounded-full shrink-0 transition-opacity",
                  col.color,
                  active ? "opacity-100" : "opacity-25",
                )}
              />
              {col.label}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}

/* ─── Kanban Board ─── */

function KanbanBoard({ tickets }: { tickets: any[] }) {
  const updateTicket = useUpdateTicket();
  const [visibleColumns, setVisibleColumns] = useState<Set<TicketStatus>>(
    () => new Set(TICKET_STATUSES),
  );
  const [draggedTicketId, setDraggedTicketId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TicketStatus | null>(null);

  function toggleColumn(key: TicketStatus) {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size <= 1) return prev;
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  const handleDragStart = useCallback((e: React.DragEvent, id: string) => {
    setDraggedTicketId(id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedTicketId(null);
    setDragOverColumn(null);
  }, []);

  function handleDrop(colKey: TicketStatus) {
    if (!draggedTicketId) return;
    const ticket = tickets.find((t: any) => t.id === draggedTicketId);
    if (!ticket || ticket.status === colKey) {
      setDraggedTicketId(null);
      setDragOverColumn(null);
      return;
    }
    updateTicket.mutate({ id: draggedTicketId, status: colKey });
    setDraggedTicketId(null);
    setDragOverColumn(null);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  const columns = STATUS_COLUMNS.filter((c) => visibleColumns.has(c.key));

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex items-center gap-2 mb-3 shrink-0">
        <ColumnFilter visible={visibleColumns} onToggle={toggleColumn} />
      </div>
      <div className="flex-1 min-h-0 overflow-auto">
        <div className="flex gap-4 h-full min-w-max pb-2">
          {columns.map((col) => {
            const items = tickets.filter((t: any) => t.status === col.key);
            const isDropTarget = dragOverColumn === col.key;
            return (
              <div
                key={col.key}
                className={cn(
                  "flex w-[272px] shrink-0 flex-col rounded-lg transition-colors",
                  isDropTarget && "bg-accent/40 ring-2 ring-brand/30",
                )}
                onDragOver={(e) => {
                  handleDragOver(e);
                  setDragOverColumn(col.key);
                }}
                onDragEnter={() => setDragOverColumn(col.key)}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={() => handleDrop(col.key)}
              >
                <div className="flex items-center gap-2 mb-3 shrink-0 px-0.5">
                  <div className={cn("h-2.5 w-2.5 rounded-full", col.color)} />
                  <span className="text-sm font-semibold text-foreground">{col.label}</span>
                  <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                    {items.length}
                  </span>
                </div>
                <div
                  className={cn(
                    "flex flex-col gap-2 overflow-y-auto flex-1 min-h-0 pr-1 px-0.5 rounded-md transition-colors",
                    isDropTarget && "bg-accent/20",
                  )}
                >
                  {items.map((ticket: any) => (
                    <TicketCard
                      key={ticket.id}
                      ticket={ticket}
                      isDragging={draggedTicketId === ticket.id}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    />
                  ))}
                  {items.length === 0 && (
                    <div
                      className={cn(
                        "flex items-center justify-center min-h-[100px] rounded-md border border-dashed border-border/60 transition-colors",
                        isDropTarget && "border-brand/40 bg-brand/5",
                      )}
                    >
                      <p className="text-xs text-muted-foreground">
                        {isDropTarget ? "Soltar aqui" : "Vazio"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── Linear-style List ─── */

function ListView({ tickets }: { tickets: any[] }) {
  const router = useRouter();

  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="flex items-center px-3 py-2 text-xs font-medium text-muted-foreground border-b">
        <span className="w-16">#</span>
        <span className="flex-1">Título</span>
        <span className="w-36">Cliente</span>
        <span className="w-36">Técnico</span>
        <span className="w-32">Status</span>
        <span className="w-20">Prioridade</span>
        <span className="w-24 text-right">Data</span>
      </div>

      {tickets.length === 0 ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          Nenhum chamado encontrado
        </div>
      ) : (
        <div>
          {tickets.map((ticket: any) => (
            <button
              key={ticket.id}
              onClick={() => router.push(`/admin/tickets/${ticket.id}`)}
              className="flex items-center w-full px-3 py-2.5 text-sm border-b border-border/50 hover:bg-muted/40 transition-colors text-left"
            >
              <span className="w-16 font-mono text-xs text-muted-foreground shrink-0">
                {String(ticket.code).padStart(5, "0")}
              </span>
              <span className="flex-1 font-medium text-foreground truncate pr-4">
                {ticket.title}
              </span>
              <span className="w-36 shrink-0 flex items-center gap-1.5">
                <Initials name={ticket.createdBy?.name ?? "?"} className="h-4 w-4 text-[9px]" />
                <span className="text-xs text-muted-foreground truncate">
                  {ticket.createdBy?.name ?? "—"}
                </span>
              </span>
              <span className="w-36 shrink-0 flex items-center gap-1.5">
                <Initials name={ticket.assignee?.name ?? "?"} className="h-4 w-4 text-[9px]" />
                <span className="text-xs text-muted-foreground truncate">
                  {ticket.assignee?.name ?? "—"}
                </span>
              </span>
              <span className="w-32 shrink-0 flex items-center gap-1.5">
                <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", statusDot[ticket.status] ?? "bg-gray-400")} />
                <span className="text-xs text-muted-foreground">
                  {statusLabel[ticket.status] ?? ticket.status}
                </span>
              </span>
              <span className="w-20 shrink-0 flex items-center gap-1.5">
                <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", priorityDot[ticket.priority] ?? "bg-gray-400")} />
                <span className="text-xs text-muted-foreground">
                  {priorityLabelShort[ticket.priority] ?? ticket.priority}
                </span>
              </span>
              <span className="w-24 text-xs text-muted-foreground text-right shrink-0">
                {formatDate(ticket.createdAt)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Page ─── */

export default function AdminTicketsPage() {
  const { data: ticketsData, isLoading } = useTickets();
  const viewMode = useTicketUIStore((s) => s.viewMode);
  const setViewMode = useTicketUIStore((s) => s.setViewMode);

  const tickets: any[] = ticketsData ?? [];

  return (
    <div className="flex flex-col flex-1 min-h-0 p-6">
      <div className="flex items-center justify-between mb-5 shrink-0">
        <h1 className="text-lg font-bold text-foreground">Chamados</h1>
        <div className="flex items-center gap-0.5 rounded-md border p-0.5">
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={() => setViewMode("list")}
          >
            <LayoutList className="size-3.5 mr-1" />
            Lista
          </Button>
          <Button
            variant={viewMode === "board" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={() => setViewMode("board")}
          >
            <Columns3 className="size-3.5 mr-1" />
            Kanban
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center flex-1">
          <Clock4 className="size-5 text-muted-foreground animate-spin" />
        </div>
      ) : viewMode === "board" ? (
        <KanbanBoard tickets={tickets} />
      ) : (
        <ListView tickets={tickets} />
      )}
    </div>
  );
}
