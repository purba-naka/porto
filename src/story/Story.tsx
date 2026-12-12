"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { Volume2, VolumeX } from "lucide-react";
import { projects } from "@/content/profile";
import { story } from "@/content/story";
import { useRiceStore } from "@/stores/rice-store";
import { sfx, setSfx, unlockSfx } from "@/story/sfx";
import { missions } from "@/content/missions";
import { MissionScreen, OtherProjects } from "@/story/Missions";
import { Origin } from "@/story/Origin";
import { Training } from "@/story/Training";
import { Binus, Hero, Pupuk } from "@/story/Chapters";
import "./story.css";

const Balatro = dynamic(() => import("@/components/reactbits/Balatro"), { ssr: false });

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const STORY_KEY = "toba-story-seen";

const SKY = {
  cover: "#1b1035",
  hero: "linear-gradient(160deg,#5ee7df 0%,#b490ca 100%)",
  origin: "linear-gradient(160deg,#a1c4fd 0%,#c2e9fb 100%)",
  binus: "linear-gradient(160deg,#43e97b 0%,#38f9d7 100%)",
  pupuk: "linear-gradient(160deg,#f6d365 0%,#fda085 100%)",
  skills: "linear-gradient(160deg,#667eea 0%,#f093fb 100%)",
  projects: "linear-gradient(160deg,#ff9a9e 0%,#fad0c4 60%,#a18cd1 100%)",
  ending: "#1b1035",
};
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*!?";

function scramble(el: HTMLElement, final: string, dur = 0.9) {
  const state = { p: 0 };
  return gsap.to(state, {
    p: 1,
    duration: dur,
    ease: "none",
    onUpdate: () => {
      const n = Math.floor(state.p * final.length);
      el.textContent = final.slice(0, n) + [...final.slice(n)].map((c) => (c === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("");
    },
    onComplete: () => { el.textContent = final; },
  });
}

function Marquee({ dir = 1, color }: { dir?: 1 | -1; color: string }) {
  const words = [...story.marquee, ...story.marquee];
  return (
    <div aria-hidden className="relative z-[2] -my-6 overflow-hidden border-y-[5px] border-[#111] py-3" style={{ background: color, rotate: `${dir * -2}deg` }}>
      <div className="marquee-track flex w-max gap-8 whitespace-nowrap" data-dir={dir}>
        {[0, 1].map((k) => (
          <span key={k} className="comic flex gap-8 text-4xl md:text-6xl">
            {words.map((w, i) => <span key={i}>{w} <span className="text-white [-webkit-text-stroke:2px_#111]">✦</span></span>)}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Story({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useRiceStore((s) => s.motion);
  const sound = useRiceStore((s) => s.sound);
  const setRice = useRiceStore((s) => s.set);
  const [lite, setLite] = useState<boolean | null>(null);
  const [leaving, setLeaving] = useState(false);
  const others = projects.filter((p) => !missions.some((m) => m.slug === p.slug));
  const lenisRef = useRef<Lenis | null>(null);


  useEffect(() => {
    const reduce = motion !== "full" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = matchMedia("(pointer: coarse)").matches || innerWidth < 768;
    setLite(reduce ? true : touch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => setSfx(sound), [sound]);

  const finish = () => {
    if (leaving) return;
    localStorage.setItem(STORY_KEY, "1");
    sfx("whoosh");
    setLeaving(true);
    setTimeout(onDone, 700);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (lite !== false || !root.current) return;
    const wrapper = root.current;
    const lenis = new Lenis({ wrapper, content: wrapper.firstElementChild as HTMLElement, lerp: 0.1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [lite]);

  useGSAP(
    () => {
      if (lite === null) return;
      const scroller = root.current!;
      ScrollTrigger.defaults({ scroller });
      const q = gsap.utils.selector(scroller);

      gsap.to(q(".progress-fill"), { scaleX: 1, ease: "none", scrollTrigger: { trigger: scroller.firstElementChild!, start: "top top", end: "bottom bottom", scrub: 0.3 } });

      const title = q(".cover-title")[0] as HTMLElement;
      gsap.timeline({ delay: 0.3 })
        .from(q(".cover-vol"), { y: -30, opacity: 0, duration: 0.5 })
        .add(scramble(title, story.cover.title, 1.1), "<")
        .from(title, { scale: 2.4, rotate: -8, duration: 0.9, ease: "back.out(2)" }, "<")
        .from(q(".cover-sub"), { y: 20, opacity: 0, duration: 0.6 }, "-=0.3")
        .from(q(".scroll-hint"), { opacity: 0, duration: 0.4 });
      gsap.to(q(".scroll-hint"), { y: 10, repeat: -1, yoyo: true, duration: 0.7, ease: "sine.inOut" });

      q(".marquee-track").forEach((t) => {
        const dir = Number(t.dataset.dir);
        const tw = gsap.fromTo(t, { xPercent: dir > 0 ? -50 : 0 }, { xPercent: dir > 0 ? 0 : -50, duration: 22, ease: "none", repeat: -1 });
        ScrollTrigger.create({ onUpdate: (st) => gsap.to(tw, { timeScale: 1 + Math.min(6, Math.abs(st.getVelocity()) / 300), duration: 0.2, overwrite: true, onComplete: () => { gsap.to(tw, { timeScale: 1, duration: 0.8 }); } }) });
      });

      q(".ticker").forEach((el) => {
        if (el.dataset.plain) return;
        const v = Number(el.dataset.value);
        const d = Number(el.dataset.decimals);
        const suffix = el.textContent?.replace(/^[\d.]+/, "") ?? "";
        const o = { n: 0 };
        gsap.to(o, { n: v, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: () => { el.textContent = o.n.toFixed(d) + suffix; } });
      });

      q(".hyper").forEach((el) => {
        const final = el.textContent ?? "";
        ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => { scramble(el, final, 0.7); sfx("pop"); } });
      });

      if (lite) {
        q(".reveal").forEach((el) =>
          gsap.from(el, { y: 50, opacity: 0, rotate: gsap.utils.random(-3, 3), duration: 0.6, ease: "back.out(1.6)", scrollTrigger: { trigger: el, start: "top 88%" } }),
        );
        q(".bar-fill").forEach((el) => gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 0.9, scrollTrigger: { trigger: el, start: "top 92%" } }));
        return;
      }

      gsap.timeline({ scrollTrigger: { trigger: q(".ch-hero"), start: "top 70%", once: true, onEnter: () => sfx("whoosh") } })
        .from(q(".mp-panel"), { opacity: 0, x: 40, rotateY: -18, transformPerspective: 1600, transformOrigin: "left center", stagger: 0.12, duration: 0.6, ease: "expo.out" })
        .from(q(".hero-portrait"), { yPercent: 30, scale: 0.9, duration: 0.7, ease: "back.out(1.4)" }, 0.1)
        .from(q(".hero-sfx"), { scale: 4, rotate: 30, opacity: 0, duration: 0.4, onStart: () => sfx("stamp") }, 0.4)
        .from(q(".hero-bubble"), { scale: 0, transformOrigin: "bottom left", duration: 0.4, onStart: () => sfx("pop") }, 0.5)
        .from(q(".hero-stat"), { x: 60, opacity: 0, stagger: 0.12, duration: 0.4, ease: "back.out(2)" }, 0.6);

      gsap.timeline({ scrollTrigger: { trigger: q(".spark"), start: "top 75%", once: true } })
        .from(q(".spark-scene g > *"), { scale: 0, transformOrigin: "center", stagger: 0.05, duration: 0.3, ease: "back.out(2)" })
        .from(q(".spark-tweet"), { scale: 0, transformOrigin: "bottom left", duration: 0.45, ease: "back.out(2)", onStart: () => sfx("pop") }, "-=0.2")
        .from(q(".spark-reaction"), { x: -60, opacity: 0, duration: 0.4, onStart: () => sfx("pop") });
      gsap.from(q(".origin-stat"), { scale: 0, rotate: -12, stagger: 0.12, duration: 0.45, ease: "back.out(2.5)", scrollTrigger: { trigger: q(".origin-stat")[0], start: "top 88%" } });
      gsap.from(q(".evo-step"), { y: 30, opacity: 0, stagger: 0.1, duration: 0.35, ease: "back.out(2.5)", scrollTrigger: { trigger: q(".evolution"), start: "top 88%", onEnter: () => sfx("level") } });
      gsap.fromTo(q(".timeline-path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: q(".timeline"), start: "top 70%", end: "bottom 70%", scrub: 0.6 } });
      q(".checkpoint").forEach((c) => {
        const r = c.dataset.side === "r";
        gsap.timeline({ scrollTrigger: { trigger: c, start: "top 80%", once: true, onEnter: () => sfx("pop") } })
          .from(c.querySelector(".cp-dot"), { scale: 0, rotate: -180, duration: 0.35, ease: "back.out(3)" })
          .from(c.querySelectorAll(".cp-art svg > g > *"), { scale: 0, transformOrigin: "center", stagger: 0.03, duration: 0.25, ease: "back.out(2)" }, "-=0.1")
          .from(c.querySelector(".cp-text"), { x: r ? -80 : 80, opacity: 0, duration: 0.45, ease: "power3.out" }, "<");
      });

      const beats = q(".binus-beat");
      const skies = q(".sky-layer");
      const bt = gsap.timeline({ scrollTrigger: { trigger: q(".ch-binus"), start: "top top", end: `+=${beats.length * 70}%`, scrub: 0.6, pin: true } });
      bt.from(q(".ch-binus svg > *"), { scaleY: 0, transformOrigin: "bottom", stagger: 0.02, duration: 0.6 });
      beats.forEach((el, i) => {
        if (!i) return;
        bt.to(beats[i - 1], { opacity: 0, yPercent: -40, duration: 0.4 })
          .fromTo(el, { opacity: 0, yPercent: 40, scale: 0.7 }, { opacity: 1, yPercent: 0, scale: 1, duration: 0.5, ease: "back.out(2)", onStart: () => sfx("stamp") }, "<0.1")
          .to(skies[i], { opacity: 1, duration: 0.6 }, "<")
          .to(q(".binus-sun"), { y: i * 60, x: i * 90, backgroundColor: ["#ffd93d", "#ff9a5a", "#ff6b6b", "#f5f5f5"][i], duration: 0.6 }, "<");
      });
      bt.to(q(".campus-win"), { fill: "#ffd93d", stagger: 0.02, duration: 0.3 }, "-=0.3");

      const track = q(".pupuk-track")[0] as HTMLElement | undefined;
      if (track && window.innerWidth >= 768) {
        const dist = () => track.scrollWidth - window.innerWidth;
        const slide = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: q(".ch-pupuk"), start: "top top", end: () => `+=${dist()}`, scrub: true, pin: true, invalidateOnRefresh: true, onEnter: () => sfx("flip") } });
        q(".pupuk-month").forEach((m) => {
          const pops = m.querySelectorAll(".pupuk-unlock, .pupuk-sfx");
          if (pops.length) gsap.from(pops, { scale: 0, rotate: -15, duration: 0.35, ease: "back.out(3)", scrollTrigger: { trigger: m, containerAnimation: slide, start: "left 75%", onEnter: () => sfx("level") } });
        });
      }

      gsap.timeline({ scrollTrigger: { trigger: q(".loadout"), start: "top 75%", once: true, onEnter: () => sfx("whoosh") } })
        .from(q(".loadout-hero"), { scale: 0.4, rotate: -12, opacity: 0, duration: 0.6, ease: "back.out(1.8)" })
        .from(q(".loadout-slot"), { y: 40, opacity: 0, stagger: 0.08, duration: 0.4, ease: "back.out(1.6)" }, "-=0.2")
        .from(q(".callout"), { scaleX: 0, stagger: 0.05, duration: 0.3 }, "-=0.3");
      gsap.timeline({ scrollTrigger: { trigger: q(".skill-tree"), start: "top 75%", once: true, onEnter: () => sfx("level") } })
        .from(q(".tree-root"), { scale: 0, duration: 0.4, ease: "back.out(3)" })
        .from(q(".tree-trunk, .tree-bar, .tree-link"), { scaleY: 0, scaleX: 0, duration: 0.25, stagger: 0.02 })
        .from(q(".tree-branch .tree-node"), { scale: 0, opacity: 0, stagger: 0.03, duration: 0.25, ease: "back.out(2.5)" }, "-=0.3");
      gsap.from(q(".gacha"), { y: 120, rotate: 10, opacity: 0, duration: 0.7, ease: "back.out(1.6)", scrollTrigger: { trigger: q(".gacha"), start: "top 85%" } });

      q(".mission").forEach((c) => {
        gsap.timeline({ scrollTrigger: { trigger: c, start: "top 70%", once: true, onEnter: () => sfx("whoosh") } })
          .from(c.querySelector(".mission-name"), { xPercent: -40, skewX: -20, opacity: 0, duration: 0.6, ease: "expo.out" })
          .from(c.querySelector(".mission-role"), { y: 20, opacity: 0, duration: 0.3 }, "-=0.2")
          .from(c.querySelectorAll(".mission-beat"), { y: 50, scale: 0.8, opacity: 0, stagger: 0.12, duration: 0.4, ease: "back.out(2)", onStart: () => sfx("pop") }, "-=0.1")
          .from(c.querySelector(".cleared"), { scale: 4, opacity: 0, rotate: -30, duration: 0.3, onStart: () => sfx("stamp") });
        gsap.from(c.querySelectorAll(".mission-flow .flow-step, .mission-flow li"), { scale: 0, opacity: 0, stagger: 0.08, duration: 0.3, ease: "back.out(2)", scrollTrigger: { trigger: c, start: "top 35%" } });
        gsap.from(c.querySelectorAll(".mission-feature, .mission-stat"), { x: -30, opacity: 0, stagger: 0.05, duration: 0.3, scrollTrigger: { trigger: c, start: "top 20%" } });
      });
      gsap.from(q(".other-row"), { x: -80, opacity: 0, stagger: 0.07, duration: 0.4, ease: "power3.out", scrollTrigger: { trigger: q(".ch-others ol"), start: "top 85%" } });

      gsap.timeline({ scrollTrigger: { trigger: q(".ch-ending"), start: "top 70%", end: "center center", scrub: 0.8 } })
        .from(q(".end-line"), { opacity: 0, y: 40 })
        .from(q(".end-os"), { scale: 0.2, opacity: 0, ease: "back.out(2)" })
        .from(q(".end-cta"), { opacity: 0, y: 20 });

      q("section[data-sky]").forEach((s) =>
        ScrollTrigger.create({ trigger: s, start: "top 50%", end: "bottom 50%", onToggle: (st) => st.isActive && gsap.to(q(".sky"), { background: SKY[s.dataset.sky as keyof typeof SKY], duration: 0.6 }) }),
      );
    },
    { scope: root, dependencies: [lite] },
  );

  if (lite === null) return <div className="fixed inset-0 z-[30000] bg-[#1b1035]" />;

  const section = (sky: keyof typeof SKY, cls: string, children: React.ReactNode, extra = "") => (
    <section data-sky={sky} className={`${cls} relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 py-14 ${extra}`} style={lite ? { background: SKY[sky] } : undefined}>
      {children}
    </section>
  );
  const balatro = (
    <div aria-hidden className="absolute inset-0 -z-[1]">
      <Balatro color1="#ff3d7f" color2="#2fd1ff" color3="#1b1035" pixelSize={lite ? 6 : 4} speed={lite ? 0.6 : 1} mouseInteraction={!lite} />
    </div>
  );

  return (
    <div
      ref={root}
      onPointerDown={unlockSfx}
      className={`story-root fixed inset-0 z-[30000] overflow-y-auto overflow-x-hidden transition-opacity duration-700 ${leaving ? "opacity-0" : ""}`}
      aria-label="Story intro"
    >
      <div>
        {!lite && <div aria-hidden className="sky fixed inset-0 -z-10" style={{ background: SKY.cover }} />}
        <div aria-hidden className="halftone pointer-events-none fixed inset-0 z-[1] opacity-60" />

        <div aria-hidden className="fixed inset-x-0 top-0 z-20 h-2 border-b-2 border-[#111] bg-white/40">
          <div className="progress-fill h-full origin-left scale-x-0 bg-gradient-to-r from-[#ff3d7f] via-[#ffd93d] to-[#2fd1ff]" />
        </div>

        <div className="fixed right-4 top-5 z-20 flex gap-2">
          <button aria-label={sound ? "Mute" : "Unmute"} onClick={() => { unlockSfx(); setRice({ sound: !sound }); }} className="comic grid h-10 w-10 place-items-center rounded-full border-4 border-[#111] bg-white shadow-[3px_3px_0_#111]">
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button onClick={finish} className="comic rounded-full border-4 border-[#111] bg-[#ffe14d] px-4 text-lg shadow-[3px_3px_0_#111]">Skip ▸</button>
        </div>

        {section("cover", "ch-cover", (
          <>
            {balatro}
            <div className="relative z-[2] text-center">
              <p className="cover-vol comic inline-block -rotate-3 rounded border-4 border-[#111] bg-[#ffe14d] px-3 text-2xl shadow-[4px_4px_0_#111]">{story.cover.vol}</p>
              <h1 className="cover-title sfx-text mt-2 text-[24vmin] leading-none">{story.cover.title}</h1>
              <p className="cover-sub bubble mx-auto mt-4 max-w-xl text-lg md:text-2xl">{story.cover.subtitle}</p>
              <p className="scroll-hint comic mt-10 text-2xl text-white [-webkit-text-stroke:1px_#111]">Scroll to read ↓</p>
            </div>
          </>
        ))}

        <Marquee color="#ffd93d" />

        {section("hero", "ch-hero", <Hero />)}

        {section("origin", "ch-origin", <Origin />)}

        {section("binus", "ch-binus", <Binus />, "!p-0")}

        {section("pupuk", "ch-pupuk", <Pupuk />, "!p-0 !block")}

        <Marquee dir={-1} color="#ff9ff3" />

        {section("skills", "ch-skills", <Training />)}

        <section data-sky="projects" className="ch-projects relative" style={lite ? { background: SKY.projects } : undefined}>
          <h2 className="hyper comic reveal pt-16 text-center text-5xl md:text-6xl">{story.projects.title}</h2>
          {missions.map((m, i) => <MissionScreen key={m.slug} m={m} i={i} />)}
        </section>

        {section("skills", "ch-others", <OtherProjects items={others} />)}

        {section("ending", "ch-ending", (
          <>
            {balatro}
            <div className="relative z-[2] text-center">
              <p className="end-line bubble mx-auto max-w-lg text-xl md:text-2xl">{story.ending.line}</p>
              <p className="end-os sfx-text my-6 text-[20vmin] leading-none">{story.ending.os}</p>
              <button onClick={finish} className="end-cta comic rounded-full border-4 border-[#111] bg-[#ffe14d] px-8 py-3 text-2xl text-[#111] shadow-[5px_5px_0_#111] transition-transform hover:-rotate-2 hover:scale-110">
                {story.ending.cta} ▸
              </button>
            </div>
          </>
        ))}
      </div>
    </div>
  );
}
