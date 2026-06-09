# Arquitetura do Monorepo

## Visão geral

Este projeto é um monorepo composto por duas aplicações principais:

```txt
apps/
├── frontend/    # Next.js
└── backend/     # NestJS
```

O frontend é responsável pela interface, autenticação visual, telas, navegação, cache de UI e consumo da API.

O backend é responsável por regra de negócio, autenticação real, autorização, persistência, banco de dados, validações críticas, auditoria e integrações futuras.

## Stack

### Frontend

```txt
Next.js 16
React 19
TypeScript
Tailwind CSS
shadcn/ui
Zustand
TanStack Table
dnd-kit
nuqs
```

### Backend

```txt
NestJS
TypeScript
Drizzle ORM
PostgreSQL
Zod ou class-validator
JWT/Auth
OpenAPI/Swagger
```

### Monorepo

```txt
pnpm workspaces
Turborepo
Biome
Docker
Dokploy
```

---

# Estrutura raiz

```txt
/
├── apps/
│   ├── frontend/
│   └── backend/
│
├── packages/
│   ├── shared/
│   ├── ui/
│   └── config/
│
├── docs/
│   ├── architecture.md
│   ├── business-rules.md
│   ├── backend-modules.md
│   ├── frontend-architecture.md
│   ├── database.md
│   ├── design-system.md
│   └── roadmap.md
│
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
└── biome.json
```

## `apps/frontend`

Aplicação Next.js.

Responsável por:

```txt
Telas
Layouts
Rotas
Componentes visuais
Estado local de UI
Consumo da API
Cache de requests
Tabela
Kanban
Command menu
Filtros
```

Não deve conter:

```txt
Regra de negócio crítica
Acesso direto ao banco
Drizzle schema
Repositories
Validação de permissão como fonte de verdade
```

## `apps/backend`

API NestJS.

Responsável por:

```txt
Controllers
Services
Repositories
Entities
DTOs
Autenticação
Autorização
Validação
Drizzle ORM
Migrations
Auditoria
Regras de negócio
```

## `packages/shared`

Pacote compartilhado entre frontend e backend.

Pode conter:

```txt
Enums
Tipos públicos
Schemas Zod compartilháveis
Constantes não sensíveis
Helpers puros
```

Não deve conter:

```txt
Conexão com banco
Segredos
Repositories
Services
Código dependente de NestJS
Código dependente de Next.js
```

## `packages/ui`

Opcional.

Usar apenas se houver intenção real de compartilhar componentes entre apps.

Como o monorepo inicialmente tem só um frontend, esse pacote pode ser adiado.

## `packages/config`

Configurações compartilhadas:

```txt
tsconfig
biome
eslint, se usado
tailwind preset, se necessário
```

---

# Comunicação Frontend -> Backend

O frontend deve consumir o backend via HTTP.

```txt
Next.js -> NestJS API -> Services -> Repositories -> Drizzle -> PostgreSQL
```

Não usar:

```txt
Next.js -> Drizzle -> PostgreSQL
```

## Motivo

Separar fronteiras de responsabilidade.

O backend é a fonte de verdade. Isso deixa o produto mais preparado para:

```txt
App mobile
API pública
Webhooks
Integrações
Permissões avançadas
Multiempresa
Auditoria
```

---

# Organização do Backend NestJS

Este documento descreve os padrões de organização dos módulos no backend NestJS.

A regra principal é: **o módulo deve crescer de forma previsível sem misturar controller, service, dto, repository e entity na raiz.**

## Padrão 1: DTOs na camada `application/`

Usado em módulos com múltiplos controllers, múltiplos services ou tendência clara de crescimento.

```txt
<modulo>/
├── <modulo>.module.ts
├── application/
│   ├── controller/
│   │   └── <entidade>.controller.ts
│   ├── dto/
│   │   ├── create-<entidade>.dto.ts
│   │   ├── update-<entidade>.dto.ts
│   │   └── list-<entidade>.query.dto.ts
│   └── service/
│       └── <entidade>.service.ts
└── domain/
    ├── repositories/
    │   └── <entidade>.repository.ts
    └── entities/
        └── <entidade>.entity.ts
```

## Quando usar

Usar este padrão em módulos como:

```txt
tickets
users
auth
organizations
billing
reports
```

## Exemplo: tickets

```txt
tickets/
├── tickets.module.ts
├── application/
│   ├── controller/
│   │   └── tickets.controller.ts
│   ├── dto/
│   │   ├── create-ticket.dto.ts
│   │   ├── update-ticket.dto.ts
│   │   ├── update-ticket-status.dto.ts
│   │   ├── assign-ticket.dto.ts
│   │   └── list-tickets.query.dto.ts
│   └── service/
│       ├── tickets.service.ts
│       └── ticket-status.service.ts
└── domain/
    ├── repositories/
    │   ├── tickets.repository.ts
    │   └── ticket-comments.repository.ts
    └── entities/
        ├── ticket.entity.ts
        └── ticket-comment.entity.ts
```

---

# Padrão 2: Estrutura simples

Usado em módulos pequenos, com apenas um controller, um service e baixa chance de crescimento imediato.

```txt
<modulo>/
├── <modulo>.module.ts
├── <modulo>.controller.ts
├── <modulo>.service.ts
├── <modulo>.repository.ts
├── dto/
│   ├── create-<entidade>.dto.ts
│   └── update-<entidade>.dto.ts
└── entities/
    └── <entidade>.entity.ts
```

## Quando usar

Usar este padrão em módulos como:

```txt
health
settings
categories
labels
```

## Exemplo: categories

```txt
categories/
├── categories.module.ts
├── categories.controller.ts
├── categories.service.ts
├── categories.repository.ts
├── dto/
│   ├── create-category.dto.ts
│   └── update-category.dto.ts
└── entities/
    └── category.entity.ts
```

---

# Regra de escolha entre os padrões

## Use Padrão 1 quando:

```txt
O módulo tem múltiplos controllers
O módulo tem múltiplos services
O módulo tem múltiplas entidades
O módulo contém regra de negócio relevante
O módulo tende a crescer
O módulo é central para o produto
```

## Use Padrão 2 quando:

```txt
O módulo é pequeno
O módulo tem CRUD simples
O módulo não tem regra de negócio relevante
O módulo tem baixa chance de crescimento
O módulo existe mais como suporte do domínio
```

## Regra prática

Se houver dúvida, usar **Padrão 1**.

Refatorar módulo grande depois custa mais caro do que começar organizado.

---

# Camadas do Backend

## Controller

Responsável por HTTP.

Pode:

```txt
Receber request
Validar DTO
Extrair usuário autenticado
Chamar service
Retornar response
```

Não pode:

```txt
Conter regra de negócio
Acessar banco diretamente
Montar query complexa
Decidir permissão sozinho
```

## DTO

Responsável pelo contrato de entrada.

Pode conter:

```txt
Validações
Transformações simples
Tipos de request
Query params
Body params
```

Não deve conter:

```txt
Regra de negócio
Acesso a banco
Dependência de repository
```

## Service

Responsável por regra de negócio.

Pode:

```txt
Validar transições de status
Validar permissões
Orquestrar repositories
Criar histórico
Disparar eventos futuros
Executar regras do domínio
```

Não deve:

```txt
Conhecer detalhes HTTP
Receber Request diretamente
Retornar Response do Express/Fastify
```

## Repository

Responsável por persistência.

Pode:

```txt
Usar Drizzle
Fazer queries
Inserir dados
Atualizar dados
Remover dados
Retornar entidades
```

Não deve:

```txt
Validar regra de negócio
Validar permissão
Conhecer controller
Conhecer DTO HTTP diretamente
```

## Entity

Representa estrutura de domínio.

Pode ser:

```txt
Classe de domínio
Tipo inferido do Drizzle
Objeto de retorno normalizado
```

No projeto com Drizzle, a entity pode ser um tipo derivado do schema ou uma classe quando houver comportamento de domínio relevante.

---

# Organização do Drizzle

O Drizzle deve ficar no backend.

```txt
apps/backend/src/database/
├── database.module.ts
├── database.provider.ts
├── schema/
│   ├── index.ts
│   ├── users.schema.ts
│   ├── tickets.schema.ts
│   ├── ticket-comments.schema.ts
│   ├── ticket-history.schema.ts
│   ├── categories.schema.ts
│   └── saved-views.schema.ts
└── migrations/
```

## Schema

Exemplo:

```ts
// apps/backend/src/database/schema/tickets.schema.ts

import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./users.schema";
import { categories } from "./categories.schema";

export const ticketStatusEnum = pgEnum("ticket_status", [
  "OPEN",
  "TRIAGE",
  "IN_PROGRESS",
  "WAITING",
  "RESOLVED",
  "CLOSED",
  "CANCELED",
]);

export const ticketPriorityEnum = pgEnum("ticket_priority", [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
]);

export const tickets = pgTable("tickets", {
  id: uuid("id").defaultRandom().primaryKey(),

  code: integer("code").notNull().unique(),

  title: text("title").notNull(),

  description: text("description").notNull(),

  status: ticketStatusEnum("status").default("OPEN").notNull(),

  priority: ticketPriorityEnum("priority").default("MEDIUM").notNull(),

  createdById: uuid("created_by_id")
    .notNull()
    .references(() => users.id),

  assigneeId: uuid("assignee_id").references(() => users.id),

  categoryId: uuid("category_id").references(() => categories.id),

  resolvedAt: timestamp("resolved_at"),
  closedAt: timestamp("closed_at"),
  canceledAt: timestamp("canceled_at"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Ticket = typeof tickets.$inferSelect;
export type NewTicket = typeof tickets.$inferInsert;
```

---

# Backend: módulo de tickets recomendado

```txt
tickets/
├── tickets.module.ts
├── application/
│   ├── controller/
│   │   └── tickets.controller.ts
│   ├── dto/
│   │   ├── assign-ticket.dto.ts
│   │   ├── create-ticket.dto.ts
│   │   ├── list-tickets.query.dto.ts
│   │   ├── update-ticket.dto.ts
│   │   └── update-ticket-status.dto.ts
│   └── service/
│       ├── tickets.service.ts
│       └── ticket-status.service.ts
└── domain/
    ├── entities/
    │   ├── ticket.entity.ts
    │   └── ticket-status.entity.ts
    └── repositories/
        ├── tickets.repository.ts
        └── ticket-history.repository.ts
```

## TicketsController

Responsável por rotas:

```txt
GET /tickets
GET /tickets/:id
POST /tickets
PATCH /tickets/:id
PATCH /tickets/:id/status
PATCH /tickets/:id/assign
DELETE /tickets/:id
```

## TicketsService

Responsável por:

```txt
Criar chamado
Listar chamados
Buscar chamado por id
Atualizar chamado
Validar transição de status
Atribuir responsável
Resolver chamado
Fechar chamado
Cancelar chamado
Registrar histórico
```

## TicketsRepository

Responsável por:

```txt
findMany
findById
create
update
updateStatus
assign
delete
```

---

# Frontend Next.js

## Estrutura

```txt
apps/frontend/src/
├── app/
│   ├── (auth)/
│   └── (dashboard)/
│       ├── layout.tsx
│       ├── tickets/
│       │   ├── page.tsx
│       │   └── [ticketId]/
│       │       └── page.tsx
│       └── settings/
│
├── features/
│   └── tickets/
│       ├── api/
│       │   ├── get-ticket.ts
│       │   ├── get-tickets.ts
│       │   ├── create-ticket.ts
│       │   ├── update-ticket.ts
│       │   └── update-ticket-status.ts
│       ├── components/
│       │   ├── ticket-board.tsx
│       │   ├── ticket-card.tsx
│       │   ├── ticket-detail.tsx
│       │   ├── ticket-filters.tsx
│       │   ├── ticket-list.tsx
│       │   └── ticket-row.tsx
│       ├── hooks/
│       │   ├── use-ticket-shortcuts.ts
│       │   └── use-ticket-view-mode.ts
│       ├── stores/
│       │   └── ticket-ui.store.ts
│       └── types/
│           └── ticket.types.ts
│
├── shared/
│   ├── components/
│   ├── lib/
│   └── config/
```

## Regra

Frontend não importa nada de:

```txt
apps/backend
database
drizzle
repositories
services
```

O frontend conversa com backend por API.

---

# Cache no Frontend

Como o backend NestJS será a fonte de verdade, o cache do Next deve ficar no consumo HTTP.

Exemplo:

```ts
export async function getTickets(params: GetTicketsParams) {
  "use cache";

  cacheTag("tickets");
  cacheTag("tickets:list");
  cacheLife("minutes");

  const searchParams = new URLSearchParams(params);

  const response = await fetch(`${process.env.API_URL}/tickets?${searchParams}`, {
    headers: {
      Authorization: `Bearer ${await getAccessToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error("Erro ao buscar chamados");
  }

  return response.json();
}
```

## Invalidação

Após mutation no frontend:

```txt
Criar chamado
Atualizar chamado
Alterar status
Atribuir responsável
Comentar
```

O Next deve invalidar as tags locais relacionadas.

O backend também deve manter consistência própria.

---

# Regras para Zustand

Zustand só pode guardar estado de UI:

```txt
viewMode: list | board
selectedTicketId
isCreateTicketModalOpen
isCommandMenuOpen
localFiltersDraft
draggingTicketId
sidebarCollapsed
```

Zustand não pode guardar:

```txt
Lista oficial de chamados
Usuário autenticado como fonte de verdade
Permissões críticas
Dados sensíveis
Cache persistente do banco
```

---

# Business Rules: Chamados

## Status

```txt
OPEN
TRIAGE
IN_PROGRESS
WAITING
RESOLVED
CLOSED
CANCELED
```

## Fluxo permitido

```txt
OPEN -> TRIAGE
OPEN -> IN_PROGRESS
OPEN -> CANCELED

TRIAGE -> IN_PROGRESS
TRIAGE -> WAITING
TRIAGE -> CANCELED

IN_PROGRESS -> WAITING
IN_PROGRESS -> RESOLVED
IN_PROGRESS -> CANCELED

WAITING -> TRIAGE
WAITING -> IN_PROGRESS
WAITING -> RESOLVED
WAITING -> CANCELED

RESOLVED -> IN_PROGRESS
RESOLVED -> CLOSED

CLOSED -> nenhuma alteração
CANCELED -> nenhuma alteração
```

## Prioridades

```txt
LOW
MEDIUM
HIGH
URGENT
```

## Regra de fechamento

Chamado só pode ser fechado se estiver resolvido.

```txt
RESOLVED -> CLOSED
```

## Histórico obrigatório

Registrar histórico quando houver:

```txt
Criação
Alteração de status
Alteração de prioridade
Alteração de responsável
Alteração de categoria
Resolução
Fechamento
Cancelamento
```

---

# Decisão Arquitetural

A melhor divisão para este produto é:

```txt
Next.js = interface e experiência
NestJS = regra de negócio e API
Drizzle = persistência no backend
PostgreSQL = banco principal
Zustand = estado de UI
Next Cache = cache da camada frontend
```

Essa arquitetura é mais séria para um SaaS real do que deixar tudo dentro do Next. O backend NestJS cria uma fronteira limpa para evoluir o produto depois com mobile, API pública, webhooks, automações e permissões mais avançadas.
