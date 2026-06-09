"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/shared/lib/api";
import type { Ticket } from "../types/ticket.types";

interface CreateTicketInput {
  title: string;
  description: string;
  priority?: string;
  categoryId?: string;
}

export function useCreateTicket() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTicketInput) =>
      apiFetch<Ticket>("/tickets", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}
