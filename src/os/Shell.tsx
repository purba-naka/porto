"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Desktop } from "@/os/desktop/Desktop";
import type { AppId } from "@/stores/window-store";

const MobileShell = dynamic(() => import("@/os/mobile/MobileShell").then((m) => m.MobileShell), { ssr: false });
const Story = dynamic(() => import("@/story/Story").then((m) => m.Story), { ssr: false });

const QUERY = "(max-width: 767px) and (pointer: coarse)";
const STORY_KEY = "toba-story-seen";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const noop = () => () => {};

export function Shell(props: { initial?: AppId; slug?: string }) {
  const mobile = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  const unseen = useSyncExternalStore(noop, () => localStorage.getItem(STORY_KEY) !== "1", () => false);
  const [done, setDone] = useState(false);
  const [replay, setReplay] = useState(false);

  useEffect(() => {
    const open = () => setReplay(true);
    window.addEventListener("toba:story", open);
    return () => window.removeEventListener("toba:story", open);
  }, []);

  if (!props.initial && unseen && !done) return <Story onDone={() => setDone(true)} />;
  return (
    <>
      {mobile ? <MobileShell {...props} /> : <Desktop {...props} />}
      {replay && <Story onDone={() => setReplay(false)} />}
    </>
  );
}
