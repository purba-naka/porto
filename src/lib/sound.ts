import { useRiceStore } from "@/stores/rice-store";

let ctx: AudioContext | null = null;

export function playSound(kind: "click" | "open" | "login") {
  if (typeof window === "undefined" || !useRiceStore.getState().sound) return;
  try {
    ctx ??= new AudioContext();
    const freqs = kind === "login" ? [523, 659, 784] : kind === "open" ? [440, 554] : [660];
    freqs.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      const t0 = ctx!.currentTime + i * 0.09;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.06, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      o.connect(g).connect(ctx!.destination);
      o.start(t0);
      o.stop(t0 + 0.15);
    });
  } catch {}
}
