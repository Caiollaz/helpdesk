import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { type Database } from "../../../database/database.provider.js";
import { type NewUser, type User, users } from "../../../database/schema/index.js";

@Injectable()
export class UsersRepository {
  constructor(@Inject("DATABASE") private readonly db: Database) {}

  async findAll(): Promise<User[]> {
    return this.db.query.users.findMany();
  }

  async findByRole(role: string): Promise<User[]> {
    return this.db.query.users.findMany({
      where: eq(users.role, role as any),
    });
  }

  async findById(id: string): Promise<User | undefined> {
    return this.db.query.users.findFirst({ where: eq(users.id, id) });
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.db.query.users.findFirst({ where: eq(users.email, email) });
  }

  async create(data: NewUser): Promise<User> {
    const [user] = await this.db.insert(users).values(data).returning();
    return user;
  }

  async update(id: string, data: Partial<NewUser>): Promise<User> {
    const [user] = await this.db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id));
  }
}
