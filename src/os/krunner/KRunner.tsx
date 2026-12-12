"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useWindowStore, APP_META, type AppId } from "@/stores/window-store";
import { projects } from "@/content/profile";
import { useAskStore } from "@/stores/ask-store";

type Item = { label: string; run: () => void };

export function KRunner() {
  const [show, setShow] = useState(false);
  const [q, setQ] = useState("");
  const open = useWindowStore((s) => s.open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShow((v) => !v);
        setQ("");
      } else if (e.key === "Escape") setShow(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const onAuto = (e: Event) => {
      const { text, appId } = (e as CustomEvent<{ text: string; appId: AppId }>).detail;
      setShow(true);
      setQ("");
      [...text].forEach((_, n) => timers.push(setTimeout(() => setQ(text.slice(0, n + 1)), 400 + n * 80)));
      timers.push(setTimeout(() => {
        setShow(false);
        open(appId);
      }, 400 + text.length * 80 + 600));
    };
    window.addEventListener("toba:autotype", onAuto);
    return () => {
      window.removeEventListener("toba:autotype", onAuto);
      timers.forEach(clearTimeout);
    };
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const apps = (Object.keys(APP_META) as AppId[]).map((id) => ({
      label: `Open ${APP_META[id].title}`,
      run: () => open(id),
    }));
    const projs = projects.map((p) => ({
      label: `Project: ${p.title}`,
      run: () => open("dolphin"),
    }));
    const about = { label: "About Toba", run: () => open("welcome") };
    const ask = { label: "Ask Gilbert", run: () => useAskStore.getState().setOpen(true) };
    return [about, ask, ...apps, ...projs];
  }, [open]);

  const results = items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase())).slice(0, 8);

  if (!show) return null;
  return (
    <div className="absolute inset-0 z-(--z-krunner) flex items-start justify-center bg-black/40 pt-[20vh]" onClick={() => setShow(false)}>
      <div role="dialog" aria-label="KRunner" className="glass w-[480px] shadow-popover overflow-hidden rounded-win border border-primary" onClick={(e) => e.stopPropagation()}>
        <label className="flex items-center gap-2 border-b border-border px-3 py-2">
          <Search size={16} className="text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) {
                results[0].run();
                setShow(false);
              }
            }}
            placeholder="Search apps and projects..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>
        <ul>
          {results.map((r) => (
            <li key={r.label}>
              <button onClick={() => { r.run(); setShow(false); }} className="w-full px-3 py-2 text-left text-sm hover:bg-accent">
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
