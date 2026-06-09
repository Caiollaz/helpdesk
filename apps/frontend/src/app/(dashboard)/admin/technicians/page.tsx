"use client";

import Link from "next/link";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Initials, PageTitle } from "@/features/admin/components/admin-ui";
import { useTechnicians } from "@/features/admin/hooks/use-users";

const cols =
  "grid grid-cols-[minmax(200px,1fr)_minmax(220px,1fr)_minmax(280px,1.2fr)_44px] items-center gap-4";

export default function AdminTechniciansPage() {
  const { data: techsData, isLoading } = useTechnicians();
  const technicians = techsData ?? [];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <PageTitle>Técnicos</PageTitle>
        <Button
          size="lg"
          className="h-11 gap-2 rounded-lg px-5"
          nativeButton={false}
          render={
            <Link href="/admin/technicians/new">
              <Plus className="size-4" /> Novo
            </Link>
          }
        />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/5">
        <div className={`${cols} border-b px-6 py-4 text-sm text-gray-400`}>
          <span>Nome</span>
          <span>E-mail</span>
          <span>Função</span>
          <span />
        </div>
        <div className="divide-y">
          {isLoading ? (
            <div className="px-6 py-12 text-center text-gray-400">Carregando...</div>
          ) : technicians.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400">Nenhum técnico encontrado</div>
          ) : (
            technicians.map((t) => (
              <div key={t.id} className={`${cols} px-6 py-4 text-sm`}>
                <span className="flex items-center gap-3">
                  <Initials name={t.name} />
                  <span className="font-bold text-foreground">{t.name}</span>
                </span>
                <span className="text-gray-300">{t.email}</span>
                <span className="text-gray-300">
                  <span className="rounded-full border px-3 py-1 text-xs">{t.role}</span>
                </span>
                <Link
                  href={`/admin/technicians/${t.id}`}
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
