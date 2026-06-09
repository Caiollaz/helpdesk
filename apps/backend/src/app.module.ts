import { Module } from "@nestjs/common";
import { DatabaseModule } from "./database/database.module.js";
import { TicketsModule } from "./tickets/tickets.module.js";
import { CategoriesModule } from "./categories/categories.module.js";
import { ServicesModule } from "./services/services.module.js";
import { UsersModule } from "./users/users.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { HealthModule } from "./health/health.module.js";

@Module({
  imports: [DatabaseModule, HealthModule, AuthModule, TicketsModule, CategoriesModule, ServicesModule, UsersModule],
})
export class AppModule {}
