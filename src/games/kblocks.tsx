"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const COLS = 10, ROWS = 20, CELL = 24, SIDE = 4 * CELL + 8;
const W = COLS * CELL, H = ROWS * CELL;
const SHAPES: number[][][] = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 0], [0, 1, 1]],
];
const COLORS = ["#8ec07c", "#fabd2f", "#d3869b", "#83a598", "#fe8019", "#b8bb26", "#fb4934"];
const FLASH_MS = 220;

type Piece = { m: number[][]; x: number; y: number; c: number };
const spawn = (c = Math.floor(Math.random() * SHAPES.length)): Piece => {
  const m = SHAPES[c];
  return { m, x: Math.floor((COLS - m[0].length) / 2), y: 0, c: c + 1 };
};
const rotate = (m: number[][]) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
const empty = () => Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0));

function collides(board: number[][], p: Piece) {
  return p.m.some((row, dy) =>
    row.some((v, dx) => {
      if (!v) return false;
      const x = p.x + dx, y = p.y + dy;
      return x < 0 || x >= COLS || y >= ROWS || (y >= 0 && board[y][x] !== 0);
    }),
  );
}

const fresh = () => {
  const piece = spawn();
  return {
    board: empty(), piece, vy: piece.y, next: Math.floor(Math.random() * SHAPES.length),
    score: 0, lines: 0, level: 1, over: false, acc: 0,
    flash: null as null | { rows: number[]; t: number },
  };
};

function drawCell(ctx: CanvasRenderingContext2D, px: number, py: number, color: string, alpha = 1) {
  const s = CELL - 2;
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(px, py, px, py + s);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(px + 1, py + 1, s, s, 4);
  ctx.fill();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.roundRect(px + 3, py + 3, s - 4, 4, 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function KBlocks({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef(fresh());
  const [ui, setUi] = useState({ score: 0, lines: 0, level: 1, over: false });

  const sync = useCallback(() => {
    const g = game.current;
    setUi((u) => (u.score === g.score && u.lines === g.lines && u.level === g.level && u.over === g.over
      ? u : { score: g.score, lines: g.lines, level: g.level, over: g.over }));
  }, []);

  const draw = useCallback(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const g = game.current;
    ctx.clearRect(0, 0, W + SIDE, H);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#282828");
    bg.addColorStop(1, "#1d2021");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(235,219,178,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < COLS; x++) { ctx.moveTo(x * CELL + 0.5, 0); ctx.lineTo(x * CELL + 0.5, H); }
    for (let y = 1; y < ROWS; y++) { ctx.moveTo(0, y * CELL + 0.5); ctx.lineTo(W, y * CELL + 0.5); }
    ctx.stroke();

    g.board.forEach((row, y) => row.forEach((v, x) => {
      if (!v) return;
      if (g.flash?.rows.includes(y)) {
        const k = g.flash.t / FLASH_MS;
        drawCell(ctx, x * CELL, y * CELL, "#ebdbb2");
        ctx.globalAlpha = k;
        ctx.fillStyle = "#1d2021";
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        ctx.globalAlpha = 1;
      } else drawCell(ctx, x * CELL, y * CELL, COLORS[v - 1]);
    }));

    if (!g.flash && !g.over) {
      let gy = g.piece.y;
      while (!collides(g.board, { ...g.piece, y: gy + 1 })) gy++;
      g.piece.m.forEach((row, dy) => row.forEach((v, dx) => {
        if (v) drawCell(ctx, (g.piece.x + dx) * CELL, (gy + dy) * CELL, COLORS[g.piece.c - 1], 0.18);
      }));
      g.piece.m.forEach((row, dy) => row.forEach((v, dx) => {
        if (v) drawCell(ctx, (g.piece.x + dx) * CELL, (g.vy + dy) * CELL, COLORS[g.piece.c - 1]);
      }));
    }

    ctx.fillStyle = "#32302f";
    ctx.fillRect(W, 0, SIDE, H);
    ctx.fillStyle = "#a89984";
    ctx.font = "12px monospace";
    ctx.fillText("NEXT", W + 12, 22);
    const nm = SHAPES[g.next];
    const ox = W + (SIDE - nm[0].length * CELL) / 2, oy = 36;
    nm.forEach((row, dy) => row.forEach((v, dx) => v && drawCell(ctx, ox + dx * CELL, oy + dy * CELL, COLORS[g.next])));
    ctx.fillStyle = "#a89984";
    ctx.fillText("LEVEL", W + 12, 140);
    ctx.fillText("LINES", W + 12, 200);
    ctx.fillStyle = "#ebdbb2";
    ctx.font = "bold 20px monospace";
    ctx.fillText(String(g.level), W + 12, 164);
    ctx.fillText(String(g.lines), W + 12, 224);

    if (g.over) {
      ctx.fillStyle = "rgba(29,32,33,0.75)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fb4934";
      ctx.font = "bold 24px monospace";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", W / 2, H / 2);
      ctx.textAlign = "left";
    }
  }, []);

  const spawnNext = useCallback(() => {
    const g = game.current;
    g.piece = spawn(g.next);
    g.vy = g.piece.y;
    g.next = Math.floor(Math.random() * SHAPES.length);
    if (collides(g.board, g.piece)) g.over = true;
  }, []);

  const lock = useCallback(() => {
    const g = game.current;
    g.piece.m.forEach((row, dy) => row.forEach((v, dx) => {
      const y = g.piece.y + dy;
      if (v && y >= 0) g.board[y][g.piece.x + dx] = g.piece.c;
    }));
    const rows = g.board.map((r, i) => (r.every((v) => v !== 0) ? i : -1)).filter((i) => i >= 0);
    if (rows.length) {
      g.flash = { rows, t: 0 };
      g.score += [0, 100, 300, 500, 800][rows.length] * g.level;
      g.lines += rows.length;
      g.level = 1 + Math.floor(g.lines / 10);
    } else spawnNext();
    g.acc = 0;
    sync();
  }, [spawnNext, sync]);

  const move = useCallback((dx: number, dy: number) => {
    const g = game.current;
    if (g.over || g.flash) return false;
    const n = { ...g.piece, x: g.piece.x + dx, y: g.piece.y + dy };
    if (!collides(g.board, n)) { g.piece = n; if (dy > 0) g.score += 0; return true; }
    if (dy > 0) lock();
    return false;
  }, [lock]);

  const turn = useCallback(() => {
    const g = game.current;
    if (g.over || g.flash) return;
    const m = rotate(g.piece.m);
    for (const k of [0, -1, 1, -2, 2]) {
      const n = { ...g.piece, m, x: g.piece.x + k };
      if (!collides(g.board, n)) { g.piece = n; return; }
    }
  }, []);

  const hardDrop = useCallback(() => {
    const g = game.current;
    if (g.over || g.flash) return;
    let n = 0;
    while (!collides(g.board, { ...g.piece, y: g.piece.y + 1 })) { g.piece.y++; n++; }
    g.vy = g.piece.y;
    g.score += n * 2;
    lock();
  }, [lock]);

  const restart = () => {
    game.current = fresh();
    sync();
    draw();
  };

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = (W + SIDE) * dpr;
    c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }, [draw]);

  useEffect(() => {
    draw();
    if (!active) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const g = game.current;
      if (!g.over) {
        if (g.flash) {
          g.flash.t += dt;
          if (g.flash.t >= FLASH_MS) {
            const kept = g.board.filter((_, i) => !g.flash!.rows.includes(i));
            g.board = [...Array.from({ length: g.flash.rows.length }, () => Array<number>(COLS).fill(0)), ...kept];
            g.flash = null;
            spawnNext();
            sync();
          }
        } else {
          g.acc += dt;
          const interval = Math.max(90, 650 - (g.level - 1) * 55);
          while (g.acc >= interval && !g.flash && !g.over) { g.acc -= interval; move(0, 1); }
          g.vy += (g.piece.y - g.vy) * Math.min(1, dt / 55);
          if (Math.abs(g.piece.y - g.vy) < 0.01) g.vy = g.piece.y;
        }
      } else sync();
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, () => void> = {
        ArrowLeft: () => move(-1, 0), ArrowRight: () => move(1, 0),
        ArrowDown: () => { if (move(0, 1)) { game.current.score += 1; game.current.acc = 0; } },
        ArrowUp: turn, " ": hardDrop,
      };
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
    };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
  }, [active, move, turn, hardDrop, draw, spawnNext, sync]);

  const btn = "rounded border border-border px-3 py-2 text-sm active:bg-accent";
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-sm">Score: <span className="tabular-nums text-primary">{ui.score}</span> {!active && !ui.over && "(paused)"}</p>
      <canvas ref={canvas} style={{ width: "100%", maxWidth: W + SIDE, aspectRatio: `${W + SIDE} / ${H}` }} className="rounded-lg border border-border shadow-lg" aria-label="KBlocks board" />
      {ui.over && <button onClick={restart} className="rounded bg-primary px-3 py-1 text-sm text-primary-foreground">Game over. Play again</button>}
      <div className="flex gap-2 sm:hidden">
        <button className={btn} onClick={() => move(-1, 0)} aria-label="Left">&lt;</button>
        <button className={btn} onClick={turn} aria-label="Rotate">Rot</button>
        <button className={btn} onClick={() => move(0, 1)} aria-label="Down">v</button>
        <button className={btn} onClick={hardDrop} aria-label="Drop">Drop</button>
        <button className={btn} onClick={() => move(1, 0)} aria-label="Right">&gt;</button>
      </div>
      <p className="text-xs text-muted-foreground">Arrows: move, up: rotate, space: drop.</p>
    </div>
  );
}
