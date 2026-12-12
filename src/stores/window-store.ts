import { create } from "zustand";
import { playSound } from "@/lib/sound";

export type AppId = "dolphin" | "info" | "okular" | "kmail" | "settings" | "konsole" | "monitor" | "kblocks" | "kapman" | "career" | "welcome";
export type WinStatus = "normal" | "minimized" | "maximized";
export type Mode = "floating" | "tiling";

export type Win = {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  status: WinStatus;
  workspace: number;
};

export const WORKSPACES = ["Work", "About", "Playground"] as const;

export const APP_META: Record<AppId, { title: string; w: number; h: number; ws: number | null }> = {
  dolphin: { title: "Dolphin", w: 760, h: 480, ws: 1 },
  okular: { title: "Okular", w: 640, h: 480, ws: 1 },
  info: { title: "Info Center", w: 720, h: 660, ws: 2 },
  career: { title: "Career", w: 1000, h: 680, ws: 2 },
  kmail: { title: "KMail", w: 520, h: 440, ws: 2 },
  settings: { title: "System Settings", w: 640, h: 520, ws: null },
  konsole: { title: "Konsole", w: 640, h: 400, ws: 3 },
  monitor: { title: "System Monitor", w: 520, h: 420, ws: 3 },
  kblocks: { title: "KBlocks", w: 400, h: 650, ws: 3 },
  kapman: { title: "Kapman", w: 480, h: 500, ws: 3 },
  welcome: { title: "Welcome", w: 640, h: 460, ws: null },
};

export const ROUTE_FOR: Partial<Record<AppId, string>> = {
  info: "/about",
  career: "/career",
  okular: "/resume",
  kmail: "/contact",
};

const startX = () => (typeof window !== "undefined" && window.innerWidth >= 1200 ? 360 : 96);
const fitW = (w: number, x: number) =>
  typeof window === "undefined" ? w : Math.max(320, Math.min(w, window.innerWidth - x - 130));
const fitH = (h: number) =>
  typeof window === "undefined" ? h : Math.max(240, Math.min(h, window.innerHeight - 110));

type State = {
  windows: Win[];
  focusedId: string | null;
  topZ: number;
  mode: Mode;
  workspace: number;
  open: (appId: AppId) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, x: number, y: number, w: number, h: number) => void;
  toggleMode: () => void;
  setWorkspace: (n: number) => void;
};

export const useWindowStore = create<State>((set, get) => ({
  windows: [],
  focusedId: null,
  topZ: 1,
  mode: "floating",
  workspace: 1,
  open: (appId) => {
    const existing = get().windows.find((w) => w.appId === appId);
    const z = get().topZ + 1;
    if (existing) {
      set((s) => ({
        topZ: z,
        focusedId: existing.id,
        workspace: existing.workspace,
        windows: s.windows.map((w) =>
          w.id === existing.id
            ? { ...w, z, status: w.status === "minimized" ? "normal" : w.status }
            : w,
        ),
      }));
      const existingRoute = ROUTE_FOR[appId];
      if (existingRoute && typeof window !== "undefined" && window.location.pathname !== existingRoute) {
        window.history.pushState({}, "", existingRoute);
      }
      return;
    }
    playSound("open");
    const meta = APP_META[appId];
    const ws = meta.ws ?? get().workspace;
    const n = get().windows.filter((w) => w.workspace === ws).length;
    const id = `${appId}-${z}`;
    set((s) => ({
      topZ: z,
      focusedId: id,
      workspace: ws,
      windows: [
        ...s.windows,
        { id, appId, title: meta.title, x: startX() + n * 32, y: 24 + n * 32, w: fitW(meta.w, startX() + n * 32), h: fitH(meta.h), z, status: "normal", workspace: ws },
      ],
    }));
    const route = ROUTE_FOR[appId];
    if (route && typeof window !== "undefined" && window.location.pathname !== route) {
      window.history.pushState({}, "", route);
    }
  },
  close: (id) => {
    const win = get().windows.find((w) => w.id === id);
    set((s) => ({
      windows: s.windows.filter((w) => w.id !== id),
      focusedId: s.focusedId === id ? null : s.focusedId,
    }));
    if (win) {
      const route = ROUTE_FOR[win.appId];
      if (route && typeof window !== "undefined" && window.location.pathname === route) {
        window.history.pushState({}, "", "/");
      }
    }
  },
  focus: (id) =>
    set((s) => {
      const z = s.topZ + 1;
      return { topZ: z, focusedId: id, windows: s.windows.map((w) => (w.id === id ? { ...w, z } : w)) };
    }),
  minimize: (id) =>
    set((s) => ({
      focusedId: s.focusedId === id ? null : s.focusedId,
      windows: s.windows.map((w) => (w.id === id ? { ...w, status: "minimized" } : w)),
    })),
  toggleMaximize: (id) =>
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, status: w.status === "maximized" ? "normal" : "maximized" } : w,
      ),
    })),
  move: (id, x, y) =>
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, x, y } : w)) })),
  resize: (id, x, y, w, h) =>
    set((s) => ({
      windows: s.windows.map((win) =>
        win.id === id
          ? { ...win, x, y, w: Math.max(260, w), h: Math.max(160, h) }
          : win,
      ),
    })),
  toggleMode: () => set((s) => ({ mode: s.mode === "floating" ? "tiling" : "floating" })),
  setWorkspace: (n) => set({ workspace: n, focusedId: null }),
}));
