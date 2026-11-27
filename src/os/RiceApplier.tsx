"use client";

import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { useRiceStore, pickRice } from "@/stores/rice-store";
import { getTheme } from "@/themes";
import { decodeRice } from "@/lib/rice-url";

function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

const FONTS = {
  inter: "var(--font-inter), system-ui, sans-serif",
  noto: "var(--font-noto), system-ui, sans-serif",
  mono: "var(--font-jetbrains), ui-monospace, monospace",
};

export function RiceApplier({ children }: { children: React.ReactNode }) {
  const rice = useRiceStore();

  useEffect(() => {
    useRiceStore.persist.rehydrate();
    const param = new URLSearchParams(window.location.search).get("rice");
    const fromUrl = param ? decodeRice(param) : null;
    if (fromUrl) useRiceStore.getState().set(fromUrl);
  }, []);

  const key = JSON.stringify(pickRice(rice));
  useEffect(() => {
    const r = pickRice(JSON.parse(key));
    const th = getTheme(r.theme);
    const el = document.documentElement;
    const vars: Record<string, string> = {
      "--background": th.bg0h,
      "--foreground": th.fg1,
      "--card": rgba(th.bg0, r.opacity),
      "--popover": rgba(th.bg0, Math.min(1, r.opacity + 0.25)),
      "--primary": th.accents[r.accent],
      "--primary-foreground": th.bg0h,
      "--secondary": th.bg1,
      "--muted": th.bg1,
      "--muted-foreground": th.fg4,
      "--accent": th.bg2,
      "--border": th.bg2,
      "--ring": th.yellow,
      "--destructive": th.red,
      "--green": th.accents.green,
      "--blue": th.accents.blue,
      "--aqua": th.accents.aqua,
      "--purple": th.accents.purple,
      "--radius": `${r.radius}px`,
      "--blur": `${r.blur}px`,
      "--ui-font": FONTS[r.font],
    };
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
    el.dataset.motion = r.motion;
    el.style.colorScheme = th.id === "gruvbox-light" ? "light" : "dark";
  }, [key]);

  const reduced = rice.motion === "full" ? "never" : rice.motion === "reduced" ? "user" : "always";
  return <MotionConfig reducedMotion={reduced}>{children}</MotionConfig>;
}
