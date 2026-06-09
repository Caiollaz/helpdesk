import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { TicketsService } from "../service/tickets.service.js";
import { CreateTicketDto } from "../dto/create-ticket.dto.js";
import { UpdateTicketDto } from "../dto/update-ticket.dto.js";
import { UpdateTicketStatusDto } from "../dto/update-ticket-status.dto.js";
import { AssignTicketDto } from "../dto/assign-ticket.dto.js";
import { ListTicketsQueryDto } from "../dto/list-tickets.query.dto.js";
import { JwtAuthGuard } from "../../../auth/jwt-auth.guard.js";

@Controller("tickets")
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  list(@Query() query: ListTicketsQueryDto) {
    return this.ticketsService.list(query);
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.ticketsService.findById(id);
  }

  @Get(":id/history")
  getHistory(@Param("id") id: string) {
    return this.ticketsService.getHistory(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateTicketDto, @Req() req: any) {
    return this.ticketsService.create(dto, req.user.id);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  update(@Param("id") id: string, @Body() dto: UpdateTicketDto, @Req() req: any) {
    return this.ticketsService.update(id, dto, req.user.id);
  }

  @Patch(":id/status")
  @UseGuards(JwtAuthGuard)
  updateStatus(@Param("id") id: string, @Body() dto: UpdateTicketStatusDto, @Req() req: any) {
    return this.ticketsService.updateStatus(id, dto, req.user.id);
  }

  @Patch(":id/assign")
  @UseGuards(JwtAuthGuard)
  assign(@Param("id") id: string, @Body() dto: AssignTicketDto, @Req() req: any) {
    return this.ticketsService.assign(id, dto, req.user.id);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  delete(@Param("id") id: string) {
    return this.ticketsService.delete(id);
  }
}
