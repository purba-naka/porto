import type { Metadata } from "next";
import { Desktop } from "@/os/desktop/Desktop";

export const metadata: Metadata = {
  title: "Resume | TobaOS",
  description: "Resume of Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Desktop initial="okular" />;
}
