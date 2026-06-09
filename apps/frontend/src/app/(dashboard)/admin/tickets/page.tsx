"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import {
  Initials,
  PageTitle,
  TicketStatusBadge,
  type TicketStatus,
} from "@/features/admin/components/admin-ui";
import { useTickets } from "@/features/tickets/hooks/use-tickets";

type Row = {
  id: string;
  updatedAt: string;
  title: string;
  category: string;
  client: string;
  technician: string;
  status: TicketStatus;
  code: number;
};

const cols =
  "grid grid-cols-[80px_150px_minmax(220px,1fr)_120px_170px_170px_150px_44px] items-center gap-4";

function formatDate(d: string) {
  return new Date(d).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPrice(cents: number) {
  return `R$ ${(cents / 100).toFixed(2).replace(".", ",")}`;
}

export default function AdminTicketsPage() {
  const router = useRouter();
  const { data: ticketsData, isLoading } = useTickets();

  const rows: Row[] = (ticketsData ?? []).map((t: any) => ({
    id: t.id,
    code: t.code,
    updatedAt: formatDate(t.updatedAt),
    title: t.title,
    category: t.category?.name ?? "-",
    client: t.createdBy?.name ?? "-",
    technician: t.assignee?.name ?? "-",
    status: t.status as TicketStatus,
  }));

  return (
    <div className="p-8">
      <PageTitle>Chamados</PageTitle>

      <div className="mt-6 overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/5">
        <div
          className={`${cols} border-b px-6 py-4 text-sm text-gray-400`}
        >
          <span>#</span>
          <span>Atualizado em</span>
          <span>Título e Categoria</span>
          <span />
          <span>Cliente</span>
          <span>Técnico</span>
          <span>Status</span>
          <span />
        </div>
        <div className="divide-y">
          {isLoading ? (
            <div className="px-6 py-12 text-center text-gray-400">Carregando...</div>
          ) : rows.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400">Nenhum chamado encontrado</div>
          ) : (
            rows.map((t) => (
              <div
                key={t.id}
                onClick={() => router.push(`/admin/tickets/${t.id}`)}
                className={`${cols} cursor-pointer px-6 py-4 text-sm transition-colors hover:bg-muted`}
              >
                <span className="font-medium text-gray-300">{String(t.code).padStart(5, "0")}</span>
                <span className="text-gray-400">{t.updatedAt}</span>
                <span className="flex flex-col">
                  <span className="font-bold text-foreground">{t.title}</span>
                  <span className="text-gray-400">{t.category}</span>
                </span>
                <span />
                <span className="flex items-center gap-2">
                  <Initials name={t.client} className="h-7 w-7" />
                  <span className="text-foreground">{t.client}</span>
                </span>
                <span className="flex items-center gap-2">
                  <Initials name={t.technician} className="h-7 w-7" />
                  <span className="text-foreground">{t.technician}</span>
                </span>
                <span>
                  <TicketStatusBadge status={t.status} />
                </span>
                <Link
                  href={`/admin/tickets/${t.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex size-8 items-center justify-center rounded-md border bg-card text-gray-300 transition-colors hover:bg-muted"
                >
                  <Pencil className="size-4" />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
