import { create } from "zustand";

type State = {
  ratios: Record<string, number>;
  setRatio: (id: string, ratio: number) => void;
};

export const useTilingStore = create<State>((set) => ({
  ratios: {},
  setRatio: (id, ratio) =>
    set((s) => ({ ratios: { ...s.ratios, [id]: Math.min(0.8, Math.max(0.2, ratio)) } })),
}));
