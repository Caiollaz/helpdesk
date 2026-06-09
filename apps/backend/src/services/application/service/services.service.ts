import { Injectable, NotFoundException } from "@nestjs/common";
import { ServicesRepository } from "../../domain/repositories/services.repository.js";
import { CreateServiceDto } from "../dto/create-service.dto.js";
import { UpdateServiceDto } from "../dto/update-service.dto.js";

@Injectable()
export class ServicesService {
  constructor(private readonly repo: ServicesRepository) {}

  findAll() {
    return this.repo.findAll();
  }

  async findById(id: string) {
    const service = await this.repo.findById(id);
    if (!service) throw new NotFoundException("Serviço não encontrado");
    return service;
  }

  create(dto: CreateServiceDto) {
    return this.repo.create(dto);
  }

  async update(id: string, dto: UpdateServiceDto) {
    await this.findById(id);
    return this.repo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id);
    return this.repo.delete(id);
  }
}
