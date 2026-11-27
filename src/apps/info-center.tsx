"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, animate, motion, useInView } from "motion/react";
import { ExternalLink } from "lucide-react";
import { chapters, profile, projects, skillGroups } from "@/content/profile";
import { useRiceStore } from "@/stores/rice-store";
import { TechChip } from "@/components/tech-chip";

const CARD = "rounded-win border border-border bg-secondary/70 p-3";

function useMotionOn() {
  return useRiceStore((s) => s.motion) === "full";
}

function Counter({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const on = useMotionOn();
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView || !on) return;
    const c = animate(0, to, { duration: 1.2, ease: "easeOut", onUpdate: setVal });
    return () => c.stop();
  }, [inView, on, to]);

  return (
    <span ref={ref} className="tabular-nums">
      {(on ? val : to).toFixed(decimals)}
      {suffix}
    </span>
  );
}

function Reveal({ i, className = "", children }: { i: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.35, delay: i * 0.06 }}
    >
      {children}
    </motion.div>
  );
}

const FOCUS = ["AI agents", "MLOps tooling", "Data pipelines", "Generative AI platforms"];

function Rotating() {
  const [i, setI] = useState(0);
  const on = useMotionOn();
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setI((n) => (n + 1) % FOCUS.length), 2600);
    return () => clearInterval(t);
  }, [on]);
  return (
    <span className="relative inline-block h-5 min-w-40 overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={on ? i : 0}
          className="absolute left-0 top-0.5 text-primary"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {FOCUS[on ? i : 0]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function InfoCenter() {
  const featured = projects.filter((p) => p.featured).length;
  const techCount = new Set(projects.flatMap((p) => p.stack)).size;
  const stats = [
    { label: "Projects", value: projects.length },
    { label: "Featured", value: featured },
    { label: "Technologies", value: techCount },
    { label: "Chapters", value: chapters.length },
  ];
  const now = chapters[chapters.length - 1];

  return (
    <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
      <Reveal i={0} className={`${CARD} col-span-full flex items-center gap-4`}>
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-primary bg-background">
          <Image src="/gilbert.png" alt={`Portrait of ${profile.name}`} fill sizes="64px" unoptimized className="object-cover object-top [image-rendering:pixelated]" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-tight">{profile.name}</h2>
          <p className="text-muted-foreground">{profile.role}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs">
            Building <Rotating />
          </p>
        </div>
      </Reveal>

      <Reveal i={1} className={`${CARD} col-span-full flex flex-wrap items-center gap-x-4 gap-y-1`}>
        <span className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-green" />
          </span>
          Now
        </span>
        <span className="font-medium">{now.role}</span>
        <span className="text-muted-foreground">at {now.org}{now.period ? `, ${now.period}` : ""}</span>
      </Reveal>

      <div className="col-span-full grid grid-cols-[repeat(auto-fit,minmax(100px,1fr))] gap-3">
        {stats.map((st, i) => (
          <Reveal key={st.label} i={i + 2} className={`${CARD} text-center`}>
            <p className="text-2xl font-semibold text-primary"><Counter to={st.value} /></p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{st.label}</p>
          </Reveal>
        ))}
      </div>

      <Reveal i={6} className={`${CARD} col-span-full`}>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Results</h3>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-3 text-center">
          <li>
            <p className="text-xl font-semibold text-aqua"><Counter to={0.05} decimals={2} suffix="x" /></p>
            <p className="text-xs text-muted-foreground">tokens on large payloads, Code Mode for ADK</p>
          </li>
          <li>
            <p className="text-xl font-semibold text-aqua"><Counter to={0.887} decimals={3} /></p>
            <p className="text-xs text-muted-foreground">F1 on hold-out, DDoS detection thesis</p>
          </li>
          <li>
            <p className="text-xl font-semibold text-aqua"><Counter to={0.977} decimals={3} /></p>
            <p className="text-xs text-muted-foreground">precision on hold-out, same model</p>
          </li>
        </ul>
      </Reveal>

      <div className="col-span-full grid grid-cols-1 gap-3 sm:grid-cols-2">
        {skillGroups.map((g, i) => (
        <Reveal key={g.name} i={i + 7} className={CARD}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{g.name}</h3>
          <ul className="flex flex-wrap gap-1.5">
            {g.items.map((it, j) => (
              <motion.li
                key={it}
                initial={{ opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + j * 0.05, type: "spring", stiffness: 400, damping: 22 }}
              >
                <TechChip name={it} />
              </motion.li>
            ))}
          </ul>
        </Reveal>
      ))}
      </div>

      <Reveal i={11} className={`${CARD} col-span-full font-mono text-xs sm:col-span-1`}>
        <p className="text-green">guest@toba:~$ neofetch</p>
        <dl className="mt-1 space-y-0.5">
          {([
            ["OS", "TobaOS (KDE Plasma, Gruvbox)"],
            ["Host", profile.handle],
            ["Role", profile.role],
            ["Shell", "Next.js 16, React 19"],
          ] as const).map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt className="w-10 shrink-0 text-ring">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-1 text-green">guest@toba:~$ <span className="animate-pulse">_</span></p>
      </Reveal>

      <Reveal i={12} className={`${CARD} col-span-full flex items-center justify-between gap-3 sm:col-span-1`}>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Elsewhere</h3>
          <p className="text-xs">Code and experiments</p>
        </div>
        <a
          href={profile.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-ring"
        >
          GitHub <ExternalLink size={12} aria-hidden />
        </a>
      </Reveal>
    </div>
  );
}
