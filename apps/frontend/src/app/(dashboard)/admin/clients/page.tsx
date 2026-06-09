"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Initials, PageTitle } from "@/features/admin/components/admin-ui";
import { useClients } from "@/features/admin/hooks/use-users";
import type { AuthUser } from "@/features/auth/stores/auth.store";

const fieldClass =
  "h-10 rounded-none border-0 border-b border-input bg-transparent px-0 text-base focus-visible:border-brand focus-visible:ring-0";
const labelClass = "text-xs font-bold uppercase tracking-wide text-gray-400";

const cols =
  "grid grid-cols-[minmax(220px,1fr)_minmax(260px,1.4fr)_92px] items-center gap-4";

function iconBtn(extra = "") {
  return `flex size-9 items-center justify-center rounded-md border bg-card transition-colors hover:bg-muted ${extra}`;
}

export default function AdminClientsPage() {
  const { data: clientsData, isLoading } = useClients();
  const [editing, setEditing] = useState<AuthUser | null>(null);
  const [deleting, setDeleting] = useState<AuthUser | null>(null);

  const clients = clientsData ?? [];

  return (
    <div className="p-8">
      <PageTitle>Clientes</PageTitle>

      <div className="mt-6 overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/5">
        <div className={`${cols} border-b px-6 py-4 text-sm text-gray-400`}>
          <span>Nome</span>
          <span>E-mail</span>
          <span />
        </div>
        <div className="divide-y">
          {isLoading ? (
            <div className="px-6 py-12 text-center text-gray-400">Carregando...</div>
          ) : clients.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400">Nenhum cliente encontrado</div>
          ) : (
            clients.map((c) => (
              <div key={c.id} className={`${cols} px-6 py-4 text-sm`}>
                <span className="flex items-center gap-3">
                  <Initials name={c.name} />
                  <span className="font-bold text-foreground">{c.name}</span>
                </span>
                <span className="text-gray-300">{c.email}</span>
                <span className="flex gap-2">
                  <button
                    onClick={() => setDeleting(c)}
                    className={iconBtn("text-feedback-danger")}
                  >
                    <Trash2 className="size-4" />
                  </button>
                  <button
                    onClick={() => setEditing(c)}
                    className={iconBtn("text-gray-300")}
                  >
                    <Pencil className="size-4" />
                  </button>
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-lg">
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle className="text-lg font-bold">Cliente</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 px-6 py-6">
            <Initials name={editing?.name ?? ""} className="h-14 w-14 text-base" />
            <div className="space-y-1.5">
              <Label className={labelClass}>Nome</Label>
              <Input className={fieldClass} defaultValue={editing?.name} />
            </div>
            <div className="space-y-1.5">
              <Label className={labelClass}>E-mail</Label>
              <Input
                type="email"
                className={fieldClass}
                defaultValue={editing?.email}
              />
            </div>
          </div>
          <div className="border-t px-6 py-4">
            <Button
              size="lg"
              className="h-11 w-full rounded-lg"
              onClick={() => setEditing(null)}
            >
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-lg">
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle className="text-lg font-bold">
              Excluir cliente
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 px-6 py-6 text-foreground">
            <p>
              Deseja realmente excluir{" "}
              <span className="font-bold">{deleting?.name}</span>?
            </p>
            <p className="text-gray-300">
              Ao excluir, todos os chamados deste cliente serão removidos e esta
              ação não poderá ser desfeita.
            </p>
          </div>
          <div className="flex gap-3 border-t px-6 py-4">
            <Button
              variant="secondary"
              size="lg"
              className="h-11 flex-1 rounded-lg"
              onClick={() => setDeleting(null)}
            >
              Cancelar
            </Button>
            <Button
              size="lg"
              className="h-11 flex-1 rounded-lg"
              onClick={() => setDeleting(null)}
            >
              Sim, excluir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
