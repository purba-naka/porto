"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { chapters, profile, projects, skillGroups } from "@/content/profile";
import { useWindowStore, type AppId } from "@/stores/window-store";
import { useSwipe } from "@/os/mobile/use-swipe";

export const WELCOME_KEY = "toba-welcome-seen";

const LABEL = "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground";

function Intro() {
  const rows: [string, string][] = [
    ["role", profile.role],
    ["dept", profile.idCard.department],
    ["edu", chapters.find((c) => c.kind === "campus")?.org ?? "-"],
    ["work", chapters.find((c) => c.kind === "office")?.org ?? "-"],
    ["stack", profile.skills.slice(0, 4).join(", ")],
  ];
  return (
    <div className="flex flex-col items-center gap-5 font-mono text-sm sm:flex-row sm:items-start">
      <Image src="/gilbert.png" alt={profile.name} width={140} height={140} className="rounded-win border border-border object-cover" />
      <div className="min-w-0">
        <p><span className="text-primary">{profile.handle}</span></p>
        <p className="text-muted-foreground">{"-".repeat(18)}</p>
        <p className="font-semibold">{profile.name}</p>
        <dl className="mt-1">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt className="w-12 shrink-0 text-primary">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 font-sans text-muted-foreground">{profile.summary}</p>
      </div>
    </div>
  );
}

function Skills() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {skillGroups.map((g) => (
        <div key={g.name}>
          <p className={LABEL}>{g.name}</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {g.items.map((i) => (
              <li key={i} className="rounded border border-border bg-secondary px-2 py-0.5 text-xs">{i}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Career({ go }: { go: (id: AppId) => void }) {
  return (
    <div>
      <ol className="space-y-4 border-l border-border pl-4">
        {chapters.map((c) => (
          <li key={c.id} className="relative">
            <span aria-hidden className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
            <p className="font-semibold">{c.org}</p>
            <p className="text-sm">{c.role}</p>
            <p className="text-xs text-muted-foreground">{c.period ?? (c.graduation ? `Graduating ${c.graduation}` : "")}{c.gpa ? ` · GPA ${c.gpa}` : ""}</p>
          </li>
        ))}
      </ol>
      <button onClick={() => go("career")} className="mt-4 text-sm text-primary hover:underline">Open Career →</button>
    </div>
  );
}

function Projects({ go }: { go: (id: AppId) => void }) {
  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {projects.filter((p) => p.featured).slice(0, 3).map((p) => (
          <li key={p.slug} className="rounded-win border border-border bg-secondary/70 p-3">
            <p className="font-semibold">{p.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{p.tagline}</p>
          </li>
        ))}
      </ul>
      <button onClick={() => go("dolphin")} className="mt-4 text-sm text-primary hover:underline">See all projects →</button>
    </div>
  );
}

function Contact({ go }: { go: (id: AppId) => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm text-muted-foreground">Want to work together or just say hi?</p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => go("kmail")} className="rounded-win bg-primary px-3 py-1.5 text-sm text-primary-foreground">Contact me</button>
        <button onClick={() => go("okular")} className="rounded-win border border-border px-3 py-1.5 text-sm">View CV</button>
        <button onClick={() => window.dispatchEvent(new Event("toba:story"))} className="rounded-win border border-border px-3 py-1.5 text-sm">Replay story</button>
        <a href={profile.links.github} target="_blank" rel="noreferrer" className="rounded-win border border-border px-3 py-1.5 text-sm">GitHub</a>
      </div>
    </div>
  );
}

const TITLES = ["Hi, I'm Gilbert", "Skills & stack", "Career", "Featured projects", "Let's talk"];

export function Welcome({ active = true }: { active?: boolean }) {
  const [i, setI] = useState(0);
  const { open, close, windows } = useWindowStore();
  const last = TITLES.length - 1;

  const exit = () => {
    const w = useWindowStore.getState().windows.find((x) => x.appId === "welcome");
    if (w) close(w.id);
  };
  const go = (id: AppId) => {
    exit();
    open(id);
  };

  useEffect(() => {
    localStorage.setItem(WELCOME_KEY, "1");
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((v) => Math.min(last, v + 1));
      else if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
      else if (e.key === "Escape") exit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, last, windows]);

  const swipe = useSwipe({
    onSwipe: (d) => {
      if (d === "left") setI((v) => Math.min(last, v + 1));
      else if (d === "right") setI((v) => Math.max(0, v - 1));
    },
  });

  const slides = [<Intro key="i" />, <Skills key="s" />, <Career key="c" go={go} />, <Projects key="p" go={go} />, <Contact key="ct" go={go} />];

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{TITLES[i]}</h2>
        <button onClick={exit} className="text-xs text-muted-foreground hover:text-foreground">Skip (Esc)</button>
      </div>
      <div key={i} {...swipe} className="min-h-0 flex-1 touch-pan-y overflow-auto">{slides[i]}</div>
      <div className="flex items-center justify-between">
        <button aria-label="Previous" disabled={i === 0} onClick={() => setI(i - 1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-accent disabled:opacity-30">
          <ChevronLeft size={18} />
        </button>
        <div className="flex gap-1.5">
          {TITLES.map((t, n) => (
            <button key={t} aria-label={t} onClick={() => setI(n)} className={`h-2 rounded-full transition-all ${n === i ? "w-5 bg-primary" : "w-2 bg-border"}`} />
          ))}
        </div>
        {i < last ? (
          <button aria-label="Next" onClick={() => setI(i + 1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-accent">
            <ChevronRight size={18} />
          </button>
        ) : (
          <button onClick={exit} className="rounded-lg bg-primary px-3 py-1 text-sm text-primary-foreground">Done</button>
        )}
      </div>
    </div>
  );
}
