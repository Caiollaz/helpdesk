import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module.js";
import { ServicesController } from "./application/controller/services.controller.js";
import { ServicesService } from "./application/service/services.service.js";
import { ServicesRepository } from "./domain/repositories/services.repository.js";

@Module({
  imports: [DatabaseModule],
  controllers: [ServicesController],
  providers: [ServicesService, ServicesRepository],
  exports: [ServicesService],
})
export class ServicesModule {}
