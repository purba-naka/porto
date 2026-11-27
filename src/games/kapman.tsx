"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MAP = [
  "###############",
  "#.............#",
  "#.###.###.###.#",
  "#.............#",
  "#.#.#######.#.#",
  "#.#....#....#.#",
  "#.####.#.####.#",
  "#.............#",
  "#.###.###.###.#",
  "#.............#",
  "###############",
];
const CELL = 28;
const W = MAP[0].length, H = MAP.length;
const TICK = 150;
const DIRS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
const GHOST_COLORS = ["#fb4934", "#d3869b"];

type Ent = { x: number; y: number; px: number; py: number; dx: number; dy: number };
const ent = (x: number, y: number, dx = 0, dy = 0): Ent => ({ x, y, px: x, py: y, dx, dy });
const fresh = () => ({
  walls: MAP.map((r) => [...r].map((c) => c === "#")),
  dots: MAP.map((r) => [...r].map((c) => c === ".")),
  player: ent(1, 1),
  want: [0, 0] as [number, number],
  ghosts: [ent(13, 9, -1, 0), ent(13, 1, 0, 1)],
  score: 0,
  acc: 0,
  state: "play" as "play" | "won" | "lost",
});

export function Kapman({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const g = useRef(fresh());
  const [score, setScore] = useState(0);
  const [state, setState] = useState<"play" | "won" | "lost">("play");

  const draw = useCallback((now: number) => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const s = g.current;
    const t = s.state === "play" ? Math.min(1, s.acc / TICK) : 1;
    const lerp = (a: number, b: number) => a + (b - a) * t;

    ctx.clearRect(0, 0, W * CELL, H * CELL);
    ctx.fillStyle = "#1d2021";
    ctx.fillRect(0, 0, W * CELL, H * CELL);

    s.walls.forEach((r, y) => r.forEach((w, x) => {
      if (w) {
        ctx.fillStyle = "#3c3836";
        ctx.beginPath();
        ctx.roundRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2, 6);
        ctx.fill();
        ctx.strokeStyle = "#83a598";
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (s.dots[y][x]) {
        const pulse = 2.5 + Math.sin(now / 250 + x + y) * 0.6;
        ctx.fillStyle = "#ebdbb2";
        ctx.shadowColor = "#fabd2f";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }));

    const p = s.player;
    const cx = lerp(p.px, p.x) * CELL + CELL / 2, cy = lerp(p.py, p.y) * CELL + CELL / 2;
    const face = Math.atan2(p.dy, p.dx);
    const mouth = s.state === "lost" ? 0.9 : (0.08 + Math.abs(Math.sin(now / 90)) * 0.28) * Math.PI;
    ctx.fillStyle = "#fabd2f";
    ctx.shadowColor = "#fabd2f";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, CELL / 2 - 4, face + mouth, face + Math.PI * 2 - mouth);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    s.ghosts.forEach((gh, i) => {
      const gx = lerp(gh.px, gh.x) * CELL + CELL / 2, gy = lerp(gh.py, gh.y) * CELL + CELL / 2;
      const r = CELL / 2 - 4;
      const wob = Math.sin(now / 120 + i) * 1.5;
      ctx.fillStyle = GHOST_COLORS[i];
      ctx.shadowColor = GHOST_COLORS[i];
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(gx, gy - 1, r, Math.PI, 0);
      ctx.lineTo(gx + r, gy + r);
      for (let k = 0; k < 3; k++) ctx.lineTo(gx + r - ((k + 0.5) * 2 * r) / 3, gy + r - 4 + (k % 2 ? 0 : wob));
      ctx.lineTo(gx - r, gy + r);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      [-1, 1].forEach((sd) => {
        ctx.fillStyle = "#fbf1c7";
        ctx.beginPath();
        ctx.arc(gx + sd * 4, gy - 2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1d2021";
        ctx.beginPath();
        ctx.arc(gx + sd * 4 + gh.dx * 1.4, gy - 2 + gh.dy * 1.4, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }, []);

  const tick = useCallback(() => {
    const s = g.current;
    const free = (x: number, y: number) => !s.walls[y]?.[x];
    const p = s.player;
    p.px = p.x; p.py = p.y;
    s.ghosts.forEach((gh) => { gh.px = gh.x; gh.py = gh.y; });

    const [wx, wy] = s.want;
    if ((wx || wy) && free(p.x + wx, p.y + wy)) { p.dx = wx; p.dy = wy; }
    if (free(p.x + p.dx, p.y + p.dy)) { p.x += p.dx; p.y += p.dy; }
    if (s.dots[p.y][p.x]) { s.dots[p.y][p.x] = false; s.score += 10; }

    s.ghosts.forEach((gh, i) => {
      const opts = Object.values(DIRS).filter(([dx, dy]) => free(gh.x + dx, gh.y + dy) && !(dx === -gh.dx && dy === -gh.dy));
      let pick: [number, number] = opts.length ? opts[Math.floor(Math.random() * opts.length)] : [-gh.dx, -gh.dy];
      if (opts.length > 1 && Math.random() < (i === 0 ? 0.6 : 0.35)) {
        pick = opts.reduce((a, b) =>
          Math.hypot(gh.x + b[0] - p.x, gh.y + b[1] - p.y) < Math.hypot(gh.x + a[0] - p.x, gh.y + a[1] - p.y) ? b : a);
      }
      gh.dx = pick[0]; gh.dy = pick[1];
      gh.x += gh.dx; gh.y += gh.dy;
    });

    const hit = s.ghosts.some((gh) =>
      (gh.x === p.x && gh.y === p.y) || (gh.x === p.px && gh.y === p.py && gh.px === p.x && gh.py === p.y));
    if (hit) s.state = "lost";
    else if (!s.dots.some((r) => r.some(Boolean))) s.state = "won";
    setScore(s.score);
    setState(s.state);
  }, []);

  const steer = (k: string) => { if (DIRS[k]) g.current.want = DIRS[k]; };

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = W * CELL * dpr;
    c.height = H * CELL * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }, [draw]);

  useEffect(() => {
    if (!active) { draw(performance.now()); return; }
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const s = g.current;
      if (s.state === "play") {
        s.acc += dt;
        while (s.acc >= TICK && s.state === "play") { s.acc -= TICK; tick(); }
      }
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onKey = (e: KeyboardEvent) => {
      if (DIRS[e.key]) { e.preventDefault(); steer(e.key); }
    };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
  }, [active, tick, draw]);

  const restart = () => { g.current = fresh(); setScore(0); setState("play"); };
  const btn = "rounded border border-border px-3 py-2 text-sm active:bg-accent";
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-sm">Score: <span className="tabular-nums text-primary">{score}</span> {!active && state === "play" && "(paused)"}</p>
      <canvas ref={canvas} style={{ width: "100%", maxWidth: W * CELL, aspectRatio: `${W} / ${H}` }} className="rounded-lg border border-border shadow-lg" aria-label="Kapman board" />
      {state !== "play" && (
        <button onClick={restart} className="rounded bg-primary px-3 py-1 text-sm text-primary-foreground">
          {state === "won" ? "You won" : "Caught"}. Play again
        </button>
      )}
      <div className="flex gap-2 sm:hidden">
        {(["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"] as const).map((k) => (
          <button key={k} className={btn} onClick={() => steer(k)} aria-label={k}>{{ ArrowLeft: "<", ArrowUp: "^", ArrowDown: "v", ArrowRight: ">" }[k]}</button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Arrow keys to move. Eat all dots, avoid ghosts.</p>
    </div>
  );
}
