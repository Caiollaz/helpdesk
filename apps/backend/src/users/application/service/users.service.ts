import { Injectable, NotFoundException } from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { UsersRepository } from "../../domain/repositories/users.repository.js";

@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  findAll() {
    return this.repo.findAll();
  }

  findTechnicians() {
    return this.repo.findByRole("MEMBER");
  }

  findClients() {
    return this.repo.findByRole("VIEWER");
  }

  async findById(id: string) {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundException("Usuário não encontrado");
    const { passwordHash, ...rest } = user;
    return rest;
  }

  async update(id: string, dto: { name?: string; email?: string; password?: string }) {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundException("Usuário não encontrado");

    const data: any = {};
    if (dto.name) data.name = dto.name;
    if (dto.email) data.email = dto.email;
    if (dto.password) data.passwordHash = await bcrypt.hash(dto.password, 10);

    const updated = await this.repo.update(id, data);
    const { passwordHash, ...rest } = updated;
    return rest;
  }
}
