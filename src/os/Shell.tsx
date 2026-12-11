"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Desktop } from "@/os/desktop/Desktop";
import type { AppId } from "@/stores/window-store";

const MobileShell = dynamic(() => import("@/os/mobile/MobileShell").then((m) => m.MobileShell), { ssr: false });

const QUERY = "(max-width: 767px) and (pointer: coarse)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function Shell(props: { initial?: AppId; slug?: string }) {
  const mobile = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  return mobile ? <MobileShell {...props} /> : <Desktop {...props} />;
}
