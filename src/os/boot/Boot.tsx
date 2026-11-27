"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSessionStore } from "@/stores/session-store";
import { playSound } from "@/lib/sound";

const KEY = "toba-booted";
const GRUB = ["TobaOS", "TobaOS (classic mode)", "Memory test"];
const PASS = "x7!Qm2#pL9";

function Grub({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [sel, setSel] = useState(0);
  const [left, setLeft] = useState(3);
  const [memtest, setMemtest] = useState(false);

  const choose = (i: number) => {
    if (i === 0) onDone();
    else if (i === 1) { localStorage.setItem(KEY, "1"); router.push("/classic"); }
    else setMemtest(true);
  };

  useEffect(() => {
    if (memtest || left >= 99) return;
    const t = setTimeout(() => {
      if (left <= 1) choose(sel);
      else setLeft(left - 1);
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, memtest]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") { setSel((s) => (s + 1) % 3); setLeft(99); }
      else if (e.key === "ArrowUp") { setSel((s) => (s + 2) % 3); setLeft(99); }
      else if (e.key === "Enter") choose(sel);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  if (memtest)
    return (
      <div className="font-mono text-sm">
        <p>Memtest86+ ... 0 errors. All 16 GiB of imagination OK.</p>
        <button autoFocus onClick={() => setMemtest(false)} className="mt-4 rounded border border-border px-3 py-1 hover:bg-accent">Back to menu</button>
      </div>
    );

  return (
    <div className="w-[480px] font-mono text-sm">
      <p className="mb-3 text-center">GNU GRUB version 2.12 (TobaOS)</p>
      <ul role="listbox" className="border border-border p-1">
        {GRUB.map((g, i) => (
          <li key={g} role="option" aria-selected={sel === i}>
            <button onClick={() => choose(i)} className={`w-full px-2 py-1 text-left ${sel === i ? "bg-foreground text-background" : ""}`}>{g}</button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-muted-foreground">
        {left < 99 ? `Booting the highlighted entry in ${left}s.` : "Use the arrow keys and Enter to choose."}
      </p>
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [typed, setTyped] = useState("");
  useEffect(() => {
    if (typed.length >= PASS.length) return;
    const t = setTimeout(() => setTyped(PASS.slice(0, typed.length + 1)), 90);
    return () => clearTimeout(t);
  }, [typed]);

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); playSound("login"); onDone(); }}
      className="glass flex w-80 flex-col items-center gap-3 rounded-win border border-border p-6"
    >
      <div aria-hidden className="grid h-20 w-20 place-items-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">G</div>
      <p className="font-semibold">Gilbert</p>
      <input
        type="password" aria-label="Password" value={typed.padEnd(0)} onChange={(e) => setTyped(e.target.value)}
        className="w-full rounded border border-border bg-secondary px-3 py-1.5 text-sm"
      />
      <button type="submit" autoFocus className="w-full rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground">Login</button>
      <div className="flex w-full gap-2">
        <button type="button" onClick={onDone} className="flex-1 rounded border border-border px-3 py-1 text-sm hover:bg-accent">Login as guest</button>
        <button type="button" onClick={onDone} className="flex-1 rounded border border-border px-3 py-1 text-sm hover:bg-accent">Skip</button>
      </div>
    </form>
  );
}

export function Boot() {
  const { phase, setPhase } = useSessionStore();
  const pathname = usePathname();
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (useSessionStore.getState().phase !== "pending") return;
    const seen = localStorage.getItem(KEY);
    setPhase(pathname === "/" && !seen ? "grub" : "done");
  }, [pathname, setPhase]);

  useEffect(() => {
    if (phase !== "splash") return;
    const t = setTimeout(() => setPhase("login"), 1400);
    return () => clearTimeout(t);
  }, [phase, setPhase]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const finish = () => {
    localStorage.setItem(KEY, "1");
    setPhase("done");
    setToast(true);
  };

  return (
    <>
      {phase !== "pending" && phase !== "done" && (
        <div className="absolute inset-0 z-(--z-boot) grid place-items-center bg-[#1d2021] text-[#ebdbb2]">
          {phase === "grub" && <Grub onDone={() => setPhase("splash")} />}
          {phase === "splash" && (
            <div className="text-center">
              <p className="text-3xl font-semibold tracking-widest text-[#fe8019]">TobaOS</p>
              <div className="mt-4 h-1 w-48 overflow-hidden rounded bg-[#3c3836]"><div className="splash-bar h-full bg-[#fe8019]" /></div>
            </div>
          )}
          {phase === "login" && <Login onDone={finish} />}
          {phase === "shutdown" && (
            <div className="text-center">
              <p className="mb-4 font-mono text-sm text-[#a89984]">System halted.</p>
              <button autoFocus onClick={() => setPhase("grub")} className="rounded border border-[#504945] px-4 py-2 hover:bg-[#3c3836]">Boot again</button>
            </div>
          )}
        </div>
      )}
      {toast && (
        <div role="status" className="glass absolute right-4 top-4 z-(--z-toast) rounded-win border border-border px-4 py-2 text-sm">
          Welcome, guest. Press Ctrl+K to search for anything.
        </div>
      )}
    </>
  );
}
