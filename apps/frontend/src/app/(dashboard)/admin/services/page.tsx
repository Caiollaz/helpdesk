"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Ban, CircleCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageTitle } from "@/features/admin/components/admin-ui";
import { cn } from "@/lib/utils";
import { useServices, type Service } from "@/features/admin/hooks/use-services";

const fieldClass =
  "h-10 rounded-none border-0 border-b border-input bg-transparent px-0 text-base focus-visible:border-brand focus-visible:ring-0";
const labelClass = "text-xs font-bold uppercase tracking-wide text-gray-400";

const cols =
  "grid grid-cols-[minmax(240px,1.4fr)_minmax(140px,1fr)_110px_150px_44px] items-center gap-4";

function formatPrice(cents: number) {
  return `R$ ${(cents / 100).toFixed(2).replace(".", ",")}`;
}

function ServiceModal({
  open,
  title,
  service,
  onClose,
}: {
  open: boolean;
  title: string;
  service?: Service;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 px-6 py-6">
          <div className="space-y-1.5">
            <Label className={labelClass}>Título</Label>
            <Input
              className={fieldClass}
              placeholder="Nome do serviço"
              defaultValue={service?.name}
            />
          </div>
          <div className="space-y-1.5">
            <Label className={labelClass}>Valor</Label>
            <div className="flex items-center gap-2 border-b border-input">
              <span className="text-base font-bold text-foreground">R$</span>
              <Input
                className={`${fieldClass} border-0`}
                placeholder="0,00"
                defaultValue={service ? String(service.price / 100) : undefined}
              />
            </div>
          </div>
        </div>
        <div className="border-t px-6 py-4">
          <Button size="lg" className="h-11 w-full rounded-lg" onClick={onClose}>
            Salvar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminServicesPage() {
  const { data: servicesData, isLoading } = useServices();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  const services = servicesData ?? [];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <PageTitle>Serviços</PageTitle>
        <Button
          size="lg"
          className="h-11 gap-2 rounded-lg px-5"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="size-4" /> Novo
        </Button>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/5">
        <div className={`${cols} border-b px-6 py-4 text-sm text-gray-400`}>
          <span>Título</span>
          <span>Valor</span>
          <span>Status</span>
          <span />
          <span />
        </div>
        <div className="divide-y">
          {isLoading ? (
            <div className="px-6 py-12 text-center text-gray-400">Carregando...</div>
          ) : services.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400">Nenhum serviço encontrado</div>
          ) : (
            services.map((s) => (
              <div key={s.id} className={`${cols} px-6 py-4 text-sm`}>
                <span className="font-bold text-foreground">{s.name}</span>
                <span className="text-foreground">{formatPrice(s.price)}</span>
                <span>
                  <span
                    className={cn(
                      "inline-flex rounded-full px-3 py-1 text-xs font-medium",
                      s.active
                        ? "bg-feedback-done/10 text-feedback-done"
                        : "bg-feedback-danger/10 text-feedback-danger",
                    )}
                  >
                    {s.active ? "Ativo" : "Inativo"}
                  </span>
                </span>
                <button className="flex items-center gap-2 text-sm font-medium text-gray-300 transition-colors hover:text-foreground">
                  {s.active ? (
                    <>
                      <Ban className="size-4" /> Desativar
                    </>
                  ) : (
                    <>
                      <CircleCheck className="size-4" /> Reativar
                    </>
                  )}
                </button>
                <button
                  onClick={() => setEditing(s)}
                  className="flex size-8 items-center justify-center rounded-md border bg-card text-gray-300 transition-colors hover:bg-muted"
                >
                  <Pencil className="size-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <ServiceModal
        open={createOpen}
        title="Cadastro de serviço"
        onClose={() => setCreateOpen(false)}
      />
      <ServiceModal
        open={!!editing}
        title="Serviço"
        service={editing ?? undefined}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}
