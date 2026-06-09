import { BadRequestException, Injectable } from "@nestjs/common";
import { canTransitionStatus } from "../../domain/entities/ticket-status.entity.js";

interface StatusUpdateData {
  status: string;
  resolvedAt?: Date;
  closedAt?: Date;
  canceledAt?: Date;
}

@Injectable()
export class TicketStatusService {
  validateTransition(from: string, to: string): void {
    if (!canTransitionStatus(from, to)) {
      throw new BadRequestException(
        `Transição inválida: ${from} -> ${to}`,
      );
    }
  }

  buildStatusUpdate(newStatus: string): StatusUpdateData {
    const data: StatusUpdateData = { status: newStatus };

    if (newStatus === "RESOLVED") {
      data.resolvedAt = new Date();
    }

    if (newStatus === "CLOSED") {
      data.closedAt = new Date();
    }

    if (newStatus === "CANCELED") {
      data.canceledAt = new Date();
    }

    return data;
  }
}
