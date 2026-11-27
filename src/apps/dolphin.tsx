"use client";

import { useState } from "react";
import { Folder, FileText, ArrowLeft } from "lucide-react";
import { projects } from "@/content/profile";
import { TechChip } from "@/components/tech-chip";

export function Dolphin({ initialSlug }: { initialSlug?: string }) {
  const [folder, setFolder] = useState<"Featured" | "Archive" | null>(null);
  const [slug, setSlug] = useState<string | null>(initialSlug ?? null);
  const project = projects.find((p) => p.slug === slug);

  if (project) {
    return (
      <div>
        <button onClick={() => setSlug(null)} className="mb-3 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Back</button>
        <h2 className="text-lg font-semibold text-primary">{project.title}</h2>
        <p className="mt-2 text-sm">{project.summary}</p>
        {project.highlights && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {project.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        )}
        <ul className="mt-3 flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <li key={s}><TechChip name={s} className="bg-secondary" /></li>
          ))}
        </ul>
      </div>
    );
  }

  if (folder) {
    const items = projects.filter((p) => p.featured === (folder === "Featured"));
    return (
      <div>
        <button onClick={() => setFolder(null)} className="mb-3 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> {folder}</button>
        <ul className="grid grid-cols-2 gap-2">
          {items.map((p) => (
            <li key={p.slug}>
              <button onClick={() => setSlug(p.slug)} className="flex w-full items-center gap-2 rounded p-2 text-left text-sm hover:bg-accent">
                <FileText size={16} className="text-blue" /> {p.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul className="flex gap-4">
      {(["Featured", "Archive"] as const).map((f) => (
        <li key={f}>
          <button onClick={() => setFolder(f)} className="flex flex-col items-center gap-1 rounded p-3 text-sm hover:bg-accent">
            <Folder size={40} className="text-ring" /> {f}
          </button>
        </li>
      ))}
    </ul>
  );
}