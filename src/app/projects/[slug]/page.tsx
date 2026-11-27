import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Desktop } from "@/os/desktop/Desktop";
import { projects } from "@/content/profile";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return { title: `${p.title} | TobaOS`, description: p.summary };
}

export default async function Page({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  if (!projects.some((p) => p.slug === slug)) notFound();
  return <Desktop initial="dolphin" slug={slug} />;
}
