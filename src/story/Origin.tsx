"use client";

import { story } from "@/content/story";

const COLORS = ["#ff6b6b", "#4ecdc4", "#ffd93d", "#6c5ce7", "#ff9ff3", "#2fd1ff"];
const S = { stroke: "#111", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const L = { ...S, fill: "none" } as const;

export function Scene({ kind, color }: { kind: string; color: string }) {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      {kind === "spark" && (
        <g>
          <circle cx={52} cy={44} r={18} fill="#ffd9b0" {...S} />
          <path d="M40 40 q12 -16 26 -2" {...S} fill="#111" />
          <circle cx={46} cy={46} r={2.5} fill="#111" /><circle cx={58} cy={46} r={2.5} fill="#111" />
          <path d="M47 54 q5 5 10 0" {...L} strokeWidth={3} />
          <path d="M26 112 q0 -40 26 -42 q26 2 26 42" fill={color} {...S} />
          <rect x={88} y={40} width={92} height={60} rx={6} fill="#fff" {...S} />
          <path d="M80 104 H188" {...L} />
          <rect x={98} y={50} width={46} height={12} rx={6} fill="#e5e5e5" stroke="#111" strokeWidth={2} />
          <rect x={120} y={68} width={52} height={22} rx={6} fill={color} stroke="#111" strokeWidth={2} />
          <path d="M154 18 l6 10 l11 2 l-8 8 l2 11 l-11 -6 l-10 6 l2 -11 l-8 -8 l11 -2 z" fill="#ffd93d" stroke="#111" strokeWidth={3} />
        </g>
      )}
      {kind === "chart" && (
        <g>
          <path d="M30 100 V20 M30 100 H180" {...L} />
          {[0, 1, 2, 3].map((n) => <rect key={n} x={50 + n * 32} y={84 - n * 18} width={20} height={16 + n * 18} fill={COLORS[n]} stroke="#111" strokeWidth={3} />)}
          <path d="M48 80 L80 66 L112 44 L150 22" {...L} stroke="#e63946" />
          <path d="M140 18 L152 21 L148 33" {...L} stroke="#e63946" />
        </g>
      )}
      {kind === "eye" && (
        <g>
          <ellipse cx={70} cy={60} rx={34} ry={42} fill="#ffd9b0" {...S} />
          <circle cx={58} cy={52} r={4} fill="#111" /><circle cx={82} cy={52} r={4} fill="#111" />
          <path d="M60 78 q10 6 20 0" {...L} strokeWidth={3} />
          <path d="M30 60 H112" stroke={color} strokeWidth={4} strokeDasharray="6 5" />
          <rect x={118} y={26} width={66} height={30} rx={6} fill="#4ecdc4" {...S} strokeWidth={3} />
          <text x={151} y={47} textAnchor="middle" fontSize={16} className="comic" fill="#111">REAL</text>
          <rect x={118} y={66} width={66} height={30} rx={6} fill="#ff6b6b" {...S} strokeWidth={3} />
          <text x={151} y={87} textAnchor="middle" fontSize={16} className="comic" fill="#111">FAKE</text>
        </g>
      )}
      {kind === "app" && (
        <g>
          <rect x={24} y={14} width={152} height={94} rx={8} fill="#fff" {...S} />
          <path d="M24 32 H176" {...L} strokeWidth={3} />
          {[0, 1, 2].map((n) => <circle key={n} cx={36 + n * 10} cy={23} r={3} fill={COLORS[n]} stroke="#111" strokeWidth={1.5} />)}
          <rect x={44} y={44} width={50} height={50} rx={6} fill={color} stroke="#111" strokeWidth={3} />
          <path d="M58 76 l10 -12 l10 12 M68 64 v20" {...L} strokeWidth={3} />
          <rect x={104} y={50} width={56} height={14} rx={7} fill="#4ecdc4" stroke="#111" strokeWidth={3} />
          <rect x={104} y={72} width={40} height={10} rx={5} fill="#eee" stroke="#111" strokeWidth={2} />
        </g>
      )}
      {kind === "robot" && (
        <g>
          <rect x={30} y={34} width={64} height={52} rx={12} fill={color} {...S} />
          <path d="M62 34 V20" {...L} /><circle cx={62} cy={16} r={5} fill="#ff6b6b" {...S} strokeWidth={3} />
          <circle cx={48} cy={58} r={7} fill="#fff" {...S} strokeWidth={3} /><circle cx={76} cy={58} r={7} fill="#fff" {...S} strokeWidth={3} />
          <path d="M50 76 H74" {...L} strokeWidth={3} />
          <path d="M110 18 H160 L176 34 V106 H110 Z" fill="#fff" {...S} />
          {[44, 58, 72].map((y) => <path key={y} d={`M122 ${y} H162`} {...L} strokeWidth={3} />)}
          <path d="M124 90 l8 8 l16 -18" {...L} stroke="#2a9d8f" strokeWidth={5} />
        </g>
      )}
      {kind === "plug" && (
        <g>
          <rect x={20} y={40} width={56} height={44} rx={10} fill={color} {...S} />
          <text x={48} y={68} textAnchor="middle" fontSize={16} className="comic" fill="#111">AGENT</text>
          <rect x={124} y={40} width={56} height={44} rx={10} fill="#fff" {...S} />
          <text x={152} y={68} textAnchor="middle" fontSize={16} className="comic" fill="#111">TOOL</text>
          <path d="M76 62 H96 M104 62 H124" {...L} />
          <rect x={94} y={50} width={12} height={24} rx={3} fill="#ffd93d" {...S} strokeWidth={3} />
          <path d="M98 34 l6 -12 M104 34 l10 -8" {...L} stroke="#e63946" strokeWidth={3} />
        </g>
      )}
      {kind === "network" && (
        <g>
          {[[100, 60, 0], [40, 28, 1], [160, 28, 2], [40, 94, 3], [160, 94, 4]].map(([x, y]) => <path key={`${x}${y}`} d={`M100 60 L${x} ${y}`} {...L} strokeWidth={3} />)}
          {[[100, 60, 0], [40, 28, 1], [160, 28, 2], [40, 94, 3], [160, 94, 4]].map(([x, y, c], n) => (
            <circle key={n} cx={x} cy={y} r={n === 0 ? 20 : 14} fill={n === 0 ? color : COLORS[c]} {...S} strokeWidth={3} />
          ))}
          <text x={100} y={66} textAnchor="middle" fontSize={15} className="comic" fill="#111">AI</text>
        </g>
      )}
    </svg>
  );
}

export function Origin() {
  const o = story.origin;
  return (
    <div className="relative z-[2] w-full max-w-6xl">
      <h2 className="hyper comic reveal mb-6 text-center text-5xl md:text-6xl">{o.title}</h2>

      <div className="spark grid items-center gap-6 md:grid-cols-[1fr_1.1fr]">
        <div className="spark-scene mx-auto w-full max-w-md"><Scene kind="spark" color="#4ecdc4" /></div>
        <div className="flex flex-col gap-4">
          <p className="comic text-2xl">Ep.0 · The spark · {o.spark.date}</p>
          <figure className="spark-tweet bubble text-left">
            <figcaption className="text-sm font-bold text-[#536471]">{o.spark.name} {o.spark.handle}</figcaption>
            <blockquote className="mt-1 text-xl font-black md:text-2xl">&ldquo;{o.spark.tweet}&rdquo;</blockquote>
          </figure>
          <p className="spark-reaction caption-box self-start text-base">{o.spark.reaction}</p>
        </div>
      </div>

      <p className="mt-10 flex flex-wrap items-baseline justify-center gap-x-8 gap-y-2">
        {o.stats.map((s, i) => (
          <span key={s.label} className="origin-stat flex items-baseline gap-2">
            <span className="sfx-text text-6xl leading-none md:text-7xl" style={{ color: COLORS[i + 1] }}>
              <span className="ticker tabular-nums" data-value={s.value} data-decimals={0}>0{s.suffix}</span>
            </span>
            <span className="comic text-xl uppercase">{s.label}</span>
          </span>
        ))}
      </p>

      <ol className="evolution mt-6 flex flex-wrap items-center justify-center gap-2" aria-label="Skill evolution">
        {o.evolution.map((e, i) => (
          <li key={e} className="evo-step flex items-center gap-2">
            <span className="comic text-2xl md:text-3xl" style={{ color: i === o.evolution.length - 1 ? "#fff" : "#111", WebkitTextStroke: i === o.evolution.length - 1 ? "1.5px #111" : undefined }}>{e}</span>
            {i < o.evolution.length - 1 && <span aria-hidden className="comic text-2xl text-[#e63946]">→</span>}
          </li>
        ))}
      </ol>

      <div className="timeline relative mt-14">
        <svg aria-hidden className="absolute inset-y-0 left-6 h-full w-4 md:left-1/2 md:-translate-x-1/2" preserveAspectRatio="none" viewBox="0 0 10 100">
          <path className="timeline-path" d="M5 0 V100" stroke="#111" strokeWidth={4} vectorEffect="non-scaling-stroke" strokeDasharray="1" pathLength={1} />
        </svg>
        <ol className="space-y-16">
          {o.checkpoints.map((c, i) => {
            const right = i % 2 === 1;
            const color = COLORS[i % COLORS.length];
            return (
              <li key={c.title} className={`checkpoint relative grid items-center gap-2 pl-16 md:grid-cols-2 md:gap-14 md:pl-0`} data-side={right ? "r" : "l"}>
                <span aria-hidden className="cp-dot comic absolute left-2 top-2 grid h-9 w-9 place-items-center rounded-full border-4 border-[#111] text-base md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2" style={{ background: color }}>
                  {i + 1}
                </span>
                <div className={`cp-art h-28 md:h-40 ${right ? "md:order-2" : ""}`}><Scene kind={c.scene} color={color} /></div>
                <div className={`cp-text ${right ? "md:order-1 md:text-right" : ""}`}>
                  <p className="comic text-xl" style={{ color: color === "#ffd93d" ? "#b38900" : color === "#ff9ff3" ? "#c2188f" : color === "#2fd1ff" ? "#0b7fa8" : color }}>{c.date} · {c.stage}</p>
                  <h3 className="sfx-text text-5xl leading-none md:text-6xl">{c.title}</h3>
                  <p className="mt-2 text-base font-bold">{c.learned}</p>
                  <p className="mt-1 font-mono text-xs text-[#333]">{c.repo}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
