import type { Metadata } from "next";
import { Desktop } from "@/os/desktop/Desktop";

export const metadata: Metadata = {
  title: "About | TobaOS",
  description: "Info Center: about Gilbert Gada Nathanael Purba, AI Engineer.",
};

export default function Page() {
  return <Desktop initial="info" />;
}
