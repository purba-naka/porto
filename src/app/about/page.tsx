import type { Metadata } from "next";
import { Shell } from "@/os/Shell";

export const metadata: Metadata = {
  title: "About | TobaOS",
  description: "Info Center: about Gilbert Gada Nathanael Purba, AI Engineer.",
};

export default function Page() {
  return <Shell initial="info" />;
}
