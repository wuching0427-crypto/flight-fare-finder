import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { addDays, format, startOfToday } from "date-fns";
import { zhTW } from "date-fns/locale";
import { Plane, PlaneTakeoff } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  SORT_OPTIONS,
  getCity,
  isSortKey,
  searchFlights,
  sortFlights,
  type SortKey,
} from "@/lib/flights";
import { FlightCard } from "@/components/FlightCard";
import { SearchForm, parseDateParam, type SearchValues } from "@/components/SearchForm";
import { PopularRoutes } from "@/components/PopularRoutes";
import { fetchPopularRoutes, logSearch, type PopularRoute } from "@/lib/search-history";

type FlightSearch = { from?: string; to?: string; date?: string; pax?: number; sort?: SortKey };

const TITLE = "Flight Fare Finder｜機票價格查詢";
const DESCRIPTION =
  "輸入出發地、目的地與日期，立即比較台北、東京、大阪、首爾、香港、曼谷、新加坡等航線的機票價格。";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): FlightSearch => {
    const out: FlightSearch = {};
    const from = search["from"];
    const to = search["to"];
    const date = search["date"];
    const pax = Number(search["pax"]);
    const sort = search["sort"];
    if (typeof from === "string" && getCity(from)) out.from = from;
    if (typeof to === "string" && getCity(to)) out.to = to;
    if (typeof date === "string" && parseDateParam(date)) out.date = date;
    if (Number.isInteger(pax) && pax >= 1) out.pax = Math.min(pax, 9);
    if (isSortKey(sort)) out.sort = sort;
    return out;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const from = getCity(search.from);
  const to = getCity(search.to);
  const date = parseDateParam(search.date);
  const pax = search.pax ?? 1;
  const sort: SortKey = search.sort ?? "price";
  const hasSearch = Boolean(from && to && date && from.code !== to.code);

  const flights = useMemo(
    () => (from && to && search.date ? searchFlights(from.code, to.code, search.date) : []),
    [from, to, search.date],
  );
  const sorted = useMemo(() => sortFlights(flights, sort), [flights, sort]);
  const lowest = flights.reduce((min, f) => Math.min(min, f.price), Number.POSITIVE_INFINITY);

  const [popular, setPopular] = useState<PopularRoute[] | null>(null);
  useEffect(() => {
    let alive = true;
    void fetchPopularRoutes().then((r) => alive && setPopular(r));
    return () => {
      alive = false;
    };
  }, []);

  function handleSearch(values: SearchValues) {
    void logSearch(values).then(() => fetchPopularRoutes().then(setPopular));
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, ...values }),
      hash: "results",
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-sky-gradient text-primary-foreground">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-primary-foreground/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 bottom-0 size-64 rounded-full bg-primary-foreground/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6 sm:pb-36">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary-foreground/20 backdrop-blur-sm">
              <Plane className="size-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">Flight Fare Finder</span>
          </div>

          <div className="mt-10 max-w-xl sm:mt-14">
            <p className="text-sm font-medium text-primary-foreground/80">機票價格查詢</p>
            <h1 className="mt-2 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              找到最划算的機票，
              <br />
              說走就走。
            </h1>
            <p className="mt-4 text-base text-primary-foreground/85">
              選好出發地、目的地與日期，一次比較各家航空公司的票價與時間。
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <div className="-mt-24 sm:-mt-24">
          <SearchForm
            key={`${search.from}-${search.to}-${search.date}-${pax}`}
            initial={{
              ...(search.from ? { from: search.from } : {}),
              ...(search.to ? { to: search.to } : {}),
              ...(search.date ? { date: search.date } : {}),
              pax,
            }}
            onSearch={handleSearch}
          />
        </div>

        <PopularRoutes
          routes={popular}
          onPick={(r) =>
            handleSearch({
              from: r.from,
              to: r.to,
              date: search.date ?? format(addDays(startOfToday(), 7), "yyyy-MM-dd"),
              pax,
            })
          }
        />

        <section id="results" className="scroll-mt-6 pt-10" aria-live="polite">
          {hasSearch && from && to && date ? (
            <>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <h2 className="text-2xl font-black tracking-tight">
                    {from.name} → {to.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {format(date, "yyyy年M月d日（EEEEE）", { locale: zhTW })}・{pax} 位旅客・共{" "}
                    {sorted.length} 個航班
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="排序方式"
                  className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1 sm:flex"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={sort === opt.key}
                      onClick={() =>
                        void navigate({
                          to: ".",
                          search: (prev) => ({ ...prev, sort: opt.key }),
                          replace: true,
                          resetScroll: false,
                        })
                      }
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-bold transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                        sort === opt.key
                          ? "bg-card text-primary shadow-card"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="mt-5 grid gap-3">
                {sorted.map((f) => (
                  <li key={f.id}>
                    <FlightCard
                      flight={f}
                      from={from}
                      to={to}
                      pax={pax}
                      cheapest={f.price === lowest}
                    />
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                目前顯示的是示範資料，票價與時刻僅供版面參考。
              </p>
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                <PlaneTakeoff className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-bold">準備好出發了嗎？</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                填好上方的行程，按下「搜尋航班」就能看到票價比較。
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
