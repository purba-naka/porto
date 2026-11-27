"use client";

import { useEffect, useState } from "react";
import { LayoutGrid, Columns2, Power, LogOut, Settings as Cog } from "lucide-react";
import { useWindowStore, APP_META, WORKSPACES, type AppId } from "@/stores/window-store";
import { useRiceStore } from "@/stores/rice-store";
import { useSessionStore } from "@/stores/session-store";

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, []);
  return (
    <time className="px-3 text-sm tabular-nums">
      {now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--"}
    </time>
  );
}

export function Panel() {
  const { windows, focusedId, focus, open, mode, toggleMode, workspace, setWorkspace } = useWindowStore();
  const pos = useRiceStore((s) => s.panel);
  const setPhase = useSessionStore((s) => s.setPhase);
  const [menu, setMenu] = useState(false);
  const here = windows.filter((w) => w.workspace === workspace);

  return (
    <nav
      className={`glass absolute inset-x-3 z-(--z-panel) shadow-dock flex h-12 items-center gap-2 rounded-win border border-border px-2 ${pos === "top" ? "top-3" : "bottom-3"}`}
    >
      <div className="relative">
        <button aria-label="Launcher" aria-expanded={menu} onClick={() => setMenu((v) => !v)} className="rounded p-2 hover:bg-accent">
          <LayoutGrid size={18} className="text-primary" />
        </button>
        {menu && (
          <ul className={`glass shadow-popover absolute left-0 w-48 rounded-win border border-border p-1 ${pos === "top" ? "top-11" : "bottom-11"}`}>
            {(Object.keys(APP_META) as AppId[]).map((id) => (
              <li key={id}>
                <button onClick={() => { open(id); setMenu(false); }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent">
                  {id === "settings" && <Cog size={14} />}{APP_META[id].title}
                </button>
              </li>
            ))}
            <li className="my-1 border-t border-border" />
            <li><button onClick={() => { setMenu(false); setPhase("login"); }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent"><LogOut size={14} /> Log out</button></li>
            <li><button onClick={() => { setMenu(false); setPhase("shutdown"); }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent"><Power size={14} /> Shut down</button></li>
          </ul>
        )}
      </div>
      <ul className="flex flex-1 gap-1 overflow-hidden">
        {here.map((w) => (
          <li key={w.id}>
            <button
              onClick={() => (w.status === "minimized" ? open(w.appId) : focus(w.id))}
              className={`rounded px-3 py-1 text-sm hover:bg-accent ${focusedId === w.id ? "bg-accent" : ""}`}
            >
              {APP_META[w.appId].title}
            </button>
          </li>
        ))}
      </ul>
      <div role="group" aria-label="Workspaces" className="flex gap-1">
        {WORKSPACES.map((name, i) => (
          <button
            key={name} title={name} aria-label={`Workspace ${i + 1}: ${name}`} aria-pressed={workspace === i + 1}
            onClick={() => setWorkspace(i + 1)}
            className={`h-6 w-6 rounded text-xs ${workspace === i + 1 ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}
          >{i + 1}</button>
        ))}
      </div>
      <button
        aria-label="Toggle tiling mode" aria-pressed={mode === "tiling"} title="Tiling (Alt+Shift+T)"
        onClick={toggleMode}
        className={`rounded p-2 ${mode === "tiling" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}
      ><Columns2 size={16} /></button>
      <Clock />
    </nav>
  );
}
