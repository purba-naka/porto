import { create } from "zustand";

type AskState = { open: boolean; setOpen: (open: boolean) => void };

export const useAskStore = create<AskState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
