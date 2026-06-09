import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { type Database } from "../../../database/database.provider.js";
import { type NewService, services, type Service } from "../../../database/schema/index.js";

@Injectable()
export class ServicesRepository {
  constructor(@Inject("DATABASE") private readonly db: Database) {}

  async findAll(): Promise<Service[]> {
    return this.db.query.services.findMany();
  }

  async findById(id: string): Promise<Service | undefined> {
    return this.db.query.services.findFirst({ where: eq(services.id, id) });
  }

  async create(data: NewService): Promise<Service> {
    const [service] = await this.db.insert(services).values(data).returning();
    return service;
  }

  async update(id: string, data: Partial<NewService>): Promise<Service> {
    const [service] = await this.db
      .update(services)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    return service;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(services).where(eq(services.id, id));
  }
}
