"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useRegister } from "@/features/auth/hooks/use-auth";
import { useUpdateUser } from "@/features/admin/hooks/use-users";

const fieldClass =
  "h-10 rounded-none border-0 border-b border-input bg-transparent px-0 text-base focus-visible:border-brand focus-visible:ring-0";
const labelClass = "text-xs font-bold uppercase tracking-wide text-gray-400";

const periods = [
  { label: "Manhã", slots: ["07:00", "08:00", "09:00", "10:00", "11:00", "12:00"] },
  { label: "Tarde", slots: ["13:00", "14:00", "15:00", "16:00", "17:00", "18:00"] },
  { label: "Noite", slots: ["19:00", "20:00", "21:00", "22:00", "23:00"] },
];

export function TechnicianForm({
  userId,
  defaultName = "",
  defaultEmail = "",
  defaultSelected = [],
}: {
  userId?: string;
  defaultName?: string;
  defaultEmail?: string;
  defaultSelected?: string[];
}) {
  const router = useRouter();
  const registerMutation = useRegister();
  const updateMutation = useUpdateUser();
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [selected, setSelected] = useState<Set<string>>(
    new Set(defaultSelected),
  );
  const [error, setError] = useState("");

  function toggle(slot: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slot)) next.delete(slot);
      else next.add(slot);
      return next;
    });
  }

  function handleSave() {
    setError("");

    if (userId) {
      updateMutation.mutate(
        { id: userId, name, ...(password ? { password } : {}) },
        { onSuccess: () => router.push("/admin/technicians") },
      );
    } else {
      if (!password) {
        setError("Senha é obrigatória");
        return;
      }
      registerMutation.mutate(
        { name, email, password, role: "MEMBER" },
        { onSuccess: () => router.push("/admin/technicians") },
      );
    }
  }

  const isPending = registerMutation.isPending || updateMutation.isPending;
  const mutationError = registerMutation.error || updateMutation.error;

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
          <h1 className="text-2xl font-bold text-brand">Perfil de técnico</h1>
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="lg"
            className="h-11 rounded-lg px-5"
            onClick={() => router.back()}
          >
            Cancelar
          </Button>
          <Button
            size="lg"
            className="h-11 rounded-lg px-6"
            onClick={handleSave}
            disabled={isPending}
          >
            {isPending ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </div>

      {(error || mutationError) && (
        <p className="mt-4 text-sm text-red-500">{error || (mutationError as Error).message}</p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="h-fit rounded-2xl bg-card p-6 ring-1 ring-foreground/5">
          <h2 className="text-lg font-bold text-foreground">Dados pessoais</h2>
          <p className="mt-1 text-sm text-gray-400">
            Defina as informações do perfil de técnico
          </p>

          <div className="mt-6 space-y-5">
            <div className="space-y-1.5">
              <Label className={labelClass}>Nome</Label>
              <Input
                className={fieldClass}
                placeholder="Nome completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className={labelClass}>E-mail</Label>
              <Input
                type="email"
                className={fieldClass}
                placeholder="exemplo@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!!userId}
              />
            </div>
            <div className="space-y-1.5">
              <Label className={labelClass}>Senha</Label>
              <Input
                type="password"
                className={fieldClass}
                placeholder={userId ? "Nova senha (opcional)" : "Defina a senha de acesso"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="text-xs italic text-gray-400">Mínimo de 6 dígitos</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/5">
          <h2 className="text-lg font-bold text-foreground">
            Horários de atendimento
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Selecione os horários de disponibilidade do técnico para atendimento
          </p>

          <div className="mt-6 space-y-6">
            {periods.map((p) => (
              <div key={p.label}>
                <p className={labelClass}>{p.label}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {p.slots.map((slot) => {
                    const active = selected.has(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggle(slot)}
                        className={cn(
                          "rounded-full border px-5 py-2 text-sm font-bold transition-colors",
                          active
                            ? "border-brand bg-brand text-white"
                            : "text-gray-300 hover:border-brand",
                        )}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
