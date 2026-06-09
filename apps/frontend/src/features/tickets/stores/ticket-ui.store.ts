"use client";

import { create } from "zustand";

type ViewMode = "list" | "board";

interface TicketUIState {
  viewMode: ViewMode;
  selectedTicketId: string | null;
  isCreateTicketOpen: boolean;
  sidebarOpen: boolean;
  setViewMode: (mode: ViewMode) => void;
  setSelectedTicketId: (id: string | null) => void;
  setCreateTicketOpen: (open: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useTicketUIStore = create<TicketUIState>((set) => ({
  viewMode: "list",
  selectedTicketId: null,
  isCreateTicketOpen: false,
  sidebarOpen: true,
  setViewMode: (viewMode) => set({ viewMode }),
  setSelectedTicketId: (selectedTicketId) => set({ selectedTicketId }),
  setCreateTicketOpen: (isCreateTicketOpen) => set({ isCreateTicketOpen }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
