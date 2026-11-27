"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRiceStore } from "@/stores/rice-store";
import { useAskStore } from "@/stores/ask-store";
import { AskBubble } from "@/os/ask/AskBubble";
import { SPRITE_H, SPRITE_W, drawSprite, type Pose } from "@/os/panel/pixel-sprite";
import { DOCK_WIDTH } from "@/os/panel/Dock";

const SCALE = 2;
const W = SPRITE_W * SCALE;
const H = SPRITE_H * SCALE;
const SPEED = 55;
const HINT_FIRST_MS = 8000;
const HINT_EVERY_MS = 40000;
const HINT_SHOW_MS = 3500;
const HINTS = [
  "Psst, aku bisa dichat lho. Klik aku!",
  "Aku AI-nya Gilbert. Gajinya cuma token.",
  "Males scroll? Tanya aku aja.",
  "Kepo sama Gilbert? Aku lebih jujur dari CV.",
  "Aku bisa jawab apa aja soal Gilbert. Selain mantannya.",
  "Klik aku dong, sepi nih.",
  "Mau tahu proyeknya? Aku hafal di luar kepala.",
  "Tanya aja, aku nggak gigit. Cuma pixel.",
  "Aku jalan-jalan terus biar kamu sadar aku ada.",
  "Rekruter? Aku bisa jadi pembela terbaik Gilbert.",
  "Ketik apa aja, nanti aku jawab. Kadang bener.",
  "Aku nggak minta makan, cuma minta ditanya.",
];

export function Mascot() {
  const open = useAskStore((s) => s.open);
  const setOpen = useAskStore((s) => s.setOpen);
  const motion = useRiceStore((s) => s.motion);
  const panel = useRiceStore((s) => s.panel);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState<string | null>(null);
  const hintOn = useRef(false);
  const openRef = useRef(open);
  const animRef = useRef(motion === "full");
  const wasOpen = useRef(false);
  const sim = useRef({
    x: DOCK_WIDTH + 80, y: 0, vy: 0, dir: 1, jumping: false, waveT: 0, pauseT: 0,
    blinkT: 2.5, blinking: false, walkAcc: 0, breatheAcc: 0, last: 0,
    jumpT: 2.5, walkT: 4, idleT: 0, waveIdle: 0,
  });

  useEffect(() => {
    openRef.current = open;
    animRef.current = motion === "full";
    const s = sim.current;
    if (open && !wasOpen.current) s.waveT = 1.8;
    if (!open && wasOpen.current && animRef.current && !s.jumping) {
      s.jumping = true;
      s.vy = -8.6;
    }
    wasOpen.current = open;
  }, [open, motion]);

  useEffect(() => {
    hintOn.current = hint !== null;
  }, [hint]);

  useEffect(() => {
    if (open) return;
    let i = Math.floor(Math.random() * HINTS.length);
    let hide: ReturnType<typeof setTimeout>;
    const show = () => {
      setHint(HINTS[i++ % HINTS.length]);
      hide = setTimeout(() => setHint(null), HINT_SHOW_MS);
    };
    const first = setTimeout(show, HINT_FIRST_MS);
    const every = setInterval(show, HINT_EVERY_MS);
    return () => { clearTimeout(first); clearInterval(every); clearTimeout(hide); setHint(null); };
  }, [open]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const s = sim.current;
    s.last = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - s.last) / 1000, 0.25);
      s.last = now;
      const anim = animRef.current;

      if (anim) {
        s.blinkT -= dt;
        if (s.blinkT <= 0) {
          s.blinking = !s.blinking;
          s.blinkT = s.blinking ? 0.14 : 2.4 + Math.random() * 2.8;
        }
        s.breatheAcc += dt;
      } else {
        s.blinking = false;
      }
      if (s.waveT > 0) s.waveT = Math.max(0, s.waveT - dt);
      if (s.jumping) {
        s.vy += 24 * dt;
        s.y += s.vy * 60 * dt * 0.55;
        if (s.y >= 0) {
          s.y = 0;
          s.vy = 0;
          s.jumping = false;
        }
      }

      const minX = DOCK_WIDTH + 24;
      const maxX = Math.max(minX, window.innerWidth - W - 12);
      let moving = false;
      if (anim && !openRef.current && s.waveT <= 0) {
        s.jumpT -= dt;
        if (s.jumpT <= 0 && !s.jumping) {
          s.jumping = true;
          s.vy = -8.6;
          s.jumpT = 2.5 + Math.random() * 4;
        }
        if (s.idleT > 0) {
          s.idleT -= dt;
          if (s.idleT <= 0) s.walkT = 3 + Math.random() * 5;
        } else {
          s.walkT -= dt;
          if (s.walkT <= 0) {
            s.idleT = 1.2 + Math.random() * 1.8;
            if (Math.random() < 0.4) s.waveT = 1.2;
            if (Math.random() < 0.3) s.dir = -s.dir;
          }
        }
        if (s.pauseT > 0) s.pauseT -= dt;
        else if (s.idleT <= 0) {
          s.x += s.dir * SPEED * dt;
          moving = true;
          if (s.x >= maxX) {
            s.x = maxX;
            s.dir = -1;
            s.pauseT = 0.7;
          } else if (s.x <= minX) {
            s.x = minX;
            s.dir = 1;
            s.pauseT = 0.7;
          }
        }
      }
      s.x = Math.max(minX, Math.min(maxX, s.x));

      let pose: Pose = "idle";
      if (s.jumping) pose = "jump";
      else if (s.waveT > 0) pose = "wave";
      else if (moving) {
        pose = "walk";
        s.walkAcc += dt * 6.8;
      }

      drawSprite(ctx, {
        pose,
        walkStep: Math.floor(s.walkAcc) % 4,
        blink: s.blinking,
        wf: Math.floor(now / 165) % 2,
        breathe: Math.floor(s.breatheAcc / 0.75) % 2 === 1,
        flip: s.dir === -1,
      });

      if (hintRef.current && hintOn.current) {
        const hw = hintRef.current.offsetWidth;
        const cx = s.x + W / 2;
        const left = Math.max(DOCK_WIDTH + 12, Math.min(window.innerWidth - hw - 16, cx - hw / 2));
        hintRef.current.style.left = `${Math.round(left - s.x)}px`;
        hintRef.current.style.translate = `0 ${Math.round(s.y)}px`;
        hintRef.current.style.setProperty("--tail", `${Math.round(Math.max(14, Math.min(hw - 14, cx - left)))}px`);
      }
      if (wrapRef.current) wrapRef.current.style.transform = `translate3d(${Math.round(s.x)}px, 0, 0)`;
      if (canvasRef.current) canvasRef.current.style.transform = `translate3d(0, ${Math.round(s.y)}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!open || !el) return;
    const bw = Math.min(460, window.innerWidth - DOCK_WIDTH - 24);
    const x = sim.current.x;
    const cx = x + W / 2;
    const left = Math.max(DOCK_WIDTH + 12, Math.min(window.innerWidth - bw - 16, cx - bw / 2));
    el.style.width = `${bw}px`;
    el.style.left = `${left - x}px`;
    el.style.setProperty("--tail", `${Math.max(20, Math.min(bw - 20, cx - left))}px`);
  }, [open]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div className="pointer-events-none absolute left-0 z-(--z-mascot)" style={panel === "top" ? { bottom: 0 } : { bottom: 60 }}>
      <div ref={wrapRef} className="relative" style={{ width: W }}>
        <div ref={bubbleRef} hidden={!open} className="bubble-in pointer-events-auto absolute bottom-full mb-3">
          <AskBubble open={open} onClose={close} />
        </div>
        {hint && !open && (
          <div
            ref={hintRef}
            role="status"
            onClick={() => setOpen(true)}
            className="bubble-in pointer-events-auto absolute bottom-full mb-3 w-max max-w-[230px] cursor-pointer rounded-win border border-primary bg-background/95 px-3 py-2 font-mono text-[12px] leading-snug text-foreground shadow-popover backdrop-blur-md"
          >
            <span
              aria-hidden
              className="absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-primary bg-background"
              style={{ left: "calc(var(--tail, 50%) - 6px)" }}
            />
            {hint}
          </div>
        )}
        <button
          ref={buttonRef}
          type="button"
          aria-label="Ask Gilbert"
          aria-expanded={open}
          title="Ask Gilbert"
          onClick={() => setOpen(!open)}
          className="pointer-events-auto block cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-ring"
        >
          <canvas
            ref={canvasRef}
            width={SPRITE_W}
            height={SPRITE_H}
            className="block [image-rendering:pixelated]"
            style={{ width: W, height: H }}
          />
        </button>
      </div>
    </div>
  );
}
