"use client";

import { useEffect, useState } from "react";
import { Download, FileX } from "lucide-react";

export function Okular() {
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/resume.pdf", { method: "HEAD" })
      .then((res) => !cancelled && setAvailable(res.ok))
      .catch(() => !cancelled && setAvailable(false));
    return () => {
      cancelled = true;
    };
  }, []);

  if (available === false) {
    return (
      <div className="grid h-full place-items-center">
        <div className="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
          <FileX size={32} />
          <p>Resume not available yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <a
        href="/resume.pdf"
        download
        aria-disabled={available !== true}
        onClick={(e) => available !== true && e.preventDefault()}
        className="flex w-fit items-center gap-2 rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50"
      >
        <Download size={14} /> Download resume
      </a>
      {available === true ? (
        <iframe src="/resume.pdf" title="Resume" className="min-h-0 flex-1 rounded border border-border bg-background" />
      ) : (
        <div className="grid min-h-0 flex-1 place-items-center rounded border border-border bg-background text-sm text-muted-foreground">
          Loading...
        </div>
      )}
    </div>
  );
}
