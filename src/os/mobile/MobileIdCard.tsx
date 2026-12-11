import Image from "next/image";
import { profile } from "@/content/profile";

const BARCODE =
  "repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 3px, currentColor 3px 5px, transparent 5px 6px, currentColor 6px 7px, transparent 7px 10px)";

export function MobileIdCard({ onOpen }: { onOpen: () => void }) {
  const id = profile.idCard;
  return (
    <button
      onClick={onOpen}
      aria-label={`Identity card: ${profile.name}, ${profile.role}. Open About Me`}
      className="block w-full overflow-hidden rounded-3xl border border-border bg-background/85 text-left text-foreground shadow-lg active:scale-[0.98] transition-transform"
    >
      <div className="flex items-center justify-between bg-primary px-4 py-1.5 text-primary-foreground">
        <span className="text-xs font-bold tracking-widest">{id.org}</span>
        <span className="text-[9px] font-semibold uppercase tracking-widest">Staff ID</span>
      </div>
      <div className="flex gap-3 p-3">
        <div className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded border-2 border-border bg-secondary">
          <Image
            src="/gilbert.png"
            alt=""
            fill
            sizes="80px"
            priority
            className="object-cover object-top [image-rendering:pixelated]"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">{profile.name}</p>
          <p className="text-xs text-primary">{profile.role}</p>
          <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
            <div>
              <dt className="text-[9px] uppercase tracking-widest text-muted-foreground">ID No.</dt>
              <dd className="font-medium">{id.number}</dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-widest text-muted-foreground">Access</dt>
              <dd className="font-medium">{id.access}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[9px] uppercase tracking-widest text-muted-foreground">Department</dt>
              <dd className="truncate font-medium">{id.department}</dd>
            </div>
          </dl>
          <div aria-hidden className="mt-2 h-5 text-foreground" style={{ backgroundImage: BARCODE }} />
        </div>
      </div>
    </button>
  );
}
