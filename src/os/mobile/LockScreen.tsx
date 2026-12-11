"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { useSwipe } from "@/os/mobile/use-swipe";
import { haptic } from "@/lib/haptic";

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [now, setNow] = useState<Date | null>(null);
  const unlock = () => {
    haptic(15);
    onUnlock();
  };
  const swipe = useSwipe({ onSwipe: (d) => d === "up" && unlock() });

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <div {...swipe} className="absolute inset-0 z-(--z-boot) flex touch-none select-none flex-col items-center justify-between bg-black/35 px-6 pb-10 pt-24 text-white backdrop-blur-[2px]">
      <div className="text-center">
        <p className="text-7xl font-light tabular-nums">{now?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) ?? "--:--"}</p>
        <p className="mt-2 text-sm opacity-80">{now?.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}</p>
      </div>
      <button onClick={unlock} className="flex flex-col items-center gap-1 text-sm opacity-90">
        <ChevronUp className="animate-bounce" />
        Swipe up to unlock
      </button>
    </div>
  );
}
