import { Plane } from "lucide-react";

/** Airport codes joined by a dashed arc with a plane on it — the "boarding pass" header. */
export function FlightPath({
  from,
  fromLabel,
  to,
  toLabel,
  duration,
  size = "md",
}: {
  from: string;
  fromLabel: string;
  to: string;
  toLabel: string;
  duration?: string | undefined;
  size?: "md" | "sm";
}) {
  const code = size === "md" ? "text-3xl" : "text-xl";
  return (
    <div className="flex items-center gap-3">
      <div className="text-left">
        <p className={`${code} font-extrabold tracking-tight`}>{from}</p>
        <p className="text-xs text-muted-foreground">{fromLabel}</p>
      </div>
      <div className="relative flex min-w-16 flex-1 flex-col items-center">
        <div className="relative h-6 w-full">
          <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-primary/40" />
          <span className="absolute left-0 top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary/60" />
          <span className="absolute right-0 top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary/60" />
          <span className="absolute left-1/2 top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-float">
            <Plane className="size-3.5" />
          </span>
        </div>
        {duration && <p className="mt-1 text-[11px] text-muted-foreground">{duration}</p>}
      </div>
      <div className="text-right">
        <p className={`${code} font-extrabold tracking-tight`}>{to}</p>
        <p className="text-xs text-muted-foreground">{toLabel}</p>
      </div>
    </div>
  );
}
