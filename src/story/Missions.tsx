"use client";

import { ArrowUpRight } from "lucide-react";
import type { Mission, Step } from "@/content/missions";
import type { Project } from "@/content/profile";

const COLORS = ["#ff6b6b", "#4ecdc4", "#ffd93d", "#6c5ce7", "#ff9ff3"];
const ink = (c: string) => (c === "#ffd93d" ? "#b38900" : c);

export function FlowDiagram({ steps, color, big }: { steps: Step[]; color: string; big?: boolean }) {
  const w = 1000;
  const h = big ? 230 : 190;
  const box = (w - 40) / steps.length - 24;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="flow h-auto w-full" role="img" aria-label={steps.map((s) => s.label).join(" then ")}>
      <defs>
        <marker id={`arrow-${color.slice(1)}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="#111" />
        </marker>
      </defs>
      {steps.map((s, i) => {
        const x = 20 + i * (box + 24);
        const y = i % 2 ? 46 : 22;
        return (
          <g key={s.label} className="flow-step">
            <rect x={x + 5} y={y + 5} width={box} height={big ? 150 : 128} rx={14} fill="#111" />
            <rect x={x} y={y} width={box} height={big ? 150 : 128} rx={14} fill={i === steps.length - 1 ? color : "#fff"} stroke="#111" strokeWidth={5} />
            <circle cx={x + 26} cy={y + 26} r={15} fill={color} stroke="#111" strokeWidth={4} />
            <text x={x + 26} y={y + 33} textAnchor="middle" className="comic" fontSize={20} fill="#111">{i + 1}</text>
            <foreignObject x={x + 10} y={y + 46} width={box - 20} height={big ? 100 : 80}>
              <div className={`leading-tight text-[#111] ${big ? "text-[22px]" : "text-[19px]"}`}>
                <p className="comic">{s.label}</p>
                <p className={`mt-1 font-semibold ${big ? "text-[16px]" : "text-[14px]"}`}>{s.note}</p>
              </div>
            </foreignObject>
            {i < steps.length - 1 && (
              <path
                className="flow-arrow"
                d={`M${x + box + 2} ${y + 64} C ${x + box + 14} ${y + 64}, ${x + box + 10} ${(i + 1) % 2 ? 110 : 86}, ${x + box + 22} ${(i + 1) % 2 ? 110 : 86}`}
                fill="none"
                stroke="#111"
                strokeWidth={4}
                markerEnd={`url(#arrow-${color.slice(1)})`}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function MissionScreen({ m, i }: { m: Mission; i: number }) {
  const color = COLORS[i % COLORS.length];
  return (
    <section className="mission relative flex min-h-[100svh] flex-col justify-center gap-6 px-5 py-16 md:px-12" aria-label={`Mission ${i + 1}: ${m.name}`}>
      <div className="relative">
        <p className="comic text-xl md:text-2xl" style={{ color: ink(color) }}>Mission 0{i + 1} · {m.tagline}</p>
        <h3 className="mission-name sfx-text text-[22vw] leading-[0.8] md:text-[15vw]" style={{ color }}>{m.name}</h3>
        <span className="cleared stamp absolute right-0 top-0 rotate-12 bg-white text-xl text-[#2a9d8f] md:text-3xl">Cleared!</span>
        <p className="mission-role caption-box mt-2 inline-block text-sm md:text-base">My role: {m.role}</p>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-3">
        <p className="mission-beat caption-box text-base md:text-lg"><span className="comic mb-1 block text-2xl text-[#e63946]">Problem</span>{m.problem}</p>
        <p className="mission-beat bubble text-base md:text-lg"><span className="comic mb-1 block text-2xl text-[#6c5ce7]">What I built</span>{m.built}</p>
        <p className="mission-beat text-base font-bold md:text-lg"><span className="sfx-text mb-1 block text-3xl">Result</span>{m.result}</p>
      </div>

      <div className="mission-flow hidden md:block"><FlowDiagram steps={m.flow} color={color} big /></div>
      <ol className="mission-flow space-y-2 md:hidden">
        {m.flow.map((s, n) => (
          <li key={s.label} className="flex items-baseline gap-3">
            <span className="sfx-text text-3xl" style={{ color }}>{n + 1}</span>
            <span><span className="comic text-xl">{s.label}</span> <span className="text-sm font-semibold">{s.note}</span></span>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
        <ul className="space-y-1.5">
          {m.features.map((f) => (
            <li key={f} className="mission-feature flex gap-2 text-base font-bold"><span aria-hidden className="comic" style={{ color: ink(color) }}>★</span>{f}</li>
          ))}
        </ul>
        <div>
          <p className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            {m.stats.map((s) => (
              <span key={s.label} className="mission-stat flex items-baseline gap-2">
                <span className="sfx-text text-5xl leading-none" style={{ color }}>{s.value}</span>
                <span className="comic text-lg leading-none">{s.label}</span>
              </span>
            ))}
          </p>
          <p className="mt-4 text-sm font-black uppercase tracking-widest">{m.stack.join(" · ")}</p>
          {m.repo && (
            <a href={m.repo} target="_blank" rel="noreferrer" className="comic mt-4 inline-flex items-center gap-1 text-2xl underline decoration-4 underline-offset-4 hover:-rotate-2">
              View code on GitHub <ArrowUpRight size={20} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function OtherProjects({ items }: { items: Project[] }) {
  return (
    <div className="relative z-[2] w-full max-w-5xl">
      <p className="comic text-center text-2xl text-white [-webkit-text-stroke:1px_#111]">Contents · Extra chapters</p>
      <h2 className="hyper sfx-text reveal text-center text-6xl md:text-8xl">Side Quests</h2>
      <p className="mb-10 text-center font-bold text-white">More things I built along the way.</p>
      <ol className="border-t-4 border-[#111]">
        {items.map((p, i) => (
          <li key={p.slug} className="other-row border-b-4 border-[#111]">
            <a href={p.repo} target="_blank" rel="noreferrer" className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-4 py-4 transition-colors hover:bg-white/40 md:px-2">
              <span className="sfx-text text-4xl leading-none md:text-5xl" style={{ color: COLORS[i % COLORS.length] }}>{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className="comic block text-3xl leading-none transition-transform group-hover:translate-x-2 md:text-4xl">{p.title}</span>
                <span className="mt-1 block text-sm font-semibold">{p.summary}</span>
              </span>
              <span className="hidden text-right md:block">
                <span className="comic block text-lg">{p.category}</span>
                <span className="text-xs font-black uppercase tracking-widest">{p.stack.slice(0, 3).join(" · ")}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
