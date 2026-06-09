import { Inject, Injectable } from "@nestjs/common";
import { asc, eq } from "drizzle-orm";
import { type Database } from "../database/database.provider.js";
import {
  categories,
  type Category,
  type NewCategory,
} from "../database/schema/index.js";

@Injectable()
export class CategoriesRepository {
  constructor(@Inject("DATABASE") private readonly db: Database) {}

  async findAll(): Promise<Category[]> {
    return this.db.query.categories.findMany({
      orderBy: asc(categories.createdAt),
    });
  }

  async findById(id: string): Promise<Category | undefined> {
    return this.db.query.categories.findFirst({
      where: eq(categories.id, id),
    });
  }

  async create(data: NewCategory): Promise<Category> {
    const [category] = await this.db
      .insert(categories)
      .values(data)
      .returning();
    return category;
  }

  async update(id: string, data: Partial<NewCategory>): Promise<Category> {
    const [category] = await this.db
      .update(categories)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(categories.id, id))
      .returning();
    return category;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(categories).where(eq(categories.id, id));
  }
}
