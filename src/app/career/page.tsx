import type { Metadata } from "next";
import { Shell } from "@/os/Shell";

export const metadata: Metadata = {
  title: "Career | TobaOS",
  description: "Education and experience of Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Shell initial="career" />;
}
