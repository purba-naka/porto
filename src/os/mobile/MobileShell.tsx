"use client";

import { useEffect, useMemo, useState } from "react";
import { FolderOpen, User, FileText, Mail, Briefcase, Settings as Cog, Search, Volume2, VolumeX, Moon, Sun, Sparkles, X } from "lucide-react";
import { useWindowStore, APP_META, type AppId } from "@/stores/window-store";
import { useRiceStore } from "@/stores/rice-store";
import { Dolphin } from "@/apps/dolphin";
import { InfoCenter } from "@/apps/info-center";
import { Okular } from "@/apps/okular";
import { KMail } from "@/apps/kmail";
import { Settings } from "@/apps/settings";
import { Career } from "@/apps/career";
import { Welcome, WELCOME_KEY } from "@/apps/welcome";
import { MobileIdCard } from "@/os/mobile/MobileIdCard";
import { LockScreen } from "@/os/mobile/LockScreen";
import { useSwipe } from "@/os/mobile/use-swipe";
import { haptic } from "@/lib/haptic";

type MobileApp = "dolphin" | "info" | "career" | "okular" | "kmail" | "settings" | "welcome";

const APPS: { appId: MobileApp; label: string; Icon: typeof User }[] = [
  { appId: "info", label: "About Me", Icon: User },
  { appId: "dolphin", label: "Projects", Icon: FolderOpen },
  { appId: "career", label: "Career", Icon: Briefcase },
  { appId: "kmail", label: "Contact", Icon: Mail },
  { appId: "okular", label: "Resume", Icon: FileText },
  { appId: "settings", label: "Settings", Icon: Cog },
  { appId: "welcome", label: "Intro", Icon: Sparkles },
];
const DOCK: MobileApp[] = ["info", "dolphin", "career", "kmail"];
const MOBILE_IDS = new Set<AppId>(APPS.map((a) => a.appId));
const UNLOCK_KEY = "toba-mobile-unlocked";

function AppBody({ appId, slug }: { appId: AppId; slug?: string }) {
  switch (appId) {
    case "dolphin": return <Dolphin initialSlug={slug} />;
    case "info": return <InfoCenter />;
    case "okular": return <Okular />;
    case "kmail": return <KMail />;
    case "settings": return <Settings />;
    case "career": return <Career lite />;
    case "welcome": return <Welcome />;
    default: return null;
  }
}

function AppIcon({ appId, label, Icon, onOpen, showLabel = true }: (typeof APPS)[number] & { onOpen: (id: MobileApp) => void; showLabel?: boolean }) {
  return (
    <button aria-label={label} onClick={() => onOpen(appId)} className="flex flex-col items-center gap-1.5 text-xs text-white active:scale-95 transition-transform">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-border bg-background/75 shadow-lg backdrop-blur-md">
        <Icon size={26} className="text-primary" />
      </span>
      {showLabel && <span className="drop-shadow">{label}</span>}
    </button>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  return <>{now?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) ?? ""}</>;
}

export function MobileShell({ initial, slug }: { initial?: AppId; slug?: string }) {
  const { windows, open, close, focusedId, focus, minimize } = useWindowStore();
  const rice = useRiceStore();
  const [locked, setLocked] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [actions, setActions] = useState(false);
  const [tasks, setTasks] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!initial && sessionStorage.getItem(UNLOCK_KEY) !== "1") setLocked(true);
  }, [initial]);

  useEffect(() => {
    if (initial && MOBILE_IDS.has(initial)) open(initial);
  }, [initial, open]);

  useEffect(() => {
    if (!locked && !initial && sessionStorage.getItem(UNLOCK_KEY) === "1" && localStorage.getItem(WELCOME_KEY) !== "1") open("welcome");
  }, [locked, initial, open]);

  useEffect(() => {
    const onPop = () => {
      const s = useWindowStore.getState();
      const w = s.windows.find((x) => x.id === s.focusedId && x.status !== "minimized");
      if (window.location.pathname === "/" && w) s.close(w.id);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const current = windows.find((w) => w.id === focusedId && w.status !== "minimized" && MOBILE_IDS.has(w.appId));
  const running = windows.filter((w) => MOBILE_IDS.has(w.appId));

  const launch = (id: MobileApp) => {
    haptic();
    setDrawer(false);
    setTasks(false);
    setQuery("");
    open(id);
  };
  const goHome = () => {
    haptic();
    setTasks(false);
    if (current) minimize(current.id);
  };

  const homeSwipe = useSwipe({
    onSwipe: (d) => {
      if (d === "up") { haptic(); setDrawer(true); }
      if (d === "down") { haptic(); setActions(true); }
    },
  });
  const barSwipe = useSwipe({
    onSwipe: (d) => d === "up" && goHome(),
    onHold: () => { haptic(20); setTasks(true); },
    threshold: 30,
  });
  const drawerSwipe = useSwipe({ onSwipe: (d) => d === "down" && setDrawer(false) });
  const actionSwipe = useSwipe({ onSwipe: (d) => d === "up" && setActions(false) });

  const results = useMemo(() => APPS.filter((a) => a.label.toLowerCase().includes(query.toLowerCase())), [query]);
  const bg = rice.wallpaper === "aurora" ? "aurora" : rice.wallpaper === "night" ? "bg-[url(/wallpaper-night.webp)] bg-cover bg-center" : "bg-[url(/wallpaper.webp)] bg-cover bg-center";

  return (
    <main className={`fixed inset-0 overflow-hidden bg-background ${bg}`}>
      <div className="absolute inset-x-0 top-0 z-30 flex h-7 items-center justify-between px-4 text-xs text-white" onClick={() => setActions(true)}>
        <span className="tabular-nums"><Clock /></span>
        <span>TobaOS</span>
      </div>

      <div inert={locked || drawer || actions || tasks || !!current || undefined} {...homeSwipe} className="absolute inset-0 flex touch-none flex-col px-5 pb-6 pt-12">
        <p className="mb-3 text-5xl font-light tabular-nums text-white drop-shadow"><Clock /></p>
        <MobileIdCard onOpen={() => launch("info")} />
        <ul className="mt-6 grid grid-cols-4 gap-y-6">
          {APPS.filter((a) => !DOCK.includes(a.appId)).map((a) => (
            <li key={a.appId} className="flex justify-center"><AppIcon {...a} onOpen={launch} /></li>
          ))}
        </ul>
        <p className="mt-auto pb-3 text-center text-[11px] text-white/80 drop-shadow">Swipe up for all apps, down for quick settings</p>
        <nav className="flex justify-around rounded-3xl border border-border bg-background/60 py-3 backdrop-blur-md">
          {DOCK.map((id) => <AppIcon key={id} {...APPS.find((a) => a.appId === id)!} onOpen={launch} showLabel={false} />)}
        </nav>
      </div>

      {drawer && (
        <div role="dialog" aria-label="All apps" className="sheet-up absolute inset-0 z-40 flex flex-col bg-background/90 px-5 pt-10 backdrop-blur-xl">
          <div {...drawerSwipe} className="touch-none pb-3"><div className="mx-auto h-1 w-10 rounded bg-muted-foreground/50" /></div>
          <label className="flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2">
            <Search size={16} className="text-muted-foreground" />
            <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search apps" className="w-full bg-transparent text-sm outline-none" />
          </label>
          <ul className="mt-6 grid grid-cols-4 gap-y-6">
            {results.map((a) => <li key={a.appId} className="flex justify-center [&_span:last-child]:text-foreground"><AppIcon {...a} onOpen={launch} /></li>)}
          </ul>
          {results.length === 0 && <p className="mt-6 text-center text-sm text-muted-foreground">No apps match.</p>}
          <button onClick={() => setDrawer(false)} className="mt-auto mb-6 text-sm text-muted-foreground">Close</button>
        </div>
      )}

      {actions && (
        <div role="dialog" aria-label="Quick settings" className="sheet-down absolute inset-x-0 top-0 z-50 rounded-b-3xl border-b border-border bg-background/95 px-5 pb-4 pt-10 text-foreground backdrop-blur-xl">
          <div className="grid grid-cols-3 gap-3">
            <button onClick={() => { haptic(); rice.set({ sound: !rice.sound }); }} className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-xs ${rice.sound ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              {rice.sound ? <Volume2 size={20} /> : <VolumeX size={20} />}Sound
            </button>
            <button onClick={() => { haptic(); rice.set({ wallpaper: rice.wallpaper === "night" ? "image" : "night" }); }} className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-xs ${rice.wallpaper === "night" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              {rice.wallpaper === "night" ? <Moon size={20} /> : <Sun size={20} />}Night
            </button>
            <button onClick={() => { haptic(); rice.set({ motion: rice.motion === "full" ? "reduced" : "full" }); }} className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-xs ${rice.motion === "full" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              <Sparkles size={20} />Motion
            </button>
          </div>
          <button onClick={() => { setActions(false); launch("settings"); }} className="mt-3 w-full rounded-2xl bg-secondary py-2 text-xs">All settings</button>
          <div {...actionSwipe} className="touch-none pt-4" onClick={() => setActions(false)}><div className="mx-auto h-1 w-10 rounded bg-muted-foreground/50" /></div>
        </div>
      )}
      {actions && <div className="absolute inset-0 z-40 bg-black/30" onClick={() => setActions(false)} />}

      {current && !tasks && (
        <section aria-label={APP_META[current.appId].title} className="app-in absolute inset-x-0 bottom-0 top-7 z-20 flex flex-col bg-background text-foreground">
          <header className="flex items-center justify-between border-b border-border px-4 py-2">
            <h1 className="text-sm font-semibold">{APP_META[current.appId].title}</h1>
            <button aria-label="Close app" onClick={() => { haptic(); close(current.id); }} className="rounded p-1"><X size={18} /></button>
          </header>
          <div className="min-h-0 flex-1 overflow-auto p-3"><AppBody appId={current.appId} slug={current.appId === initial ? slug : undefined} /></div>
          <div {...barSwipe} onDoubleClick={goHome} className="flex h-6 shrink-0 touch-none items-center justify-center">
            <div className="h-1 w-28 rounded bg-foreground/50" />
          </div>
        </section>
      )}

      {tasks && (
        <div role="dialog" aria-label="Open apps" className="absolute inset-0 z-40 flex flex-col bg-black/60 pt-16 backdrop-blur-md" onClick={() => setTasks(false)}>
          <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[15%] pb-6">
            {running.map((w) => (
              <li key={w.id} className="relative h-[55vh] w-[70vw] shrink-0 snap-center overflow-hidden rounded-3xl border border-border bg-background">
                <button className="flex h-full w-full flex-col p-4 text-left" onClick={(e) => { e.stopPropagation(); haptic(); setTasks(false); focus(w.id); open(w.appId); }}>
                  <span className="text-sm font-semibold">{APP_META[w.appId].title}</span>
                  <span className="mt-2 text-xs text-muted-foreground">Tap to open</span>
                </button>
                <button aria-label={`Close ${APP_META[w.appId].title}`} onClick={(e) => { e.stopPropagation(); haptic(); close(w.id); if (running.length <= 1) setTasks(false); }} className="absolute right-3 top-3 rounded-full bg-secondary p-1"><X size={16} /></button>
              </li>
            ))}
          </ul>
          {running.length === 0 && <p className="text-center text-sm text-white">No open apps.</p>}
          <button onClick={() => { setTasks(false); goHome(); }} className="mx-auto mt-auto mb-10 rounded-full bg-secondary px-4 py-2 text-xs text-foreground">Home</button>
        </div>
      )}

      {locked && <LockScreen onUnlock={() => { sessionStorage.setItem(UNLOCK_KEY, "1"); setLocked(false); }} />}
    </main>
  );
}
