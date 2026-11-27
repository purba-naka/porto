"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useState } from "react";
import { profile } from "@/content/profile";
import { useWindowStore, type AppId } from "@/stores/window-store";
import { useRiceStore } from "@/stores/rice-store";
import { DOCK_WIDTH } from "@/os/panel/Dock";

const ACTIONS: { label: string; appId: AppId }[] = [
  { label: "Projects", appId: "dolphin" },
  { label: "Career", appId: "career" },
  { label: "Resume", appId: "okular" },
  { label: "Contact", appId: "kmail" },
];

const BARS = (() => {
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 36 }, () => 1 + Math.floor(rand() * 3));
})();

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[9px] uppercase tracking-widest text-muted-foreground">{label}</dt>
      <dd className="text-xs font-medium">{value}</dd>
    </div>
  );
}

const DISMISS_KEY = "toba-idcard-dismissed";

export function IntroCard() {
  const open = useWindowStore((s) => s.open);
  const panel = useRiceStore((s) => s.panel);
  const swing = useRiceStore((s) => s.motion) === "full";
  const id = profile.idCard;
  const [dismissed, setDismissed] = useState(
    () => typeof window !== "undefined" && localStorage.getItem(DISMISS_KEY) === "1",
  );

  if (dismissed) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  return (
    <section
      aria-label="Identity card"
      className={`absolute z-[1] hidden w-60 origin-top md:block ${swing ? "idcard-swing" : ""}`}
      style={{ left: DOCK_WIDTH + 24, top: panel === "top" ? 72 : 0, rotate: swing ? undefined : "-2.5deg" }}
    >
      <div aria-hidden className="mx-auto flex w-10 flex-col items-center">
        <div className="h-8 w-4 bg-primary" />
        <div className="h-3 w-10 rounded-sm border border-border bg-secondary" />
      </div>

      <div className="glass-lite relative -mt-1 overflow-hidden rounded-win border border-border shadow-popover">
        <button
          type="button"
          aria-label="Dismiss identity card"
          onClick={dismiss}
          className="absolute right-1.5 top-1.5 z-10 rounded p-0.5 text-primary-foreground/80 hover:bg-black/20 hover:text-primary-foreground"
        >
          <X size={14} />
        </button>
        <div className="flex items-center justify-between bg-primary px-3 py-1.5 text-primary-foreground">
          <span className="text-xs font-bold tracking-widest">{id.org}</span>
          <span className="text-[9px] font-semibold uppercase tracking-widest">Staff ID</span>
        </div>

        <div className="px-3 pt-3">
          <div className="relative mx-auto aspect-[3/4] w-36 overflow-hidden rounded border-2 border-border bg-secondary">
            <Image
              src="/gilbert.png"
              alt={`Portrait of ${profile.name}`}
              fill
              sizes="144px"
              priority
              unoptimized
              className="object-cover object-top [image-rendering:pixelated]"
            />
          </div>
        </div>

        <div className="px-3 pb-3 pt-2 text-center">
          <h1 className="text-sm font-semibold leading-tight">{profile.name}</h1>
          <p className="text-xs text-primary">{profile.role}</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-dashed border-border px-3 py-2">
          <Field label="ID No." value={id.number} />
          <Field label="Access" value={id.access} />
          <div className="col-span-2">
            <Field label="Department" value={id.department} />
          </div>
        </dl>

        <div aria-hidden className="flex h-7 items-stretch justify-center gap-px px-3 pb-2">
          {BARS.map((w, i) => (
            <span key={i} className="bg-foreground" style={{ width: w }} />
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-border bg-secondary/60 px-3 py-2">
          {ACTIONS.map((a) => (
            <button
              key={a.appId}
              onClick={() => open(a.appId)}
              className="rounded-full bg-background/60 px-2.5 py-0.5 text-[11px] hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
