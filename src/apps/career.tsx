"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useInView, useScroll } from "motion/react";
import { chapters, type Chapter } from "@/content/profile";

const Scene = dynamic(() => import("@/apps/career-scene"), { ssr: false });

type Zoom = { src: string; alt: string } | null;

function ChapterSection({
  chapter,
  index,
  scrollRef,
  active,
  lite,
  onZoom,
}: {
  chapter: Chapter;
  index: number;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  active: boolean;
  lite?: boolean;
  onZoom: (z: Zoom) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef, target: ref, offset: ["start start", "end end"] });
  const inView = useInView(ref, { root: scrollRef, amount: 0.05 });

  return (
    <section
      ref={ref}
      aria-labelledby={`ch-${chapter.id}`}
      className="relative mb-10 flex flex-col gap-4 border-b border-border pb-6 last:mb-0 last:border-0 md:flex-row md:gap-6"
    >
      {!lite && <div className="sticky top-0 z-10 h-[calc(var(--vh)*0.42)] md:h-[calc(var(--vh)-8px)] md:w-1/2 md:self-start">
        <div className="relative h-full overflow-hidden rounded-win border border-border bg-background">
          {active && inView ? (
            <Scene kind={chapter.kind} progress={scrollYProgress} />
          ) : (
            <div className="grid h-full place-items-center text-xs text-muted-foreground">3D paused</div>
          )}
          <p className="pointer-events-none absolute bottom-2 left-3 rounded bg-background/70 px-2 py-0.5 text-[10px] text-muted-foreground">
            Stylized model. Scroll to rotate.
          </p>
        </div>
      </div>}
      <div className={lite ? "space-y-6 py-2" : "min-h-[calc(var(--vh)*1.8)] space-y-6 py-2 md:w-1/2"}>
        <header>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Chapter {index + 1}</p>
          <h2 id={`ch-${chapter.id}`} className="text-xl font-semibold text-primary">{chapter.org}</h2>
          <p className="text-sm">{chapter.role}{chapter.period ? ` | ${chapter.period}` : ""}</p>
          {chapter.summary && <p className="mt-2 text-sm text-muted-foreground">{chapter.summary}</p>}
        </header>
        {chapter.activities.length === 0 ? (
          <p className="rounded border border-dashed border-border p-3 text-xs text-muted-foreground">
            Detailed activities for this chapter are coming soon.
          </p>
        ) : (
          <ol className="space-y-6">
            {chapter.activities.map((a) => (
              <li key={a.title} className="rounded-win border border-border bg-secondary/80 p-3">
                <h3 className="font-medium">{a.title}</h3>
                {a.date && <p className="text-xs text-muted-foreground">{a.date}</p>}
                {a.text && <p className="mt-1 text-sm">{a.text}</p>}
                {a.photos.length > 0 && (
                  <ul className="mt-3 grid grid-cols-2 gap-2">
                    {a.photos.map((ph) => (
                      <li key={ph.src}>
                        <button onClick={() => onZoom(ph)} className="relative block aspect-[4/3] w-full overflow-hidden rounded border border-border">
                          <Image src={ph.src} alt={ph.alt} fill sizes="200px" className="object-cover" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

export function Career({ active = true, lite = false }: { active?: boolean; lite?: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [vh, setVh] = useState(360);
  const [zoom, setZoom] = useState<Zoom>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVh(Math.max(240, el.clientHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="relative h-full" style={{ ["--vh" as string]: `${vh}px` }}>
      <div ref={scrollRef} className="h-full overflow-auto">
        <p className="pb-3 text-sm text-muted-foreground">{lite ? "My education and work, in order." : "Scroll down to walk through my education and work. The buildings rotate as you go."}</p>
        {chapters.map((c, i) => (
          <ChapterSection key={c.id} chapter={c} index={i} scrollRef={scrollRef} active={active} lite={lite} onZoom={setZoom} />
        ))}
      </div>
      {zoom && (
        <div role="dialog" aria-label={zoom.alt} className="absolute inset-0 z-20 grid place-items-center bg-black/70 p-4" onClick={() => setZoom(null)}>
          <div className="relative h-full w-full max-w-2xl">
            <Image src={zoom.src} alt={zoom.alt} fill sizes="640px" className="object-contain" />
          </div>
          <button autoFocus aria-label="Close photo" onClick={() => setZoom(null)} className="absolute right-3 top-3 rounded bg-secondary px-2 py-1 text-sm">Close</button>
        </div>
      )}
    </div>
  );
}
