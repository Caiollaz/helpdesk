import { Inject, Injectable } from "@nestjs/common";
import { eq, sql } from "drizzle-orm";
import { type Database } from "../../../database/database.provider.js";
import {
  type NewTicketHistory,
  ticketHistory,
  type TicketHistory,
} from "../../../database/schema/index.js";

@Injectable()
export class TicketHistoryRepository {
  constructor(@Inject("DATABASE") private readonly db: Database) {}

  async findByTicketId(ticketId: string): Promise<TicketHistory[]> {
    return this.db.query.ticketHistory.findMany({
      where: eq(ticketHistory.ticketId, ticketId),
      orderBy: sql`${ticketHistory.createdAt} DESC`,
    });
  }

  async create(data: NewTicketHistory): Promise<TicketHistory> {
    const [entry] = await this.db
      .insert(ticketHistory)
      .values(data)
      .returning();
    return entry;
  }
}
