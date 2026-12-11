"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Star, X } from "lucide-react";
import { profile, projects, type Project } from "@/content/profile";
import { TechChip, TechIcon } from "@/components/tech-chip";

const ACCENTS = ["var(--primary)", "var(--blue)", "var(--aqua)", "var(--purple)", "var(--green)", "var(--ring)"];

function accentOf(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return ACCENTS[(i < 0 ? 0 : i) % ACCENTS.length];
}

function Cover({ project, className = "" }: { project: Project; className?: string }) {
  const accent = accentOf(project.slug);
  if (project.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.image} alt={project.title} loading="lazy" decoding="async" draggable={false} className={`object-cover ${className}`} />;
  }
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 55%, transparent), color-mix(in srgb, ${accent} 8%, var(--secondary)))` }}
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "14px 14px" }}
      />
      <div className="absolute -right-4 -top-4 opacity-20 [&_svg]:h-28 [&_svg]:w-28">
        <TechIcon name={project.stack[0]} size={112} />
      </div>
      <span className="absolute bottom-2 left-3 text-4xl font-bold tracking-tight opacity-70">
        {project.title.replace(/[^A-Za-z0-9 ]/g, "").split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
      </span>
    </div>
  );
}

function ProjectCard({
  project, container, onOpen,
}: { project: Project; container: React.RefObject<HTMLDivElement | null>; onOpen: () => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollXProgress } = useScroll({ container, target: ref, axis: "x", offset: ["start end", "end start"] });
  const reduced = useReducedMotion();
  const scale = useTransform(scrollXProgress, [0, 0.5, 1], reduced ? [1, 1, 1] : [0.9, 1, 0.9]);
  const opacity = useTransform(scrollXProgress, [0, 0.5, 1], reduced ? [1, 1, 1] : [0.65, 1, 0.65]);
  const accent = accentOf(project.slug);

  return (
    <motion.li ref={ref} style={{ scale, opacity }} className="w-60 shrink-0 snap-center">
      <button
        onClick={onOpen}
        className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-shadow hover:shadow-window focus-visible:outline-2 focus-visible:outline-ring"
        style={{ borderColor: `color-mix(in srgb, ${accent} 35%, var(--border))` }}
      >
        <div className="relative h-28 overflow-hidden">
          <Cover project={project} className="h-full w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-110" />
          {project.featured && (
            <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background/70 px-2 py-0.5 text-[10px] backdrop-blur">
              <Star size={10} className="text-ring" /> Featured
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3">
          {project.category && <span className="text-[10px] uppercase tracking-wider" style={{ color: accent }}>{project.category}</span>}
          <h3 className="text-sm font-semibold leading-tight">{project.title}</h3>
          <p className="line-clamp-2 text-xs text-muted-foreground">{project.tagline ?? project.summary}</p>
          <div className="mt-auto flex items-center justify-between pt-2">
            <span className="flex -space-x-1">
              {project.stack.slice(0, 4).map((s) => (
                <span key={s} className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary ring-1 ring-border"><TechIcon name={s} size={11} /></span>
              ))}
            </span>
            <span className="flex items-center gap-0.5 text-xs text-muted-foreground transition-colors group-hover:text-primary">
              Details <ArrowUpRight size={12} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </button>
    </motion.li>
  );
}

function Links({ project }: { project: Project }) {
  const repo = project.repo ?? profile.links.github;
  return (
    <div className="flex flex-wrap gap-2">
      <a href={repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90">
        <TechIcon name="GitHub" size={13} /> {project.repo ? "Source code" : "GitHub profile"}
      </a>
      {project.demo && (
        <a href={project.demo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs hover:bg-accent">
          <ExternalLink size={13} /> Live demo
        </a>
      )}
    </div>
  );
}

function Body({ project }: { project: Project }) {
  return (
    <div className="space-y-4">
      <div>
        {project.category && <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{project.category}</span>}
        <h2 className="text-xl font-semibold text-primary">{project.title}</h2>
        {project.tagline && <p className="text-sm text-muted-foreground">{project.tagline}</p>}
      </div>
      <p className="text-sm leading-relaxed">{project.summary}</p>
      {project.highlights && (
        <section>
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Highlights</h3>
          <ul className="space-y-1.5 text-sm">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{h}</li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tech stack</h3>
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((s) => <li key={s}><TechChip name={s} className="bg-secondary" /></li>)}
        </ul>
      </section>
      <Links project={project} />
    </div>
  );
}

function Modal({ project, onClose, onFull }: { project: Project; onClose: () => void; onFull: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialog.current) return;
      const items = Array.from(dialog.current.querySelectorAll<HTMLElement>("button, a[href]"));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const cur = document.activeElement;
      if (e.shiftKey && (cur === first || !dialog.current.contains(cur))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (cur === last || !dialog.current.contains(cur))) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      prev?.focus();
    };
  }, []);

  return (
    <motion.div
      className="absolute inset-0 z-20 flex items-center justify-center bg-background/70 p-2 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialog} role="dialog" aria-modal={true} aria-label={project.title}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        className="relative max-h-full w-full max-w-xl overflow-y-auto rounded-xl border border-border bg-popover shadow-window"
      >
        <Cover project={project} className="h-32 w-full" />
        <button aria-label="Close" onClick={onClose} className="absolute right-2 top-2 rounded-full bg-background/70 p-1 backdrop-blur hover:bg-destructive hover:text-background"><X size={14} /></button>
        <div className="p-4">
          <Body project={project} />
          <button onClick={onFull} className="mt-4 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
            Open full page <ArrowRight size={12} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function DetailPage({ slug, onBack, onGo }: { slug: string; onBack: () => void; onGo: (s: string) => void }) {
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.scrollIntoView({ block: "start" }); }, [slug]);
  const i = projects.findIndex((p) => p.slug === slug);
  const project = projects[i];
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  return (
    <motion.div ref={top} key={slug} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> All projects</button>
      <Cover project={project} className="h-36 w-full rounded-xl" />
      <Body project={project} />
      <nav className="flex justify-between gap-2 border-t border-border pt-3 text-xs">
        <button onClick={() => onGo(prev.slug)} className="flex items-center gap-1 text-muted-foreground hover:text-primary"><ArrowLeft size={12} /> {prev.title}</button>
        <button onClick={() => onGo(next.slug)} className="flex items-center gap-1 text-muted-foreground hover:text-primary">{next.title} <ArrowRight size={12} /></button>
      </nav>
    </motion.div>
  );
}

export function Dolphin({ initialSlug }: { initialSlug?: string }) {
  const valid = (s?: string | null) => (s && projects.some((p) => p.slug === s) ? s : null);
  const [page, setPage] = useState<string | null>(valid(initialSlug));
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const ordered = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  const openProject = ordered.find((p) => p.slug === open);

  const go = (slug: string | null) => {
    setPage(slug);
    setOpen(null);
    window.history.replaceState(null, "", slug ? `/projects/${slug}` : "/projects");
  };

  const scrollTo = useCallback((i: number) => {
    const el = track.current;
    const card = el?.querySelectorAll("li")[Math.max(0, Math.min(ordered.length - 1, i))] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [ordered.length, reduced]);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    const cards = Array.from(el.querySelectorAll("li")) as HTMLElement[];
    let best = 0;
    cards.forEach((c, i) => {
      if (Math.abs(c.offsetLeft + c.clientWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].clientWidth / 2 - mid)) best = i;
    });
    setActive(best);
  };

  if (page) return <DetailPage slug={page} onBack={() => go(null)} onGo={go} />;

  return (
    <div className="relative flex h-full min-h-[360px] flex-col" onKeyDown={(e) => {
      if (open) return;
      if (e.key === "ArrowRight") { e.preventDefault(); scrollTo(active + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollTo(active - 1); }
    }}>
      <header className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-lg font-semibold">Projects</h2>
          <p className="text-xs text-muted-foreground">{projects.length} projects. Scroll or use the arrows. Click a card for details.</p>
        </div>
        <div className="flex gap-1">
          <button aria-label="Previous" onClick={() => scrollTo(active - 1)} disabled={active === 0} className="rounded-full border border-border p-1.5 hover:bg-accent disabled:opacity-30"><ArrowLeft size={14} /></button>
          <button aria-label="Next" onClick={() => scrollTo(active + 1)} disabled={active === ordered.length - 1} className="rounded-full border border-border p-1.5 hover:bg-accent disabled:opacity-30"><ArrowRight size={14} /></button>
        </div>
      </header>

      <div
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="Project carousel"
        className="relative -mx-4 flex flex-1 snap-x snap-mandatory items-center overflow-x-auto px-[calc(50%-7.5rem)] py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex gap-4">
          {ordered.map((p) => (
            <ProjectCard key={p.slug} project={p} container={track} onOpen={() => setOpen(p.slug)} />
          ))}
        </ul>
      </div>

      <div className="mt-1 flex justify-center">
        {ordered.map((p, i) => (
          <button
            key={p.slug} aria-label={`Go to ${p.title}`} aria-current={i === active}
            onClick={() => scrollTo(i)}
            className="group flex h-6 min-w-4 items-center justify-center px-0.5"
          >
            <span className={`h-1.5 rounded-full motion-safe:transition-all ${i === active ? "w-5 bg-primary" : "w-1.5 bg-border group-hover:bg-muted-foreground"}`} />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {openProject && <Modal key={openProject.slug} project={openProject} onClose={() => setOpen(null)} onFull={() => go(openProject.slug)} />}
      </AnimatePresence>
    </div>
  );
}
