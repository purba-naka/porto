"use client";

import { useEffect, useRef, useState } from "react";
import { projects, profile } from "@/content/profile";
import { APP_META, useWindowStore, type AppId } from "@/stores/window-store";
import { useRiceStore } from "@/stores/rice-store";
import { THEMES } from "@/themes";

type Line = { text: string; cmd?: boolean };

const ALIASES: Record<string, AppId> = {
  dolphin: "dolphin", projects: "dolphin", info: "info", about: "info",
  okular: "okular", resume: "okular", kmail: "kmail", contact: "kmail",
  career: "career", experience: "career", education: "career",
  settings: "settings", monitor: "monitor", kblocks: "kblocks", kapman: "kapman", konsole: "konsole",
};

const GUIDE: { label: string; cmd: string }[] = [
  { label: "Tentang saya", cmd: "open info" },
  { label: "Proyek", cmd: "open projects" },
  { label: "Karier", cmd: "open career" },
  { label: "Resume", cmd: "open resume" },
  { label: "Kontak", cmd: "open contact" },
  { label: "Ganti tema", cmd: "theme" },
  { label: "Main game", cmd: "play kblocks" },
  { label: "Bantuan", cmd: "help" },
];

export function Konsole() {
  const [lines, setLines] = useState<Line[]>([
    { text: "Selamat datang di TobaOS terminal." },
    { text: "Klik salah satu tombol panduan di bawah, atau ketik perintah sendiri ('help' untuk daftar)." },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const open = useWindowStore((s) => s.open);
  const setRice = useRiceStore((s) => s.set);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  const run = (raw: string): string[] => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ");
    switch (cmd) {
      case "":
        return [];
      case "help":
        return ["help, whoami, neofetch, ls projects, open <app>, cat resume.txt,", "theme <name>, play kblocks, clear, sudo rm -rf /"];
      case "whoami":
        return [`${profile.name} (${profile.role})`];
      case "neofetch":
        return [
          `${profile.handle}`,
          "OS: TobaOS (KDE Plasma, Gruvbox)",
          `Role: ${profile.role}`,
          `Skills: ${profile.skills.join(", ")}`,
        ];
      case "ls":
        return arg === "projects" ? projects.map((p) => p.slug) : ["usage: ls projects"];
      case "cat":
        return arg === "resume.txt" ? [profile.name, profile.role, profile.summary, `Skills: ${profile.skills.join(", ")}`] : [`cat: ${arg || "?"}: No such file`];
      case "open": {
        const id = ALIASES[arg.toLowerCase()];
        if (!id) return [`open: unknown app '${arg}'. Try: ${Object.keys(ALIASES).join(", ")}`];
        open(id);
        return [`Opening ${APP_META[id].title}...`];
      }
      case "theme": {
        const t = THEMES.find((x) => x.id === arg.toLowerCase().replace(/\s+/g, "-"));
        if (!t) return [`themes: ${THEMES.map((x) => x.id).join(", ")}`];
        setRice({ theme: t.id });
        return [`Theme set to ${t.name}.`];
      }
      case "play":
        if (arg === "kblocks" || arg === "kapman") { open(arg); return [`Starting ${arg}...`]; }
        return ["usage: play kblocks|kapman"];
      case "sudo":
        return arg.startsWith("rm -rf /")
          ? ["guest is not in the sudoers file. This incident will be reported.", "(To Gilbert's dotfiles. Nice try.)"]
          : ["sudo: guest is not in the sudoers file."];
      default:
        return [`${cmd}: command not found`];
    }
  };

  const submit = (cmd?: string) => {
    const raw = cmd ?? input;
    setInput("");
    setHIdx(-1);
    if (raw.trim()) setHistory((h) => [raw, ...h]);
    if (raw.trim() === "clear") { setLines([]); return; }
    setLines((l) => [...l, { text: `guest@toba:~$ ${raw}`, cmd: true }, ...run(raw).map((t) => ({ text: t }))]);
  };

  return (
    <div className="font-mono text-sm" onClick={(e) => (e.currentTarget.querySelector("input") as HTMLInputElement)?.focus()}>
      {lines.map((l, i) => (
        <pre key={i} className={`whitespace-pre-wrap ${l.cmd ? "text-green" : ""}`}>{l.text}</pre>
      ))}
      <label className="flex gap-2">
        <span className="text-green">guest@toba:~$</span>
        <input
          autoFocus aria-label="Terminal input" value={input} spellCheck={false} autoComplete="off"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            else if (e.key === "ArrowUp" && history.length) {
              e.preventDefault();
              const n = Math.min(hIdx + 1, history.length - 1);
              setHIdx(n);
              setInput(history[n]);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              const n = hIdx - 1;
              setHIdx(n);
              setInput(n >= 0 ? history[n] : "");
            }
          }}
          className="min-w-0 flex-1 bg-transparent outline-none"
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        {GUIDE.map((g) => (
          <button
            key={g.cmd}
            type="button"
            title={g.cmd}
            onClick={(e) => { e.stopPropagation(); submit(g.cmd); }}
            className="rounded border border-green px-2 py-0.5 text-green hover:bg-green hover:text-black"
          >
            {g.label}
          </button>
        ))}
      </div>
      <div ref={endRef} />
    </div>
  );
}
