"use client";

import { useState } from "react";
import { useRiceStore, pickRice, type Rice } from "@/stores/rice-store";
import { THEMES, ACCENT_KEYS, getTheme } from "@/themes";
import { encodeRice } from "@/lib/rice-url";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

const sel = "rounded border border-border bg-secondary px-2 py-1 text-sm";

export function Settings() {
  const rice = useRiceStore();
  const { set, reset } = rice;
  const [copied, setCopied] = useState(false);
  const th = getTheme(rice.theme);

  const share = async () => {
    const url = `${location.origin}/?rice=${encodeRice(pickRice(rice))}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  const slider = (k: "blur" | "opacity" | "radius" | "gaps", min: number, max: number, step: number) => (
    <input
      type="range" min={min} max={max} step={step} value={rice[k]}
      aria-label={k}
      onChange={(e) => set({ [k]: Number(e.target.value) } as Partial<Rice>)}
      className="w-40 accent-primary"
    />
  );

  return (
    <div className="divide-y divide-border">
      <Row label="Theme">
        <select className={sel} value={rice.theme} onChange={(e) => set({ theme: e.target.value })}>
          {THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Row>
      <Row label="Accent">
        <div className="flex gap-1.5">
          {ACCENT_KEYS.map((k) => (
            <button
              key={k} aria-label={k} aria-pressed={rice.accent === k}
              onClick={() => set({ accent: k })}
              style={{ background: th.accents[k] }}
              className={`h-6 w-6 rounded-full border-2 ${rice.accent === k ? "border-foreground" : "border-transparent"}`}
            />
          ))}
        </div>
      </Row>
      <Row label="Wallpaper">
        <select className={sel} value={rice.wallpaper} onChange={(e) => set({ wallpaper: e.target.value as Rice["wallpaper"] })}>
          <option value="image">Toba sunset</option>
          <option value="night">Toba night</option>
          <option value="aurora">Aurora</option>
        </select>
      </Row>
      <Row label={`Blur (${rice.blur}px)`}>{slider("blur", 0, 40, 1)}</Row>
      <Row label={`Opacity (${Math.round(rice.opacity * 100)}%)`}>{slider("opacity", 0.3, 1, 0.05)}</Row>
      <Row label={`Corner radius (${rice.radius}px)`}>{slider("radius", 0, 28, 1)}</Row>
      <Row label={`Tiling gaps (${rice.gaps}px)`}>{slider("gaps", 0, 32, 1)}</Row>
      <Row label="UI font">
        <select className={sel} value={rice.font} onChange={(e) => set({ font: e.target.value as Rice["font"] })}>
          <option value="inter">Inter</option>
          <option value="noto">Noto Sans</option>
          <option value="mono">JetBrains Mono</option>
        </select>
      </Row>
      <Row label="Panel">
        <select className={sel} value={rice.panel} onChange={(e) => set({ panel: e.target.value as Rice["panel"] })}>
          <option value="bottom">Bottom</option>
          <option value="top">Top</option>
        </select>
      </Row>
      <Row label="Motion">
        <select className={sel} value={rice.motion} onChange={(e) => set({ motion: e.target.value as Rice["motion"] })}>
          <option value="full">Full</option>
          <option value="reduced">Reduced</option>
          <option value="off">Off</option>
        </select>
      </Row>
      <Row label="Sound effects">
        <input type="checkbox" checked={rice.sound} onChange={(e) => set({ sound: e.target.checked })} className="h-4 w-4 accent-primary" />
      </Row>
      <div className="flex gap-2 pt-3">
        <button onClick={share} className="rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground">{copied ? "Link copied" : "Share my rice"}</button>
        <button onClick={reset} className="rounded border border-border px-3 py-1.5 text-sm hover:bg-accent">Reset to Gilbert&apos;s rice</button>
      </div>
    </div>
  );
}
