"use client";

import { motion, useDragControls } from "motion/react";
import { Minus, Square, X } from "lucide-react";
import { useWindowStore, type Win } from "@/stores/window-store";
import type { Rect } from "@/os/window/tiling";

export function WindowFrame({
  win,
  tile,
  maxRect,
  children,
}: {
  win: Win;
  tile?: Rect;
  maxRect: Rect;
  children: React.ReactNode;
}) {
  const { focus, close, minimize, toggleMaximize, move, resize, focusedId } = useWindowStore();
  const controls = useDragControls();
  const focused = focusedId === win.id;
  const max = win.status === "maximized";
  const tiled = !!tile;
  const r: Rect = tile ?? (max ? maxRect : { x: win.x, y: win.y, w: win.w, h: win.h });
  const resizable = !max && !tiled;

  if (win.status === "minimized") return null;

  const startResize = (dirX: -1 | 0 | 1, dirY: -1 | 0 | 1) => (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    focus(win.id);
    const startPx = e.clientX;
    const startPy = e.clientY;
    const start = { x: win.x, y: win.y, w: win.w, h: win.h };
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startPx;
      const dy = ev.clientY - startPy;
      let { x, y, w, h } = start;
      if (dirX === 1) w = start.w + dx;
      else if (dirX === -1) { w = start.w - dx; x = start.x + dx; }
      if (dirY === 1) h = start.h + dy;
      else if (dirY === -1) { h = start.h - dy; y = start.y + dy; }
      resize(win.id, x, y, w, h);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <motion.section
      role="dialog"
      aria-label={win.title}
      drag={!max && !tiled}
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      onDragEnd={(_, info) => move(win.id, win.x + info.offset.x, win.y + info.offset.y)}
      onPointerDown={() => focus(win.id)}
      initial={{ opacity: 0, scale: 0.95, left: r.x, top: r.y, width: r.w, height: r.h }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0, left: r.x, top: r.y, width: r.w, height: r.h }}
      transition={{ type: "spring", stiffness: 380, damping: 36 }}
      style={{ position: "absolute", zIndex: win.z }}
      className={`${focused ? "glass" : "glass-lite"} flex flex-col overflow-hidden rounded-win border ${
        focused
          ? tiled ? "border-2 border-primary" : "border-primary shadow-window"
          : "border-border"
      }`}
    >
      {!tiled && (
        <header
          onPointerDown={(e) => !max && controls.start(e)}
          onDoubleClick={() => toggleMaximize(win.id)}
          className="flex h-9 shrink-0 cursor-default touch-none select-none items-center justify-between bg-secondary/80 px-3 text-sm"
        >
          <span className={focused ? "text-foreground" : "text-muted-foreground"}>{win.title}</span>
          <div className="flex gap-1" onPointerDown={(e) => e.stopPropagation()}>
            <button aria-label="Minimize" onClick={() => minimize(win.id)} className="rounded p-1 hover:bg-accent"><Minus size={14} /></button>
            <button aria-label="Maximize" onClick={() => toggleMaximize(win.id)} className="rounded p-1 hover:bg-accent"><Square size={12} /></button>
            <button aria-label="Close" onClick={() => close(win.id)} className="rounded p-1 hover:bg-destructive hover:text-background"><X size={14} /></button>
          </div>
        </header>
      )}
      {tiled && (
        <button aria-label={`Close ${win.title}`} onClick={() => close(win.id)} className="absolute right-1 top-1 z-10 rounded p-1 opacity-60 hover:bg-destructive hover:text-background hover:opacity-100"><X size={12} /></button>
      )}
      <div className="min-h-0 flex-1 overflow-auto p-4">{children}</div>
      {resizable && (
        <>
          <div onPointerDown={startResize(0, -1)} className="absolute inset-x-2 top-0 h-1 cursor-n-resize" />
          <div onPointerDown={startResize(0, 1)} className="absolute inset-x-2 bottom-0 h-1 cursor-s-resize" />
          <div onPointerDown={startResize(-1, 0)} className="absolute inset-y-2 left-0 w-1 cursor-w-resize" />
          <div onPointerDown={startResize(1, 0)} className="absolute inset-y-2 right-0 w-1 cursor-e-resize" />
          <div onPointerDown={startResize(-1, -1)} className="absolute left-0 top-0 h-2 w-2 cursor-nw-resize" />
          <div onPointerDown={startResize(1, -1)} className="absolute right-0 top-0 h-2 w-2 cursor-ne-resize" />
          <div onPointerDown={startResize(-1, 1)} className="absolute bottom-0 left-0 h-2 w-2 cursor-sw-resize" />
          <div onPointerDown={startResize(1, 1)} className="absolute bottom-0 right-0 h-2 w-2 cursor-se-resize" />
        </>
      )}
    </motion.section>
  );
}
