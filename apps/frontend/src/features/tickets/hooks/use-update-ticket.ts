"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/shared/lib/api";
import type { Ticket } from "../types/ticket.types";

export function useUpdateTicket() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; status?: string; assigneeId?: string; title?: string; description?: string; priority?: string; categoryId?: string }) => {
      if (data.status) {
        return apiFetch<Ticket>(`/tickets/${id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: data.status }),
        });
      }
      if (data.assigneeId !== undefined) {
        return apiFetch<Ticket>(`/tickets/${id}/assign`, {
          method: "PATCH",
          body: JSON.stringify({ assigneeId: data.assigneeId }),
        });
      }
      return apiFetch<Ticket>(`/tickets/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["tickets", vars.id] });
    },
  });
}
