import type { Metadata } from "next";
import { profile, projects, chapters } from "@/content/profile";
import { TechChip } from "@/components/tech-chip";

export const metadata: Metadata = {
  title: "Classic | Gilbert Gada Nathanael Purba",
  description: profile.summary,
};

export default function Classic() {
  return (
    <div className="h-full overflow-auto">
      <main className="mx-auto max-w-3xl space-y-10 px-6 py-12">
        <header>
          <h1 className="text-3xl font-semibold text-primary">{profile.name}</h1>
          <p className="mt-1 text-muted-foreground">{profile.role}</p>
          <p className="mt-4">{profile.summary}</p>
        </header>
        <section aria-labelledby="career">
          <h2 id="career" className="mb-4 text-xl font-semibold">Education and experience</h2>
          <ul className="space-y-4">
            {chapters.map((ch) => (
              <li key={ch.id}>
                <p className="font-medium">{ch.org}</p>
                <p className="text-sm text-muted-foreground">{ch.role}{ch.period ? ` (${ch.period})` : ""}</p>
                {(ch.gpa || ch.graduation) && (
                  <p className="text-sm text-muted-foreground">
                    {[ch.gpa ? `GPA ${ch.gpa.toFixed(2)}` : "", ch.graduation ? `Graduating ${ch.graduation}` : ""].filter(Boolean).join(", ")}
                  </p>
                )}
                {ch.summary && <p className="mt-1 text-sm">{ch.summary}</p>}
                {ch.activities.length > 0 && (
                  <ul className="mt-2 list-disc pl-5 text-sm">
                    {ch.activities.map((x) => <li key={x.title}>{x.title}{x.text ? `: ${x.text}` : ""}</li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="projects">
          <h2 id="projects" className="mb-4 text-xl font-semibold">Projects</h2>
          <ul className="space-y-4">
            {projects.map((p) => (
              <li key={p.slug} className="rounded-win border border-border bg-secondary p-4">
                <h3 className="font-medium">{p.title}</h3>
                <p className="mt-1 text-sm">{p.summary}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">{p.stack.map((t) => <li key={t}><TechChip name={t} className="bg-background" /></li>)}</ul>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
