"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, animate, motion, useInView } from "motion/react";
import { ArrowRight, ArrowUpRight, CalendarClock, Star, Zap } from "lucide-react";
import { chapters, profile, projects, skillGroups } from "@/content/profile";
import { useRiceStore } from "@/stores/rice-store";
import { useWindowStore } from "@/stores/window-store";
import { TechIcon } from "@/components/tech-chip";

const BASE = "relative overflow-hidden rounded-win p-4";
const SURFACE = {
  raised: "border border-foreground/10 bg-secondary/85 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_10px_24px_-14px_rgb(0_0_0/0.6)]",
  inset: "border border-transparent bg-background/55 shadow-[inset_0_2px_8px_rgb(0_0_0/0.35)]",
  glass: "border border-foreground/10 bg-card backdrop-blur-md",
  outline: "border border-dashed border-border bg-transparent",
  lead: "border border-primary/40 bg-gradient-to-br from-primary/35 via-secondary/80 to-aqua/20 shadow-[0_0_40px_-12px_var(--primary)]",
  invert: "border border-transparent bg-foreground text-background",
} as const;
type Surface = keyof typeof SURFACE;

const LABEL = "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground";
const LOGOS: Record<string, string> = { binus: "/logos/binus.svg", pupuk: "/logos/pupuk.svg" };
const BAR_COLORS = ["bg-primary", "bg-aqua", "bg-blue", "bg-purple", "bg-green", "bg-ring"];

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

function Tile({
  i, surface = "raised", title, className = "", children,
}: { i: number; surface?: Surface; title?: string; className?: string; children: React.ReactNode }) {
  const on = useMotionOn();
  return (
    <motion.section
      aria-label={title}
      className={`${BASE} ${SURFACE[surface]} ${className}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={on ? { y: -3 } : undefined}
      transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
}

function Bar({ value, color, delay = 0 }: { value: number; color: string; delay?: number }) {
  const on = useMotionOn();
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
      <motion.span
        className={`block h-full rounded-full ${color}`}
        initial={{ width: on ? 0 : `${value * 100}%` }}
        whileInView={{ width: `${value * 100}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay, ease: "easeOut" }}
      />
    </span>
  );
}

function Chip({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={`absolute z-10 rounded-xl border border-foreground/10 bg-popover/90 px-2.5 py-1.5 text-xs shadow-window backdrop-blur ${className}`}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.5 }}
    >
      {children}
    </motion.div>
  );
}

const FOCUS = ["AI agents", "MLOps tooling", "Data pipelines", "GenAI platforms"];

function Rotating() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const on = useMotionOn();
  useEffect(() => {
    if (!on || paused) return;
    const t = setInterval(() => setI((n) => (n + 1) % FOCUS.length), 2600);
    return () => clearInterval(t);
  }, [on, paused]);
  return (
    <span
      className="relative inline-block h-6 min-w-36 overflow-hidden align-bottom"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={on ? i : 0}
          className="absolute left-0 top-0 font-semibold text-primary"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -16, opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {FOCUS[on ? i : 0]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function countBy(values: string[]) {
  const m = new Map<string, number>();
  values.forEach((v) => m.set(v, (m.get(v) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

const DAY = 86_400_000;

export function InfoCenter() {
  const { theme, font } = useRiceStore();
  const openApp = useWindowStore((s) => s.open);
  const [today] = useState(() => Date.now());

  const featured = projects.filter((p) => p.featured);
  const categories = countBy(projects.map((p) => p.category ?? "Other"));
  const tech = countBy(projects.flatMap((p) => p.stack)).slice(0, 5);
  const techTotal = new Set(projects.flatMap((p) => p.stack)).size;
  const skillTotal = skillGroups.reduce((n, g) => n + g.items.length, 0);

  const now = chapters[chapters.length - 1];
  const start = now.start ? Date.parse(now.start) : NaN;
  const end = now.end ? Date.parse(now.end) : NaN;
  const hasRange = !Number.isNaN(start) && !Number.isNaN(end);
  const progress = hasRange ? Math.min(1, Math.max(0, (today - start) / (end - start))) : 0;
  const daysLeft = hasRange ? Math.max(0, Math.ceil((end - today) / DAY)) : 0;

  return (
    <div className="@container">
      <div className="grid grid-flow-dense auto-rows-[minmax(6.5rem,auto)] grid-cols-2 gap-3 text-sm @xl:grid-cols-4">
        <Tile i={0} surface="lead" title="Profile" className="col-span-2 row-span-2 flex min-h-[15rem] items-end justify-center p-0 @xl:col-start-2 @xl:row-start-1">
          <div className="pointer-events-none absolute left-1/2 top-[55%] h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-xl" />
          <div className="relative h-60 w-52">
            <Image src="/gilbert.png" alt={`Portrait of ${profile.name}`} fill sizes="208px" unoptimized priority className="object-contain object-bottom [image-rendering:pixelated]" />
          </div>
          <div className="absolute left-4 top-4 z-10 max-w-[45%]">
            <h2 className="text-lg font-semibold leading-tight">{profile.name}</h2>
            <p className="text-xs text-muted-foreground">{profile.role}</p>
          </div>
          <Chip className="right-3 top-3 max-w-[40%]">
            <p className="text-[9px] uppercase tracking-widest text-muted-foreground">Building</p>
            <Rotating />
          </Chip>
          <Chip className="bottom-3 left-3 flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Zap size={11} aria-hidden /></span>
            <span><b className="text-primary"><Counter to={0.05} decimals={2} suffix="x" /></b> tokens, Code Mode</span>
          </Chip>
        </Tile>

        <Tile i={1} surface="inset" title="Education and work" className="row-span-2 flex flex-col gap-3 @xl:col-start-1 @xl:row-start-1">
          <span className={LABEL}>Campus and work</span>
          <ol className="relative flex flex-1 flex-col gap-3">
            {chapters.map((c) => {
              const current = c.id === now.id;
              return (
                <li key={c.id} className="relative flex flex-1 flex-col gap-2">
                  <div className={`flex h-14 items-center justify-center rounded-lg bg-white px-3 shadow-sm ring-1 ${current ? "ring-green" : "ring-black/5"}`}>
                    <Image src={LOGOS[c.id]} alt={`${c.org} logo`} width={160} height={48} unoptimized className="h-10 w-auto max-w-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-medium">
                      {c.org}
                      {current && <span className="rounded-full bg-green/20 px-1.5 text-[9px] uppercase tracking-wider text-green">Now</span>}
                    </p>
                    <p className="text-[10px] leading-snug text-muted-foreground">{c.role}</p>
                    {c.period && <p className="text-[10px] text-muted-foreground">{c.period}</p>}
                    {(c.gpa || c.graduation) && (
                      <div className="mt-1 flex flex-wrap gap-1.5 text-[10px]">
                        {c.gpa && <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-primary">GPA <b className="tabular-nums">{c.gpa.toFixed(2)}</b></span>}
                        {c.graduation && <span className="rounded-full bg-foreground/10 px-1.5 py-0.5">Graduating {c.graduation}</span>}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </Tile>

        <Tile i={2} surface="glass" title="Internship progress" className="flex flex-col justify-between @xl:col-start-4 @xl:row-start-1">
          <span className={`${LABEL} flex items-center gap-1.5`}>
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-green opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green" />
            </span>
            Now at {now.org}
          </span>
          {hasRange ? (
            <div className="space-y-1.5">
              <p className="text-2xl font-semibold leading-none"><Counter to={Math.round(progress * 100)} suffix="%" /></p>
              <Bar value={progress} color="bg-green" delay={0.3} />
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground"><CalendarClock size={11} aria-hidden /> {daysLeft} days left</p>
            </div>
          ) : (
            <p className="text-xs">{now.role}</p>
          )}
        </Tile>

        <Tile i={3} title="Projects by category" className="row-span-2 flex flex-col gap-3 @xl:col-start-4 @xl:row-start-2">
          <div>
            <span className={LABEL}>Projects</span>
            <p className="text-4xl font-semibold leading-none"><Counter to={projects.length} /></p>
          </div>
          <ul className="space-y-2 text-xs">
            {categories.map(([name, n], j) => (
              <li key={name}>
                <div className="mb-1 flex justify-between gap-2"><span className="truncate text-muted-foreground">{name}</span><span className="tabular-nums">{n}</span></div>
                <Bar value={n / categories[0][1]} color={BAR_COLORS[j % BAR_COLORS.length]} delay={0.2 + j * 0.06} />
              </li>
            ))}
          </ul>
        </Tile>

        <Tile i={4} surface="glass" title="Most used technologies" className="col-span-2 @xl:col-start-1 @xl:row-start-3">
          <div className="mb-3 flex items-baseline justify-between">
            <span className={LABEL}>Most used tech</span>
            <span className="text-xs text-muted-foreground"><b className="text-foreground tabular-nums">{techTotal}</b> in total</span>
          </div>
          <ul className="space-y-2">
            {tech.map(([name, n], j) => (
              <li key={name} className="grid grid-cols-[1.25rem_6rem_1fr_1.5rem] items-center gap-2 text-xs">
                <TechIcon name={name} size={14} />
                <span className="truncate">{name}</span>
                <Bar value={n / tech[0][1]} color={BAR_COLORS[j % BAR_COLORS.length]} delay={0.2 + j * 0.06} />
                <span className="text-right tabular-nums text-muted-foreground">{n}</span>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile i={5} surface="inset" title="Featured projects" className="flex flex-col gap-2 @xl:col-start-3 @xl:row-start-3">
          <span className={`${LABEL} flex items-center gap-1`}><Star size={10} className="text-ring" aria-hidden /> Featured</span>
          <ul className="space-y-1 text-xs">
            {featured.slice(0, 4).map((p) => (
              <li key={p.slug} className="flex items-center gap-1.5 truncate">
                <span className="h-1 w-1 shrink-0 rounded-full bg-primary" />
                <span className="truncate">{p.title.split(" (")[0]}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={() => openApp("dolphin")}
            className="mt-auto flex items-center gap-1 self-start rounded text-xs text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            All projects <ArrowRight size={12} aria-hidden />
          </button>
        </Tile>

        <Tile i={6} title="Skills" className="col-span-2 @xl:col-start-1 @xl:row-start-4">
          <div className="mb-3 flex items-baseline justify-between">
            <span className={LABEL}>Skills</span>
            <span className="text-xs text-muted-foreground"><b className="text-foreground tabular-nums">{skillTotal}</b> across {skillGroups.length} areas</span>
          </div>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-2.5 @md:grid-cols-2">
            {skillGroups.map((g) => (
              <li key={g.name}>
                <p className="mb-1 text-[10px] text-muted-foreground">{g.name}</p>
                <span className="flex -space-x-1.5">
                  {g.items.map((it) => (
                    <span key={it} title={it} className="flex h-7 w-7 items-center justify-center rounded-full bg-background ring-2 ring-secondary">
                      <TechIcon name={it} size={14} />
                      <span className="sr-only">{it}</span>
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile i={7} surface="outline" title="Current theme" className="flex flex-col justify-between @xl:col-start-3 @xl:row-start-4">
          <div>
            <span className={LABEL}>Theme</span>
            <p className="mt-1 font-semibold capitalize">{theme.replace(/-/g, " ")}</p>
            <p className="text-xs capitalize text-muted-foreground">{font} font</p>
          </div>
          <div className="flex gap-1">
            {BAR_COLORS.map((s) => <span key={s} className={`h-5 flex-1 rounded ${s}`} />)}
          </div>
        </Tile>

        <motion.a
          href={profile.links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile (opens in a new tab)"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className={`${BASE} ${SURFACE.invert} group flex flex-col justify-between hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring @xl:col-start-4 @xl:row-start-4`}
        >
          <span className="flex items-start justify-between">
            <TechIcon name="GitHub" size={26} />
            <ArrowUpRight size={20} aria-hidden className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
          </span>
          <span>
            <span className="block text-base font-bold">GitHub</span>
            <span className="block text-[10px] opacity-70">{profile.links.github.replace("https://", "")}</span>
          </span>
        </motion.a>
      </div>
    </div>
  );
}
