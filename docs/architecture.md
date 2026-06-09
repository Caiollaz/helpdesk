# Architecture

Monorepo com apps/frontend (Next.js 16) e apps/backend (NestJS). Frontend consome exclusivamente a API. Backend concentra regras de negócio, autenticação, autorização, persistência e auditoria.

## Princípios
- Frontend nunca acessa banco.
- Backend é fonte de verdade.
- Drizzle ORM obrigatório.
- PostgreSQL obrigatório.
- pnpm workspaces + Turborepo.

## Fluxo
Frontend -> API NestJS -> Service -> Repository -> Drizzle -> PostgreSQL
