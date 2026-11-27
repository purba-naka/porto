export type Rect = { x: number; y: number; w: number; h: number };

export type Divider = { id: string; orientation: "v" | "h"; rect: Rect };

export function computeTiling(
  ids: string[],
  area: Rect,
  gaps: number,
  ratios: Record<string, number> = {},
): { tiles: Record<string, Rect>; dividers: Divider[] } {
  const tiles: Record<string, Rect> = {};
  const dividers: Divider[] = [];
  let r: Rect = {
    x: area.x + gaps,
    y: area.y + gaps,
    w: Math.max(0, area.w - gaps * 2),
    h: Math.max(0, area.h - gaps * 2),
  };
  ids.forEach((id, i) => {
    if (i === ids.length - 1) {
      tiles[id] = r;
      return;
    }
    const ratio = Math.min(0.8, Math.max(0.2, ratios[id] ?? 0.5));
    if (r.w >= r.h) {
      const w = r.w * ratio - gaps / 2;
      tiles[id] = { ...r, w };
      dividers.push({ id, orientation: "v", rect: { x: r.x + w, y: r.y, w: gaps, h: r.h } });
      r = { ...r, x: r.x + w + gaps, w: r.w - w - gaps };
    } else {
      const h = r.h * ratio - gaps / 2;
      tiles[id] = { ...r, h };
      dividers.push({ id, orientation: "h", rect: { x: r.x, y: r.y + h, w: r.w, h: gaps } });
      r = { ...r, y: r.y + h + gaps, h: r.h - h - gaps };
    }
  });
  return { tiles, dividers };
}
