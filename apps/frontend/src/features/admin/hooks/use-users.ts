"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/shared/lib/api";
import type { AuthUser } from "@/features/auth/stores/auth.store";

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: () => apiFetch<AuthUser[]>("/users"),
  });
}

export function useTechnicians() {
  return useQuery({
    queryKey: ["users", "technicians"],
    queryFn: () => apiFetch<AuthUser[]>("/users/technicians"),
  });
}

export function useClients() {
  return useQuery({
    queryKey: ["users", "clients"],
    queryFn: () => apiFetch<AuthUser[]>("/users/clients"),
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ["users", id],
    queryFn: () => apiFetch<AuthUser>(`/users/${id}`),
    enabled: !!id,
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; name?: string; email?: string; password?: string }) =>
      apiFetch<AuthUser>(`/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["users", vars.id] });
    },
  });
}
