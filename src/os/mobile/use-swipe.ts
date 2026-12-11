import { useRef } from "react";

type Dir = "up" | "down" | "left" | "right";
type Opts = { onSwipe: (dir: Dir) => void; onHold?: () => void; threshold?: number };

export function useSwipe({ onSwipe, onHold, threshold = 60 }: Opts) {
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  const clear = () => {
    if (hold.current) clearTimeout(hold.current);
    hold.current = null;
  };
  return {
    onPointerDown: (e: React.PointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY, t: Date.now() };
      held.current = false;
      if (onHold) {
        hold.current = setTimeout(() => {
          held.current = true;
          onHold();
        }, 450);
      }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const s = start.current;
      if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12 && Date.now() - s.t < 450) clear();
    },
    onPointerUp: (e: React.PointerEvent) => {
      clear();
      const s = start.current;
      start.current = null;
      if (!s || held.current) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      const fast = Math.max(Math.abs(dx), Math.abs(dy)) / Math.max(1, Date.now() - s.t) > 0.5;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < (fast ? threshold / 2 : threshold)) return;
      onSwipe(Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? "up" : "down") : dx < 0 ? "left" : "right");
    },
    onPointerCancel: () => {
      clear();
      start.current = null;
    },
  };
}
