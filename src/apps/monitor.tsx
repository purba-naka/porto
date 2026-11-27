"use client";

import { useWindowStore, APP_META } from "@/stores/window-store";
import { profile } from "@/content/profile";

const LEVELS: Record<string, number> = {
  Python: 95, "Google ADK": 90, MCP: 85, Databricks: 80, MLflow: 80, DuckDB: 75, TypeScript: 70,
};

export function Monitor() {
  const windows = useWindowStore((s) => s.windows);
  return (
    <div className="space-y-5 text-sm">
      <section>
        <h2 className="mb-2 font-semibold text-primary">Skills (processes)</h2>
        <ul className="space-y-1.5">
          {profile.skills.map((s) => (
            <li key={s} className="grid grid-cols-[110px_1fr_40px] items-center gap-2">
              <span>{s}</span>
              <progress value={LEVELS[s] ?? 60} max={100} className="h-2 w-full accent-primary" aria-label={`${s} proficiency`} />
              <span className="text-right tabular-nums text-muted-foreground">{LEVELS[s] ?? 60}%</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-2 font-semibold text-primary">Running windows</h2>
        <ul className="font-mono text-xs text-muted-foreground">
          {windows.map((w) => (
            <li key={w.id}>{w.id.padEnd(16)} {APP_META[w.appId].title}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
