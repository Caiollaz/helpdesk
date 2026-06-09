import { Body, Controller, Get, Param, Patch } from "@nestjs/common";
import { UsersService } from "../service/users.service.js";

@Controller("users")
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get("technicians")
  findTechnicians() {
    return this.service.findTechnicians();
  }

  @Get("clients")
  findClients() {
    return this.service.findClients();
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.service.findById(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: { name?: string; email?: string; password?: string }) {
    return this.service.update(id, dto);
  }
}
