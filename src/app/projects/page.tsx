import type { Metadata } from "next";
import { Shell } from "@/os/Shell";

export const metadata: Metadata = {
  title: "Projects | TobaOS",
  description: "Projects by Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Shell initial="dolphin" />;
}
