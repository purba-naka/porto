import type { Metadata } from "next";
import { Desktop } from "@/os/desktop/Desktop";

export const metadata: Metadata = {
  title: "Career | TobaOS",
  description: "Education and experience of Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Desktop initial="career" />;
}
