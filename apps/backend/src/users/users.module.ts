import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module.js";
import { UsersController } from "./application/controller/users.controller.js";
import { UsersService } from "./application/service/users.service.js";
import { UsersRepository } from "./domain/repositories/users.repository.js";

@Module({
  imports: [DatabaseModule],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
