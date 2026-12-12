let ctx: AudioContext | null = null;
let enabled = true;

export const setSfx = (on: boolean) => {
  enabled = on;
  if (on) unlockSfx();
};

export const unlockSfx = () => {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {}
};

type Kind = "pop" | "whoosh" | "flip" | "stamp" | "level";

function tone(f: number, t0: number, dur: number, type: OscillatorType, vol = 0.07, slide?: number) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx!.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(t0: number, dur: number, vol = 0.08, freq = 1200) {
  const len = Math.floor(ctx!.sampleRate * dur);
  const buf = ctx!.createBuffer(1, len, ctx!.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx!.createBufferSource();
  const f = ctx!.createBiquadFilter();
  const g = ctx!.createGain();
  src.buffer = buf;
  f.type = "bandpass";
  f.frequency.value = freq;
  g.gain.value = vol;
  src.connect(f).connect(g).connect(ctx!.destination);
  src.start(t0);
}

export function sfx(kind: Kind) {
  if (!enabled || !ctx || ctx.state !== "running") return;
  const t = ctx.currentTime;
  if (kind === "pop") tone(520, t, 0.12, "triangle", 0.08, 900);
  else if (kind === "whoosh") noise(t, 0.35, 0.12, 900);
  else if (kind === "flip") { noise(t, 0.12, 0.1, 2500); noise(t + 0.08, 0.1, 0.06, 1800); }
  else if (kind === "stamp") { tone(110, t, 0.2, "square", 0.08, 60); noise(t, 0.08, 0.1, 400); }
  else [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.18, "square", 0.04));
}
