"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { BookOpen, Footprints, Gem, Shield, Shirt, Sword, Sparkles } from "lucide-react";
import { projects, skillGroups } from "@/content/profile";
import { missions } from "@/content/missions";
import { story } from "@/content/story";
import { training, type SlotIcon } from "@/content/training";
import { sfx } from "@/story/sfx";

const COLORS = ["#ff6b6b", "#4ecdc4", "#ffd93d", "#6c5ce7", "#ff9ff3"];
const SLOT_ICONS: Record<SlotIcon, typeof Sword> = { sword: Sword, book: BookOpen, gem: Gem, shirt: Shirt, shield: Shield, boots: Footprints };

const sources = [
  ...missions.map((m) => ({ slug: m.slug, name: m.name, stack: m.stack })),
  ...projects.filter((p) => !missions.some((m) => m.slug === p.slug)).map((p) => ({ slug: p.slug, name: p.title.replace(/\s*\(.*\)/, ""), stack: p.stack })),
];
const usedIn = (skill: string) => sources.filter((s) => s.stack.some((x) => x.toLowerCase() === skill.toLowerCase())).map((s) => s.name);
const groupOf = (skill: string) => skillGroups.findIndex((g) => g.items.includes(skill));
const rarity = (skill: string) => {
  const n = usedIn(skill).length;
  return skill === training.root ? "UR" : n >= 3 ? "SSR" : n === 2 ? "SR" : "R";
};
const ALL = [...new Set(skillGroups.flatMap((g) => g.items))];

function SkillCard({ skill }: { skill: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const g = groupOf(skill);
  const color = COLORS[(g < 0 ? 0 : g) % COLORS.length];
  const proofs = usedIn(skill);
  const r = rarity(skill);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.transform = `rotateY(${(x - 0.5) * 16}deg) rotateX(${(0.5 - y) * 16}deg)`;
  };
  return (
    <div className="[perspective:1000px]">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={() => { if (ref.current) ref.current.style.transform = ""; }}
        className={`skill-gacha-card holo-card relative mx-auto aspect-[5/7] w-full max-w-[300px] overflow-hidden rounded-2xl border-[6px] border-[#111] p-4 shadow-[8px_8px_0_#111] transition-transform duration-200 ${r === "UR" || r === "SSR" ? "holo-on" : ""}`}
        style={{ background: `linear-gradient(160deg, ${color}, #fff 70%)` }}
      >
        <div className="flex items-center justify-between">
          <span className="comic rounded border-[3px] border-[#111] bg-white px-2 text-lg">{r}</span>
          <span className="text-[10px] font-black uppercase tracking-widest">{g >= 0 ? skillGroups[g].name : "Core"}</span>
        </div>
        <div className="halftone mt-3 grid h-[38%] place-items-center rounded-xl border-4 border-[#111] bg-white/70">
          <p className="sfx-text px-2 text-center text-4xl leading-none">{skill}</p>
        </div>
        <p className="comic mt-3 text-xl leading-none">Special move</p>
        <p className="mt-1 text-sm font-semibold leading-snug">{training.moves[skill] ?? "A trusted part of the toolkit."}</p>
        <p className="comic mt-3 text-lg leading-none">Proven in</p>
        <ul className="mt-1 flex flex-wrap gap-1">
          {proofs.length ? proofs.map((p) => <li key={p} className="rounded-full border-2 border-[#111] bg-white px-2 text-[11px] font-bold">{p}</li>) : <li className="text-xs font-semibold">Coursework and side experiments</li>}
        </ul>
        <span aria-hidden className="holo-shine pointer-events-none absolute inset-0" />
      </div>
    </div>
  );
}

export function Training() {
  const [skill, setSkill] = useState(training.root);
  const cardWrap = useRef<HTMLDivElement>(null);

  const show = (s: string, sound: "pop" | "level" = "pop") => {
    sfx(sound);
    const el = cardWrap.current;
    if (!el) return setSkill(s);
    gsap.timeline()
      .to(el, { rotateY: 90, duration: 0.18, ease: "power2.in", onComplete: () => setSkill(s) })
      .to(el, { rotateY: 0, duration: 0.35, ease: "back.out(2)" });
  };
  const pullIdx = useRef(0);
  const pull = () => {
    let next = skill;
    while (next === skill) {
      pullIdx.current = (pullIdx.current + 7) % ALL.length;
      next = ALL[pullIdx.current];
    }
    show(next, "level");
  };

  const slots = training.loadout;
  const slot = (i: number) => {
    const s = slots[i];
    const Icon = SLOT_ICONS[s.icon];
    const active = s.skill === skill;
    const right = i >= 3;
    return (
      <button
        key={s.slot}
        onClick={() => show(s.skill)}
        onMouseEnter={() => s.skill !== skill && show(s.skill)}
        className={`loadout-slot group relative flex w-full items-center gap-3 text-left ${right ? "md:flex-row-reverse md:text-right" : ""}`}
        aria-pressed={active}
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-4 border-[#111] transition-transform group-hover:scale-110" style={{ background: active ? "#fff" : COLORS[i % COLORS.length] }}>
          <Icon size={22} strokeWidth={2.6} />
        </span>
        <span className="min-w-0 md:max-w-[220px]">
          <span className="block text-[11px] font-black uppercase tracking-widest text-white">{s.slot}</span>
          <span className={`sfx-text block text-3xl leading-none ${active ? "!text-white" : ""}`}>{s.skill}</span>
          <span className="block text-sm font-bold leading-tight text-[#111]">{s.note}</span>
        </span>
        <span aria-hidden className={`callout hidden h-1 min-w-6 flex-1 bg-[#111] md:block ${right ? "origin-right" : "origin-left"}`} />
      </button>
    );
  };

  return (
    <div className="relative z-[2] w-full max-w-6xl">
      <h2 className="hyper comic reveal text-center text-5xl text-white [-webkit-text-stroke:2px_#111] md:text-6xl">{story.skills.title}</h2>
      <p className="reveal mx-auto mb-8 max-w-xl text-center font-bold text-white">{training.intro}</p>

      <div className="loadout grid items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-6">{[0, 1, 2].map(slot)}</div>
        <div className="loadout-hero relative mx-auto w-48 md:w-60">
          <div aria-hidden className="speedlines absolute -inset-8 rounded-full opacity-60" />
          <Image src="/gilbert.png" alt="Gilbert as the player character" width={240} height={320} className="relative h-auto w-full [filter:drop-shadow(6px_6px_0_#111)]" />
          <p className="comic relative -mt-2 text-center text-2xl text-white [-webkit-text-stroke:1px_#111]">{training.build}</p>
        </div>
        <div className="space-y-6">{[3, 4, 5].map(slot)}</div>
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="skill-tree reveal text-white">
          <p className="comic text-3xl text-[#ffe14d]">Skill tree</p>
          <p className="text-sm font-semibold text-white/80">Tap any node to see its card.</p>
          <div className="mt-5 flex justify-center">
            <button onClick={() => show(training.root)} className={`tree-node tree-root comic rounded-full border-4 border-[#111] px-6 py-2 text-2xl text-[#111] shadow-[0_0_24px_#ffd93d] ${skill === training.root ? "bg-white" : "bg-[#ffd93d]"}`}>
              {training.root}
            </button>
          </div>
          <div aria-hidden className="tree-trunk mx-auto h-6 w-1.5 origin-top bg-[#ffd93d]" />
          <div aria-hidden className="tree-bar mx-auto hidden h-1.5 w-[75%] origin-center bg-[#ffd93d] md:block" />
          <div className="grid gap-5 md:grid-cols-4 md:gap-3">
            {skillGroups.map((g, gi) => {
              const color = COLORS[gi % COLORS.length];
              return (
                <div key={g.name} className="tree-branch flex flex-col items-center">
                  <div aria-hidden className="tree-link hidden h-5 w-1.5 origin-top md:block" style={{ background: color }} />
                  <p className="tree-node comic rounded-lg border-[3px] border-[#111] px-3 py-1 text-center text-base leading-tight text-[#111]" style={{ background: color }}>{g.name}</p>
                  <ul className="mt-2 flex w-full flex-wrap justify-center gap-2 md:flex-col md:items-center">
                    {g.items.filter((s) => s !== training.root).map((s) => (
                      <li key={s} className="flex flex-col items-center">
                        <span aria-hidden className="tree-link hidden h-3 w-1 origin-top md:block" style={{ background: color }} />
                        <button
                          onClick={() => show(s)}
                          className={`tree-node rounded-full border-[3px] px-3 py-0.5 text-sm font-bold transition-colors ${skill === s ? "border-white bg-white text-[#111]" : "border-current bg-transparent"}`}
                          style={{ color: skill === s ? "#111" : color, boxShadow: `0 0 14px ${color}88` }}
                        >
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div className="gacha reveal lg:sticky lg:top-16">
          <div ref={cardWrap} className="[transform-style:preserve-3d]">
            <SkillCard skill={skill} />
          </div>
          <button
            onClick={pull}
            className="comic mx-auto mt-6 flex items-center gap-2 rounded-full border-4 border-[#111] bg-[#ff9ff3] px-6 py-2 text-2xl shadow-[5px_5px_0_#111] transition-transform hover:-rotate-2 hover:scale-105 active:scale-95"
          >
            <Sparkles size={20} /> Pull a skill card
          </button>
        </div>
      </div>
    </div>
  );
}
