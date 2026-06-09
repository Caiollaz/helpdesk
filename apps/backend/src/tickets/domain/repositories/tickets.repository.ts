import { Inject, Injectable } from "@nestjs/common";
import { and, eq, sql } from "drizzle-orm";
import { type Database } from "../../../database/database.provider.js";
import {
  type NewTicket,
  tickets,
  type Ticket,
} from "../../../database/schema/index.js";

export interface ListTicketsParams {
  status?: string[];
  priority?: string[];
  assigneeId?: string;
  createdById?: string;
  categoryId?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class TicketsRepository {
  constructor(@Inject("DATABASE") private readonly db: Database) {}

  async findById(id: string): Promise<Ticket | undefined> {
    return this.db.query.tickets.findFirst({
      where: eq(tickets.id, id),
      with: {
        createdBy: true,
        assignee: true,
        category: true,
      },
    }) as any;
  }

  async findByCode(code: number): Promise<Ticket | undefined> {
    return this.db.query.tickets.findFirst({
      where: eq(tickets.code, code),
      with: {
        createdBy: true,
        assignee: true,
        category: true,
      },
    }) as any;
  }

  async findMany(params: ListTicketsParams): Promise<Ticket[]> {
    const conditions: ReturnType<typeof sql>[] = [];

    if (params.status?.length) {
      conditions.push(
        sql`${tickets.status} IN (${sql.join(params.status.map(s => sql`${s}`))})`,
      );
    }

    if (params.priority?.length) {
      conditions.push(
        sql`${tickets.priority} IN (${sql.join(params.priority.map(p => sql`${p}`))})`,
      );
    }

    if (params.assigneeId) {
      conditions.push(eq(tickets.assigneeId, params.assigneeId));
    }

    if (params.createdById) {
      conditions.push(eq(tickets.createdById, params.createdById));
    }

    if (params.categoryId) {
      conditions.push(eq(tickets.categoryId, params.categoryId));
    }

    if (params.search) {
      conditions.push(
        sql`(${tickets.title} ILIKE ${`%${params.search}%`} OR ${tickets.description} ILIKE ${`%${params.search}%`})`,
      );
    }

    return this.db.query.tickets.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
      orderBy: sql`${tickets.createdAt} DESC`,
      with: {
        createdBy: true,
        assignee: true,
        category: true,
      },
    }) as any;
  }

  async getNextCode(): Promise<number> {
    const result = await this.db
      .select({ max: sql<number>`COALESCE(MAX(${tickets.code}), 0)` })
      .from(tickets);

    return (result[0]?.max ?? 0) + 1;
  }

  async create(data: NewTicket): Promise<Ticket> {
    const [ticket] = await this.db.insert(tickets).values(data).returning();
    return this.findByCode(ticket.code) as Promise<Ticket>;
  }

  async update(id: string, data: Partial<NewTicket>): Promise<Ticket> {
    await this.db
      .update(tickets)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tickets.id, id));
    return this.findById(id) as Promise<Ticket>;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(tickets).where(eq(tickets.id, id));
  }
}
