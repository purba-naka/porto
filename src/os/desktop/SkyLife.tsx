"use client";

import { useEffect, useRef } from "react";

const PX = 4;

const CLOUDS: string[][] = [
  [
    "......####......",
    "....########....",
    "..############..",
    ".##############.",
    "################",
    ".##############.",
  ],
  [
    "....###.........",
    "..#######..###..",
    ".##############.",
    "################",
    ".##############.",
  ],
  [
    "...####....",
    ".########..",
    "###########",
    ".#########.",
  ],
];

const BIRD: string[][] = [
  ["#.....#", ".#...#.", "..#.#..", "...#..."],
  ["...#...", "..#.#..", ".#...#.", "#.....#"],
  ["..#.#..", ".#####.", "...#...", "......."],
];

type Cloud = { x: number; y: number; v: number; s: number; sprite: number };
type Bird = { x: number; y: number; v: number; phase: number; bob: number; freq: number };

function paint(ctx: CanvasRenderingContext2D, sprite: string[], ox: number, oy: number, scale = 1) {
  sprite.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === "#") ctx.fillRect(Math.round(ox + x * scale), Math.round(oy + y * scale), scale, scale);
    }
  });
}

export function SkyLife({ night }: { night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0, h = 0;
    const clouds: Cloud[] = [];
    const birds: Bird[] = [];

    const resize = () => {
      w = Math.ceil(window.innerWidth / PX);
      h = Math.ceil(window.innerHeight / PX);
      canvas.width = w;
      canvas.height = h;
    };
    resize();

    const mkCloud = (spread: boolean): Cloud => ({
      x: spread ? Math.random() * w : -20,
      y: 3 + Math.random() * h * 0.3,
      v: 1.2 + Math.random() * 2.2,
      s: Math.random() < 0.5 ? 2 : 1,
      sprite: Math.floor(Math.random() * CLOUDS.length),
    });
    const mkBird = (spread: boolean): Bird => ({
      x: spread ? Math.random() * w : -10,
      y: 6 + Math.random() * h * 0.28,
      v: 7 + Math.random() * 5,
      phase: Math.random() * 10,
      bob: 1 + Math.random() * 2,
      freq: 5 + Math.random() * 2,
    });

    const cloudCount = night ? 8 : 12;
    for (let i = 0; i < cloudCount; i++) clouds.push(mkCloud(true));
    if (!night) {
      const flock = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < flock; i++) birds.push(mkBird(true));
    }

    let raf = 0, last = performance.now(), nextFlock = 5;
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      ctx.clearRect(0, 0, w, h);

      clouds.forEach((c, i) => {
        c.x += c.v * dt;
        const width = CLOUDS[c.sprite][0].length * c.s;
        if (c.x > w + 4) clouds[i] = { ...mkCloud(false), x: -width - 2 };
        ctx.fillStyle = night ? "rgba(70,95,165,0.6)" : "rgba(255,240,222,0.8)";
        paint(ctx, CLOUDS[c.sprite], c.x, c.y, c.s);
        ctx.fillStyle = night ? "rgba(20,30,80,0.5)" : "rgba(240,160,120,0.55)";
        const sp = CLOUDS[c.sprite];
        paint(ctx, [sp[sp.length - 1]], c.x, c.y + (sp.length - 1) * c.s, c.s);
      });

      if (!night) {
        nextFlock -= dt;
        if (nextFlock <= 0 && birds.length < 6) {
          const n = 2 + Math.floor(Math.random() * 2);
          const base = mkBird(false);
          for (let i = 0; i < n; i++) birds.push({ ...base, x: -10 - i * 6, y: base.y + i * 3 - n, phase: base.phase + i * 0.7 });
          nextFlock = 16 + Math.random() * 14;
        }
        for (let i = birds.length - 1; i >= 0; i--) {
          const b = birds[i];
          b.x += b.v * dt;
          b.phase += dt * b.freq;
          if (b.x > w + 10) { birds.splice(i, 1); continue; }
          const frame = Math.floor(b.phase) % 4;
          const sprite = frame === 0 ? BIRD[0] : frame === 2 ? BIRD[1] : BIRD[2];
          ctx.fillStyle = "rgba(30,20,28,0.95)";
          paint(ctx, sprite, b.x, b.y + Math.sin(b.phase * 0.5) * b.bob);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [night]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
