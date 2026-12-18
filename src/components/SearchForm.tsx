import { useState, type FormEvent } from "react";
import { format, parse, isValid, startOfToday } from "date-fns";
import { zhTW } from "date-fns/locale";
import { ArrowDownUp, CalendarIcon, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { CITIES } from "@/lib/flights";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SearchValues = { from: string; to: string; date: string; pax: number };

type Props = {
  initial: Partial<SearchValues>;
  onSearch: (values: SearchValues) => void;
};

export function parseDateParam(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const d = parse(value, "yyyy-MM-dd", new Date(2000, 0, 1));
  return isValid(d) ? d : undefined;
}

const fieldClass = "h-12 w-full rounded-xl bg-card text-base";

export function SearchForm({ initial, onSearch }: Props) {
  const [from, setFrom] = useState(initial.from ?? "TPE");
  const [to, setTo] = useState(initial.to ?? "NRT");
  const [date, setDate] = useState<Date | undefined>(parseDateParam(initial.date));
  const [pax, setPax] = useState(initial.pax ?? 1);
  const [dateOpen, setDateOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function swap() {
    setFrom(to);
    setTo(from);
    setError(null);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (from === to) {
      setError("出發地和目的地不能相同，請重新選擇。");
      return;
    }
    if (!date) {
      setError("請選擇出發日期。");
      return;
    }
    setError(null);
    onSearch({ from, to, date: format(date, "yyyy-MM-dd"), pax });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-3xl border border-border/60 bg-card p-4 shadow-float sm:p-6"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_auto] lg:items-end">
        <div className="relative grid gap-3 sm:grid-cols-2 sm:gap-10">
          <div className="grid gap-1.5">
            <Label htmlFor="from">出發地</Label>
            <Select
              value={from}
              onValueChange={(v) => {
                setFrom(v);
                setError(null);
              }}
            >
              <SelectTrigger id="from" className={fieldClass}>
                <SelectValue placeholder="選擇出發地" />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.name}（{c.code}）
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <button
            type="button"
            onClick={swap}
            aria-label="交換出發地與目的地"
            className="absolute right-12 top-[calc(50%+0.75rem)] z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-primary shadow-card transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring sm:left-1/2 sm:right-auto sm:top-auto sm:bottom-1.5 sm:-translate-x-1/2 sm:translate-y-0 sm:rotate-90"
          >
            <ArrowDownUp className="size-4" />
          </button>

          <div className="grid gap-1.5">
            <Label htmlFor="to">目的地</Label>
            <Select
              value={to}
              onValueChange={(v) => {
                setTo(v);
                setError(null);
              }}
            >
              <SelectTrigger id="to" className={fieldClass}>
                <SelectValue placeholder="選擇目的地" />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.name}（{c.code}）
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="date">出發日期</Label>
          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger asChild>
              <Button
                id="date"
                type="button"
                variant="outline"
                className={cn(
                  fieldClass,
                  "justify-start px-3 text-left font-normal",
                  !date && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="size-4 text-primary" />
                {date ? format(date, "yyyy年M月d日（EEEEE）", { locale: zhTW }) : "選擇日期"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                locale={zhTW}
                selected={date}
                {...(date ? { defaultMonth: date } : {})}
                onSelect={(d) => {
                  setDate(d);
                  setError(null);
                  if (d) setDateOpen(false);
                }}
                disabled={{ before: startOfToday() }}
                className="pointer-events-auto p-3"
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="pax">人數</Label>
          <Select value={String(pax)} onValueChange={(v) => setPax(Number(v))}>
            <SelectTrigger id="pax" className={fieldClass}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} 位
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button type="submit" size="lg" className="h-12 rounded-xl px-8 text-base font-bold">
          <Search className="size-5" />
          搜尋航班
        </Button>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}
