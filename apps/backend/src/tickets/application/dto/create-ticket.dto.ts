import { IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
