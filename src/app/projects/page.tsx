import type { Metadata } from "next";
import { Desktop } from "@/os/desktop/Desktop";

export const metadata: Metadata = {
  title: "Projects | TobaOS",
  description: "Projects by Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Desktop initial="dolphin" />;
}
