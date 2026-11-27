import { DEFAULT_RICE, type Rice } from "@/stores/rice-store";
import { ACCENT_KEYS, THEMES } from "@/themes";

export function encodeRice(rice: Rice): string {
  const diff: Partial<Rice> = {};
  for (const k of Object.keys(DEFAULT_RICE) as (keyof Rice)[]) {
    if (rice[k] !== DEFAULT_RICE[k]) (diff as Record<string, unknown>)[k] = rice[k];
  }
  return btoa(JSON.stringify(diff)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const num = (v: unknown, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined;
const oneOf = <T extends string>(v: unknown, list: readonly T[]) =>
  typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : undefined;

export function sanitizeRice(raw: unknown): Partial<Rice> {
  if (!raw || typeof raw !== "object") return {};
  const r = raw as Record<string, unknown>;
  const out: Partial<Rice> = {
    theme: oneOf(r.theme, THEMES.map((t) => t.id)),
    accent: oneOf(r.accent, ACCENT_KEYS),
    wallpaper: oneOf(r.wallpaper, ["image", "night", "aurora"] as const),
    blur: num(r.blur, 0, 40),
    opacity: num(r.opacity, 0.3, 1),
    radius: num(r.radius, 0, 28),
    gaps: num(r.gaps, 0, 32),
    font: oneOf(r.font, ["inter", "noto", "mono"] as const),
    panel: oneOf(r.panel, ["bottom", "top"] as const),
    motion: oneOf(r.motion, ["full", "reduced", "off"] as const),
    sound: typeof r.sound === "boolean" ? r.sound : undefined,
  };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as Partial<Rice>;
}

export function decodeRice(param: string): Partial<Rice> | null {
  try {
    const b64 = param.replace(/-/g, "+").replace(/_/g, "/");
    return sanitizeRice(JSON.parse(atob(b64)));
  } catch {
    return null;
  }
}
