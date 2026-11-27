import type { Metadata } from "next";
import { Desktop } from "@/os/desktop/Desktop";

export const metadata: Metadata = {
  title: "Contact | TobaOS",
  description: "Contact Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Desktop initial="kmail" />;
}
