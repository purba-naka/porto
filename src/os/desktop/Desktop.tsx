"use client";

import { useEffect, useMemo, useState } from "react";
import { FolderOpen, User, FileText, Mail, Briefcase } from "lucide-react";
import { useWindowStore, ROUTE_FOR, type AppId } from "@/stores/window-store";
import { useSessionStore } from "@/stores/session-store";
import { useRiceStore } from "@/stores/rice-store";
import { WindowFrame } from "@/os/window/WindowFrame";
import { computeTiling } from "@/os/window/tiling";
import { useTilingStore } from "@/stores/tiling-store";
import { Panel } from "@/os/panel/Panel";
import { KRunner } from "@/os/krunner/KRunner";
import { Boot } from "@/os/boot/Boot";
import { Dolphin } from "@/apps/dolphin";
import { InfoCenter } from "@/apps/info-center";
import { Okular } from "@/apps/okular";
import { KMail } from "@/apps/kmail";
import { Settings } from "@/apps/settings";
import { Konsole } from "@/apps/konsole";
import { Monitor } from "@/apps/monitor";
import { KBlocks } from "@/games/kblocks";
import { Kapman } from "@/games/kapman";
import { NightScene } from "@/os/desktop/NightScene";
import { SkyLife } from "@/os/desktop/SkyLife";
import { Career } from "@/apps/career";
import { Mascot } from "@/os/panel/Mascot";
import { Dock, DOCK_WIDTH } from "@/os/panel/Dock";
import { IntroCard } from "@/os/desktop/IntroCard";
import { Welcome, WELCOME_KEY } from "@/apps/welcome";

const ICONS: { appId: AppId; label: string; Icon: typeof User }[] = [
  { appId: "dolphin", label: "Projects", Icon: FolderOpen },
  { appId: "info", label: "About Me", Icon: User },
  { appId: "career", label: "Career", Icon: Briefcase },
  { appId: "okular", label: "Resume.pdf", Icon: FileText },
  { appId: "kmail", label: "Contact", Icon: Mail },
];

function AppBody({ appId, slug, active }: { appId: AppId; slug?: string; active: boolean }) {
  switch (appId) {
    case "dolphin": return <Dolphin initialSlug={slug} />;
    case "info": return <InfoCenter />;
    case "okular": return <Okular />;
    case "kmail": return <KMail />;
    case "settings": return <Settings />;
    case "konsole": return <Konsole />;
    case "monitor": return <Monitor />;
    case "kblocks": return <KBlocks active={active} />;
    case "kapman": return <Kapman active={active} />;
    case "career": return <Career active={active} />;
    case "welcome": return <Welcome active={active} />;
  }
}

const PANEL = 72;

export function Desktop({ initial, slug }: { initial?: AppId; slug?: string }) {
  const { windows, open, mode, workspace, toggleMode, setWorkspace, close, focusedId } = useWindowStore();
  const { ratios, setRatio } = useTilingStore();
  const bootPhase = useSessionStore((s) => s.phase);
  const booting = bootPhase !== "pending" && bootPhase !== "done";
  const { gaps, panel, wallpaper, motion } = useRiceStore();
  const [size, setSize] = useState({ w: 1280, h: 720 });
  const [hour, setHour] = useState(18);

  useEffect(() => {
    const tick = () => setHour(new Date().getHours());
    tick();
    const t = setInterval(tick, 600000);
    return () => clearInterval(t);
  }, []);
  const tint =
    hour >= 5 && hour < 11 ? "rgba(250, 189, 47, 0.12)"
    : hour >= 11 && hour < 16 ? "rgba(0, 0, 0, 0)"
    : hour >= 16 && hour < 19 ? "rgba(254, 128, 25, 0.1)"
    : "rgba(29, 32, 33, 0.55)";

  useEffect(() => {
    if (initial) open(initial);
  }, [initial, open]);

  useEffect(() => {
    if (bootPhase !== "done" || initial || localStorage.getItem(WELCOME_KEY) === "1") return;
    const reduce = motion !== "full" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => {
      if (reduce) open("welcome");
      else window.dispatchEvent(new CustomEvent("toba:autotype", { detail: { text: "about toba", appId: "welcome" } }));
    }, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bootPhase, initial, open]);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      const appId = (Object.entries(ROUTE_FOR).find(([, r]) => r === path)?.[0] as AppId | undefined);
      if (appId) {
        open(appId);
        return;
      }
      const state = useWindowStore.getState();
      const toClose = state.windows.find((w) => ROUTE_FOR[w.appId] && w.id === state.focusedId);
      if (toClose) close(toClose.id);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [open, close]);

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || !e.shiftKey) return;
      if (e.code === "KeyT") toggleMode();
      else if (e.code === "KeyQ") {
        const id = useWindowStore.getState().focusedId;
        if (id) close(id);
      } else if (e.code === "Enter") open("konsole");
      else if (/^Digit[1-3]$/.test(e.code)) setWorkspace(Number(e.code.slice(5)));
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleMode, close, open, setWorkspace]);

  const area = useMemo(
    () => ({ x: DOCK_WIDTH, y: panel === "top" ? PANEL : 0, w: size.w - DOCK_WIDTH, h: size.h - PANEL }),
    [size, panel],
  );
  const visible = windows.filter((w) => w.workspace === workspace && w.status !== "minimized");
  const { tiles, dividers } = mode === "tiling" ? computeTiling(visible.map((w) => w.id), area, gaps, ratios) : { tiles: {}, dividers: [] };

  const startDividerDrag = (id: string, orientation: "v" | "h") => (e: React.PointerEvent) => {
    e.preventDefault();
    const startPx = e.clientX;
    const startPy = e.clientY;
    const startRatio = ratios[id] ?? 0.5;
    const span = orientation === "v" ? area.w : area.h;
    const onMove = (ev: PointerEvent) => {
      const delta = orientation === "v" ? ev.clientX - startPx : ev.clientY - startPy;
      setRatio(id, startRatio + delta / span);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <main
      className={`relative h-full w-full overflow-hidden bg-background ${wallpaper === "aurora" ? "aurora" : wallpaper === "night" ? "bg-[url(/wallpaper-night.webp)] bg-cover bg-center" : "bg-[url(/wallpaper.webp)] bg-cover bg-center"}`}
    >
      {wallpaper === "night" && <NightScene animate={motion === "full"} />}
      {motion === "full" && wallpaper !== "aurora" && <SkyLife key={wallpaper} night={wallpaper === "night"} />}
      {wallpaper === "image" && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: tint }} />}
      <div inert={booting || undefined}>
      <ul className="absolute right-4 top-4 flex flex-col gap-3" style={{ top: panel === "top" ? PANEL + 8 : 16 }}>
        {ICONS.map(({ appId, label, Icon }) => (
          <li key={appId}>
            <button
              onClick={() => open(appId)}
              onKeyDown={(e) => e.key === "Enter" && open(appId)}
              className="flex w-24 flex-col items-center gap-1 rounded p-2 text-xs hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-border bg-background/70 backdrop-blur-sm">
                <Icon size={28} className="text-foreground" />
              </span>
              <span className="whitespace-nowrap rounded bg-background/60 px-1.5 py-0.5 text-foreground">{label}</span>
            </button>
          </li>
        ))}
      </ul>
      {windows
        .filter((w) => w.workspace === workspace)
        .map((w) => (
          <WindowFrame
            key={w.id}
            win={w}
            tile={mode === "tiling" ? tiles[w.id] : undefined}
            maxRect={area}
          >
            <AppBody appId={w.appId} slug={w.appId === initial ? slug : undefined} active={focusedId === w.id && w.status !== "minimized"} />
          </WindowFrame>
        ))}
      {mode === "tiling" && dividers.map((d) => (
        <div
          key={d.id}
          onPointerDown={startDividerDrag(d.id, d.orientation)}
          className={`absolute z-40 ${d.orientation === "v" ? "cursor-col-resize" : "cursor-row-resize"}`}
          style={{ left: d.rect.x, top: d.rect.y, width: d.rect.w, height: d.rect.h }}
        />
      ))}
      <IntroCard />
      <Dock />
      <Mascot />
      <Panel />
      <KRunner />
      </div>
      <Boot />
    </main>
  );
}
