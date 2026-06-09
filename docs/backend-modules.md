# Backend Modules

## Padrão Principal
<modulo>/application/controller
<modulo>/application/dto
<modulo>/application/services
<modulo>/domain/repositories
<modulo>/domain/entities

## Regras
- Controller não acessa banco.
- Service contém regras de negócio.
- Repository contém persistência.
- DTOs ficam em application/dto.
- Drizzle somente dentro de repositories.
