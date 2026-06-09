"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/shared/lib/api";
import type { Category } from "../types/ticket.types";

export function useTickets(params?: Record<string, string | undefined>) {
  return useQuery({
    queryKey: ["tickets", params],
    queryFn: async () => {
      const filtered = Object.fromEntries(
        Object.entries(params ?? {}).filter(([_, v]) => v !== undefined),
      ) as Record<string, string>;
      const sp = new URLSearchParams(filtered);
      return apiFetch<any[]>(`/tickets?${sp}`);
    },
  });
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ["tickets", id],
    queryFn: async () => {
      return apiFetch<any>(`/tickets/${id}`);
    },
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      return apiFetch<Category[]>("/categories");
    },
  });
}
