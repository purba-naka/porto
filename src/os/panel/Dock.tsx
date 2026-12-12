"use client";

import { FolderOpen, User, Briefcase, FileText, Mail, Terminal, Settings, Gamepad2, Ghost, Activity, Sparkles, BookOpen } from "lucide-react";
import { useWindowStore, APP_META, type AppId } from "@/stores/window-store";
import { useRiceStore } from "@/stores/rice-store";

const ITEMS: { appId: AppId; Icon: typeof User }[] = [
  { appId: "dolphin", Icon: FolderOpen },
  { appId: "info", Icon: User },
  { appId: "career", Icon: Briefcase },
  { appId: "okular", Icon: FileText },
  { appId: "kmail", Icon: Mail },
  { appId: "konsole", Icon: Terminal },
  { appId: "monitor", Icon: Activity },
  { appId: "kblocks", Icon: Gamepad2 },
  { appId: "kapman", Icon: Ghost },
  { appId: "settings", Icon: Settings },
];

export const DOCK_WIDTH = 72;

export function Dock() {
  const { windows, open, close, focusedId } = useWindowStore();
  const welcome = windows.find((w) => w.appId === "welcome");
  const pos = useRiceStore((s) => s.panel);
  return (
    <div
      className="pointer-events-none absolute left-3 z-(--z-dock) flex items-center"
      style={pos === "top" ? { top: 72, bottom: 12 } : { top: 12, bottom: 72 }}
    >
      <nav
        aria-label="Dock"
        className="glass-lite pointer-events-auto flex max-h-full w-14 flex-col items-center gap-1 overflow-y-auto rounded-win border border-border py-2 shadow-dock"
      >
      <button
        aria-label="About me"
        aria-pressed={!!welcome}
        title="About me"
        onClick={() => (welcome ? close(welcome.id) : open("welcome"))}
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring ${welcome ? "bg-accent" : ""}`}
      >
        <Sparkles size={22} />
      </button>
      <button
        aria-label="Play my story"
        title="Play my story"
        onClick={() => window.dispatchEvent(new Event("toba:story"))}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
      >
        <BookOpen size={22} />
      </button>
      <div aria-hidden className="my-1 h-px w-8 shrink-0 bg-border" />
      {ITEMS.map(({ appId, Icon }) => {
        const win = windows.find((w) => w.appId === appId);
        const focused = win && win.id === focusedId;
        return (
          <button
            key={appId}
            aria-label={APP_META[appId].title}
            title={APP_META[appId].title}
            onClick={() => open(appId)}
            className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-lg text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring ${focused ? "bg-accent" : ""}`}
          >
            <Icon size={22} />
            {win && <span aria-hidden className="absolute -left-1.5 h-1.5 w-1.5 rounded-full bg-primary" />}
          </button>
        );
      })}
      </nav>
    </div>
  );
}
