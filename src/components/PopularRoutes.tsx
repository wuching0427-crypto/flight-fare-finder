import { Flame } from "lucide-react";

import { getCity } from "@/lib/flights";
import type { PopularRoute } from "@/lib/search-history";

type Props = {
  routes: PopularRoute[] | null;
  onPick: (route: PopularRoute) => void;
};

export function PopularRoutes({ routes, onPick }: Props) {
  if (routes && routes.length === 0) return null;

  return (
    <section aria-label="熱門航線" className="pt-8">
      <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
        <Flame className="size-4 text-primary" />
        熱門航線
        <span className="font-normal">（依大家的搜尋紀錄，資料來自 Supabase）</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {routes === null
          ? Array.from({ length: 4 }, (_, i) => (
              <span key={i} className="h-9 w-32 animate-pulse rounded-full bg-muted" />
            ))
          : routes.map((r) => (
              <button
                key={`${r.from}-${r.to}`}
                type="button"
                onClick={() => onPick(r)}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-bold transition-colors hover:border-primary hover:text-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
              >
                {getCity(r.from)?.name} → {getCity(r.to)?.name}
                <span className="ml-2 font-normal text-muted-foreground">{r.count} 次</span>
              </button>
            ))}
      </div>
    </section>
  );
}
