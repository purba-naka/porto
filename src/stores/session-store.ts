import { create } from "zustand";

export type Phase = "pending" | "grub" | "splash" | "login" | "done" | "shutdown";

type S = { phase: Phase; setPhase: (p: Phase) => void };

export const useSessionStore = create<S>((set) => ({
  phase: "pending",
  setPhase: (phase) => set({ phase }),
}));
