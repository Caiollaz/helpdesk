import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module.js";
import { TicketsController } from "./application/controller/tickets.controller.js";
import { TicketsService } from "./application/service/tickets.service.js";
import { TicketStatusService } from "./application/service/ticket-status.service.js";
import { TicketsRepository } from "./domain/repositories/tickets.repository.js";
import { TicketHistoryRepository } from "./domain/repositories/ticket-history.repository.js";

@Module({
  imports: [DatabaseModule],
  controllers: [TicketsController],
  providers: [
    TicketsService,
    TicketStatusService,
    TicketsRepository,
    TicketHistoryRepository,
  ],
  exports: [TicketsService],
})
export class TicketsModule {}
