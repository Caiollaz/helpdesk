import { Injectable, NotFoundException } from "@nestjs/common";
import type { TicketPriority } from "../../domain/entities/ticket-status.entity.js";
import { TicketsRepository } from "../../domain/repositories/tickets.repository.js";
import { TicketHistoryRepository } from "../../domain/repositories/ticket-history.repository.js";
import { CreateTicketDto } from "../dto/create-ticket.dto.js";
import { UpdateTicketDto } from "../dto/update-ticket.dto.js";
import { UpdateTicketStatusDto } from "../dto/update-ticket-status.dto.js";
import { AssignTicketDto } from "../dto/assign-ticket.dto.js";
import { ListTicketsQueryDto } from "../dto/list-tickets.query.dto.js";
import { TicketStatusService } from "./ticket-status.service.js";

@Injectable()
export class TicketsService {
  constructor(
    private readonly ticketsRepo: TicketsRepository,
    private readonly historyRepo: TicketHistoryRepository,
    private readonly statusService: TicketStatusService,
  ) {}

  async list(query: ListTicketsQueryDto) {
    return this.ticketsRepo.findMany({
      status: query.status?.split(",").filter(Boolean),
      priority: query.priority?.split(",").filter(Boolean),
      assigneeId: query.assigneeId,
      createdById: query.createdById,
      categoryId: query.categoryId,
      search: query.search,
      limit: query.limit ? Number(query.limit) : undefined,
      offset: query.offset ? Number(query.offset) : undefined,
    });
  }

  async findById(id: string) {
    const ticket = await this.ticketsRepo.findById(id);
    if (!ticket) throw new NotFoundException("Chamado não encontrado");
    return ticket;
  }

  async create(dto: CreateTicketDto, userId: string) {
    const code = await this.ticketsRepo.getNextCode();

    const ticket = await this.ticketsRepo.create({
      code,
      title: dto.title,
      description: dto.description,
      priority: (dto.priority ?? "MEDIUM") as TicketPriority,
      categoryId: dto.categoryId ?? null,
      createdById: userId,
      assigneeId: null,
      status: "OPEN",
    });

    await this.historyRepo.create({
      ticketId: ticket.id,
      changedById: userId,
      field: "created",
      oldValue: null,
      newValue: `Ticket #${code} criado`,
    });

    return ticket;
  }

  async update(id: string, dto: UpdateTicketDto, userId: string) {
    const ticket = await this.findById(id);

    if (dto.priority && dto.priority !== ticket.priority) {
      await this.historyRepo.create({
        ticketId: id,
        changedById: userId,
        field: "priority",
        oldValue: ticket.priority ?? null,
        newValue: dto.priority,
      });
    }

    if (dto.categoryId && dto.categoryId !== ticket.categoryId) {
      await this.historyRepo.create({
        ticketId: id,
        changedById: userId,
        field: "category",
        oldValue: ticket.categoryId ?? null,
        newValue: dto.categoryId,
      });
    }

    return this.ticketsRepo.update(id, {
      title: dto.title,
      description: dto.description,
      priority: dto.priority as TicketPriority | undefined,
      categoryId: dto.categoryId as string | null | undefined,
    });
  }

  async updateStatus(
    id: string,
    dto: UpdateTicketStatusDto,
    userId: string,
  ) {
    const ticket = await this.findById(id);

    this.statusService.validateTransition(ticket.status, dto.status);

    const updateData = this.statusService.buildStatusUpdate(dto.status);

    await this.historyRepo.create({
      ticketId: id,
      changedById: userId,
      field: "status",
      oldValue: ticket.status ?? null,
      newValue: dto.status,
    });

    return this.ticketsRepo.update(id, updateData as any);
  }

  async assign(id: string, dto: AssignTicketDto, userId: string) {
    const ticket = await this.findById(id);

    await this.historyRepo.create({
      ticketId: id,
      changedById: userId,
      field: "assignee",
      oldValue: ticket.assigneeId ?? null,
      newValue: dto.assigneeId,
    });

    return this.ticketsRepo.update(id, {
      assigneeId: dto.assigneeId as string | null,
    });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.ticketsRepo.delete(id);
  }

  async getHistory(ticketId: string) {
    return this.historyRepo.findByTicketId(ticketId);
  }
}
