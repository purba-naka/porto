import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AccentKey } from "@/themes";

export type Rice = {
  theme: string;
  accent: AccentKey;
  wallpaper: "image" | "night" | "aurora";
  blur: number;
  opacity: number;
  radius: number;
  gaps: number;
  font: "inter" | "noto" | "mono";
  panel: "bottom" | "top";
  motion: "full" | "reduced" | "off";
  sound: boolean;
};

export const DEFAULT_RICE: Rice = {
  theme: "gruvbox-dark",
  accent: "orange",
  wallpaper: "image",
  blur: 16,
  opacity: 0.65,
  radius: 12,
  gaps: 8,
  font: "inter",
  panel: "bottom",
  motion: "full",
  sound: false,
};

type RiceState = Rice & {
  set: (patch: Partial<Rice>) => void;
  reset: () => void;
};

export const useRiceStore = create<RiceState>()(
  persist(
    (set) => ({
      ...DEFAULT_RICE,
      set: (patch) => set(patch),
      reset: () => set({ ...DEFAULT_RICE }),
    }),
    {
      name: "toba-rice",
      skipHydration: true,
      partialize: (s) => {
        const { set: _s, reset: _r, ...rice } = s;
        void _s;
        void _r;
        return rice;
      },
    },
  ),
);

export function pickRice(s: Rice): Rice {
  return {
    theme: s.theme, accent: s.accent, wallpaper: s.wallpaper, blur: s.blur,
    opacity: s.opacity, radius: s.radius, gaps: s.gaps, font: s.font,
    panel: s.panel, motion: s.motion, sound: s.sound,
  };
}
