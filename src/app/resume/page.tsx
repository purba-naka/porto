import type { Metadata } from "next";
import { Shell } from "@/os/Shell";

export const metadata: Metadata = {
  title: "Resume | TobaOS",
  description: "Resume of Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Shell initial="okular" />;
}
