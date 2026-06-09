"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@/features/auth/hooks/use-auth";

const fieldClass =
  "h-10 rounded-none border-0 border-b border-input bg-transparent px-0 text-base focus-visible:border-brand focus-visible:ring-0";
const labelClass =
  "text-xs font-bold uppercase tracking-wide text-gray-400";

export function CadastroForm() {
  const router = useRouter();
  const register = useRegister();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    register.mutate(
      { name, email, password, role: "VIEWER" },
      {
        onSuccess: () => router.push("/client/tickets"),
      },
    );
  }

  return (
    <div>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">Crie sua conta</h1>
        <p className="text-sm text-muted-foreground">
          Informe seu nome, e-mail e senha
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="name" className={labelClass}>
            Nome
          </Label>
          <Input
            id="name"
            placeholder="Digite o nome completo"
            className={fieldClass}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email" className={labelClass}>
            E-mail
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="exemplo@mail.com"
            className={fieldClass}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password" className={labelClass}>
            Senha
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="Digite sua senha"
            className={fieldClass}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {register.error && (
          <p className="text-sm text-red-500">
            {(register.error as Error).message}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-md"
          disabled={register.isPending}
        >
          {register.isPending ? "Cadastrando..." : "Cadastrar"}
        </Button>
      </form>

      <div className="mt-10 border-t pt-6">
        <p className="font-bold text-foreground">Já tem uma conta?</p>
        <p className="mb-3 text-sm text-muted-foreground">Acesse agora mesmo</p>
        <Button
          variant="outline"
          size="lg"
          className="h-11 w-full rounded-md"
          nativeButton={false}
          render={<Link href="/login">Acessar conta</Link>}
        />
      </div>
    </div>
  );
}
