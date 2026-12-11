import type { Metadata } from "next";
import { Shell } from "@/os/Shell";

export const metadata: Metadata = {
  title: "Contact | TobaOS",
  description: "Contact Gilbert Gada Nathanael Purba.",
};

export default function Page() {
  return <Shell initial="kmail" />;
}
