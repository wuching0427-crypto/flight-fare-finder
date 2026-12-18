import { Plane } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  dayOffset,
  formatClock,
  formatDuration,
  formatPrice,
  stopsLabel,
  type City,
  type Flight,
} from "@/lib/flights";

type Props = { flight: Flight; from: City; to: City; pax: number; cheapest: boolean };

export function FlightCard({ flight, from, to, pax, cheapest }: Props) {
  const offset = dayOffset(flight.arriveMinutes);

  return (
    <article
      data-testid="flight-card"
      className="rounded-2xl border border-border/70 bg-card p-4 shadow-card transition-shadow hover:shadow-float sm:p-5"
    >
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-sm font-bold text-secondary-foreground">
              {flight.airlineCode}
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold">{flight.airline}</h3>
              <p className="text-xs text-muted-foreground">{flight.flightNo}</p>
            </div>
            {cheapest ? (
              <span className="ml-auto shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-xs font-bold text-success">
                最低價
              </span>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
            <div>
              <p className="text-2xl font-black tabular-nums tracking-tight">
                {formatClock(flight.departMinutes)}
              </p>
              <p className="text-xs text-muted-foreground">
                {from.name} {from.code}
              </p>
            </div>

            <div className="min-w-0 text-center">
              <p className="text-xs font-medium text-muted-foreground">
                {formatDuration(flight.durationMinutes)}
              </p>
              <div className="my-1 flex items-center gap-1 text-primary">
                <span className="h-px flex-1 bg-border" />
                <Plane className="size-4 shrink-0 rotate-45" />
                <span className="h-px flex-1 bg-border" />
              </div>
              <p
                className={cn(
                  "truncate text-xs font-bold",
                  flight.stops === 0 ? "text-success" : "text-muted-foreground",
                )}
              >
                {stopsLabel(flight.stops)}
                {flight.stopCities.length > 0 ? `・經${flight.stopCities.join("、")}` : ""}
              </p>
            </div>

            <div className="text-right">
              <p className="text-2xl font-black tabular-nums tracking-tight">
                {formatClock(flight.arriveMinutes)}
                {offset > 0 ? (
                  <sup className="ml-0.5 text-xs font-bold text-primary">+{offset}</sup>
                ) : null}
              </p>
              <p className="text-xs text-muted-foreground">
                {to.name} {to.code}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-dashed border-border pt-3 sm:block sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0 sm:text-right">
          <p className="text-xs text-muted-foreground sm:mb-1">每人票價</p>
          <div className="text-right">
            <p className="text-2xl font-black tabular-nums text-primary">
              {formatPrice(flight.price)}
            </p>
            {pax > 1 ? (
              <p className="text-xs text-muted-foreground">
                {pax} 人合計 {formatPrice(flight.price * pax)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
