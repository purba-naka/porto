"use client";

import Image from "next/image";
import { profile, projects } from "@/content/profile";
import { story } from "@/content/story";

const COLORS = ["#ff6b6b", "#4ecdc4", "#ffd93d", "#6c5ce7", "#ff9ff3"];

export function Hero() {
  const stats = story.hero.stats.map((s) => ({ ...s, value: s.label === "projects built" ? projects.length : s.value }));
  return (
    <div className="manga-page relative z-[2] w-full max-w-6xl" aria-label="Introduction">
      <div className="grid gap-3 md:h-[78vh] md:grid-cols-[1.25fr_1fr] md:grid-rows-[1.2fr_1fr] md:gap-0">
        <section className="mp-panel mp-a relative min-h-[60vh] overflow-hidden bg-[#4ecdc4] md:row-span-2 md:min-h-0" aria-label="Portrait">
          <div aria-hidden className="speedlines absolute -inset-1/2" />
          <Image src="/gilbert.png" alt={profile.name} fill sizes="(min-width: 768px) 55vw, 100vw" className="hero-portrait object-contain object-bottom" priority />
          <p className="hero-sfx sfx-text absolute left-4 top-4 -rotate-12 text-6xl md:text-8xl">{story.hero.sfx}</p>
          <p className="caption-box absolute bottom-4 left-4 text-sm md:text-base">Gilbert Purba · {profile.role}</p>
        </section>
        <section className="mp-panel mp-b halftone relative flex items-center justify-center bg-[#fff8e7] p-6 md:p-10" aria-label="Greeting">
          <p className="hero-bubble bubble max-w-md text-xl md:text-2xl">{story.hero.bubble}</p>
        </section>
        <section className="mp-panel mp-c relative flex flex-col justify-center gap-1 overflow-hidden bg-[#1b1035] p-6 text-white md:p-8" aria-label="Numbers">
          {stats.map((s, i) => (
            <p key={s.label} className="hero-stat flex items-baseline gap-3">
              <span className="sfx-text text-5xl leading-none md:text-6xl" style={{ color: COLORS[i] }}>
                <span className="ticker tabular-nums" data-value={s.value} data-decimals={s.decimals ?? 0}>{(0).toFixed(s.decimals ?? 0)}{s.suffix}</span>
              </span>
              <span className="comic text-xl uppercase md:text-2xl">{s.label}!</span>
            </p>
          ))}
        </section>
      </div>
    </div>
  );
}

function Campus() {
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" fill="none" stroke="#111" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path d="M0 214 H400" />
      <path d="M50 214 V96 H350 V214" fill="#fffdf5" />
      <path d="M30 96 L200 28 L370 96 Z" fill="#ff6b6b" />
      <path d="M178 214 V148 H222 V214" fill="#ffd93d" />
      {[78, 128, 252, 302].flatMap((x) => [114, 164].map((y) => <rect key={`${x}${y}`} className="campus-win" x={x} y={y} width={26} height={30} rx={3} fill="#a1c4fd" />))}
      <circle cx={200} cy={70} r={13} fill="#fff" />
      <path d="M200 28 V4 L228 12 L200 20" fill="#4ecdc4" />
    </svg>
  );
}

export function Binus() {
  return (
    <div className="binus-stage relative z-[2] flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden">
      <div aria-hidden className="binus-sky absolute inset-0 -z-[1]">
        <div className="sky-layer absolute inset-0 bg-gradient-to-b from-[#87ceeb] to-[#e0f7ff]" />
        <div className="sky-layer absolute inset-0 bg-gradient-to-b from-[#ff9a5a] to-[#ffd6a5] opacity-0" />
        <div className="sky-layer absolute inset-0 bg-gradient-to-b from-[#6c5ce7] to-[#ff9ff3] opacity-0" />
        <div className="sky-layer absolute inset-0 bg-gradient-to-b from-[#0f0c29] to-[#302b63] opacity-0" />
        <div className="binus-sun absolute left-[6%] top-[30%] h-14 w-14 md:left-[12%] md:top-[12%] md:h-24 md:w-24 rounded-full border-4 border-[#111] bg-[#ffd93d]" />
      </div>
      <p className="comic absolute top-16 text-2xl md:text-3xl">{story.binus.title}</p>
      <p className="absolute top-28 px-6 text-center text-sm font-bold md:text-base">{story.binus.line}</p>
      <div className="relative grid h-[28vh] w-full place-items-center md:h-[34vh]">
        {story.binus.beats.map((b, i) => (
          <p key={b.big} className="binus-beat absolute inset-x-0 text-center" style={{ opacity: i ? 0 : 1 }}>
            <span className="comic block text-2xl md:text-3xl">{b.kicker}</span>
            <span className="sfx-text block text-[13vw] leading-[0.9] md:text-[10vw]">{b.big}</span>
          </p>
        ))}
      </div>
      <div className="h-[28vh] w-[min(560px,90vw)]"><Campus /></div>
    </div>
  );
}

export function Pupuk() {
  const months = story.pupuk.months;
  return (
    <div className="pupuk-wrap relative z-[2] w-full">
      <div className="pupuk-head px-6 pt-16 text-center md:absolute md:inset-x-0 md:top-0 md:z-10">
        <p className="comic text-4xl md:text-5xl">{story.pupuk.title}</p>
        <p className="mx-auto mt-1 max-w-2xl font-bold">{story.pupuk.line}</p>
      </div>
      <div className="pupuk-track flex flex-col gap-10 px-6 py-12 md:h-[100svh] md:w-max md:flex-row md:items-center md:gap-0 md:px-[10vw] md:py-0">
        <div aria-hidden className="pupuk-rail absolute left-[10vw] right-[10vw] top-[47%] hidden h-2 bg-[repeating-linear-gradient(90deg,#111_0_22px,transparent_22px_34px)] md:block" />
        {months.map((m, i) => (
          <article key={m.title} className="pupuk-month relative md:w-[42vw] md:max-w-[560px] md:pr-16" aria-label={`${m.month} ${m.year}`}>
            <p className="sfx-text text-[22vw] leading-[0.8] md:text-[11vw]" style={{ color: m.future ? "#fff" : COLORS[i % COLORS.length] }}>{m.month}</p>
            <p className="comic -mt-1 text-2xl">{m.year}</p>
            <p className="comic mt-6 text-4xl leading-none md:mt-20">{m.title}</p>
            <p className="mt-2 max-w-sm text-lg font-semibold">{m.note}</p>
            {m.unlock && <p className="pupuk-unlock caption-box mt-4 inline-block text-base">★ Unlocked: {m.unlock}</p>}
            {m.now && <p className="pupuk-sfx sfx-text mt-4 -rotate-6 text-5xl md:text-6xl">{story.pupuk.sfx}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
