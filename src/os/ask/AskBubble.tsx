"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { HELP_TEXT, SUGGESTIONS, askGilbert } from "@/lib/ask";
import { useRiceStore } from "@/stores/rice-store";

type Msg = { id: number; role: "user" | "assistant"; text: string; topic?: string; stream?: boolean };

const GLYPHS = ["·", "✢", "✳", "✶", "✻", "✽"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Typewriter({ text, animate, onTick }: { text: string; animate: boolean; onTick: () => void }) {
  const [n, setN] = useState(animate ? 0 : text.length);

  useEffect(() => {
    if (!animate) return;
    let i = 0;
    const t = setInterval(() => {
      i = Math.min(text.length, i + 3);
      setN(i);
      if (i >= text.length) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [animate, text]);

  useEffect(() => {
    onTick();
  }, [n, onTick]);

  return n >= text.length ? <Linkify text={text} /> : <>{text.slice(0, n)}</>;
}

const LINK_RE = /(https?:\/\/[^\s<>"']+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

function Linkify({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    const start = m.index ?? 0;
    const raw = m[0];
    const trimmed = raw.replace(/[.,;:!?)\]]+$/, "");
    const isMail = !/^https?:/i.test(trimmed);
    if (start > last) out.push(text.slice(last, start));
    out.push(
      <a
        key={start}
        href={isMail ? `mailto:${trimmed}` : trimmed}
        target={isMail ? undefined : "_blank"}
        rel="noopener noreferrer"
        className="break-all text-aqua underline underline-offset-2 hover:text-primary"
      >
        {trimmed}
      </a>,
    );
    last = start + trimmed.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

export function AskBubble({ open, onClose }: { open: boolean; onClose: () => void }) {
  const motionFull = useRiceStore((s) => s.motion) === "full";
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [glyph, setGlyph] = useState(0);
  const [hist, setHist] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const reqRef = useRef(0);

  const scrollDown = useCallback(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    scrollDown();
  }, [msgs, pending, open, scrollDown]);

  useEffect(() => {
    if (!pending || !motionFull) return;
    const t = setInterval(() => setGlyph((g) => (g + 1) % GLYPHS.length), 120);
    return () => clearInterval(t);
  }, [pending, motionFull]);

  const send = async (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    setInput("");
    setHIdx(-1);
    if (q === "/clear") {
      reqRef.current++;
      setMsgs([]);
      setPending(false);
      return;
    }
    if (pending) return;
    setHist((h) => [q, ...h]);
    const req = ++reqRef.current;
    setMsgs((m) => [...m, { id: ++idRef.current, role: "user", text: q }]);
    setPending(true);
    const [ans] = await Promise.all([askGilbert(q), sleep(motionFull ? 550 : 0)]);
    if (req !== reqRef.current) return;
    setMsgs((m) => [...m, { id: ++idRef.current, role: "assistant", text: ans.text, topic: ans.topic, stream: motionFull }]);
    setPending(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Ask Gilbert"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
      className="relative flex flex-col rounded-win border border-primary bg-background/95 font-mono text-[12.5px] leading-relaxed text-foreground shadow-popover backdrop-blur-md"
    >
      <span
        aria-hidden
        className="absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-primary bg-background"
        style={{ left: "calc(var(--tail, 50%) - 6px)" }}
      />
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-[11px] text-muted-foreground">
        <span>
          <span className="text-primary">●</span> ask-gilbert
        </span>
        <button aria-label="Close Ask Gilbert" onClick={onClose} className="rounded p-0.5 hover:bg-accent hover:text-foreground">
          <X size={12} />
        </button>
      </div>

      <div ref={listRef} role="log" aria-live="polite" className="h-[min(360px,calc(100vh-340px))] min-h-40 space-y-2 overflow-y-auto px-3 py-2">
        <div className="rounded-md border border-primary px-3 py-2">
          <p>
            <span className="text-primary">✻</span> <b>Welcome to Ask Gilbert!</b>
          </p>
          <p className="text-muted-foreground">/help for commands</p>
          <p className="text-muted-foreground">cwd: ~/toba</p>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Answers come from Gilbert&apos;s profile data. The AI agent is not connected yet.
        </p>

        {msgs.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="rounded border border-border px-2 py-0.5 hover:bg-accent">
                {s}
              </button>
            ))}
          </div>
        )}

        {msgs.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="rounded bg-accent/40 px-2 py-1">
              <span className="text-muted-foreground">&gt; </span>
              {m.text}
            </div>
          ) : (
            <div key={m.id} className="space-y-0.5">
              <p>
                <span className="text-primary">●</span> Search(<span className="text-aqua">profile</span>)
              </p>
              <p className="pl-4 text-muted-foreground">└ topic: {m.topic}</p>
              <p className="whitespace-pre-wrap">
                <span className="text-primary">●</span>{" "}
                <Typewriter text={m.text === "" ? HELP_TEXT : m.text} animate={!!m.stream} onTick={scrollDown} />
              </p>
            </div>
          ),
        )}

        {pending && (
          <p className="text-primary">
            {motionFull ? GLYPHS[glyph] : "✻"} Thinking… <span className="text-muted-foreground">(esc to close)</span>
          </p>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mx-3 mb-1 flex items-center gap-2 rounded-md border border-border px-2 py-1.5 focus-within:border-primary"
      >
        <span className="text-primary">&gt;</span>
        <input
          ref={inputRef}
          aria-label="Ask Gilbert"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" && hist.length) {
              e.preventDefault();
              const n = Math.min(hIdx + 1, hist.length - 1);
              setHIdx(n);
              setInput(hist[n]);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              const n = hIdx - 1;
              setHIdx(n);
              setInput(n >= 0 ? hist[n] : "");
            }
          }}
          autoComplete="off"
          spellCheck={false}
          placeholder="Ask about projects, career, skills..."
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/70"
        />
      </form>
      <p className="px-3 pb-2 text-[11px] text-muted-foreground">esc to close · /help for commands</p>
    </div>
  );
}
