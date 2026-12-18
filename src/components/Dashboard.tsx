import { useState, type FormEvent } from "react";
import {
  BellRing,
  CheckCircle2,
  CircleAlert,
  Mail,
  Radar,
  Sparkles,
  Trash2,
  TrendingDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FlightPath } from "@/components/FlightPath";
import { ProCard } from "@/components/ProCard";
import type { Membership } from "@/lib/membership";
import { ROUTES, findRoute, formatTwd, type FlightRoute } from "@/lib/routes";
import type { Subscription } from "@/lib/subscriptions";

export type DashboardProps = {
  email: string;
  subs: Subscription[];
  loading: boolean;
  notice: string | null;
  error: string | null;
  sendingId: number | null;
  onSubscribe: (route: FlightRoute, price: number) => Promise<void>;
  onUnsubscribe: (id: number) => Promise<void>;
  onSimulate: (sub: Subscription) => Promise<void>;
  membership: Membership | null;
  upgrading: boolean;
  onUpgrade: () => void;
};

/** The signed-in page: pick routes, set target prices, manage subscriptions. Pure UI. */
export function Dashboard({
  email,
  subs,
  loading,
  notice,
  error,
  sendingId,
  onSubscribe,
  onUnsubscribe,
  onSimulate,
  membership,
  upgrading,
  onUpgrade,
}: DashboardProps) {
  const subscribed = new Map(subs.map((s) => [s.route_id, s]));
  const lowestTarget = subs.length ? Math.min(...subs.map((s) => s.target_price)) : null;

  return (
    <main className="relative mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-hero-glow" />

      {/* Greeting + stats */}
      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-border bg-card/80 p-6 shadow-float backdrop-blur sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/25 blur-3xl"
        />
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          我的航線雷達
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Hi <span className="break-all">{email}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          選航線、設目標價。票價一跌破目標價，我們就寄 email 通知你。
        </p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          <Stat icon={Radar} label="追蹤中的航線" value={loading ? "—" : `${subs.length} 條`} />
          <Stat
            icon={TrendingDown}
            label="最低目標價"
            value={lowestTarget === null ? "—" : formatTwd(lowestTarget)}
          />
          <Stat icon={Mail} label="通知寄到" value={email} small />
        </dl>
      </section>

      {notice && (
        <p
          role="status"
          className="animate-fade-up relative mt-6 flex items-start gap-3 rounded-2xl border border-success/40 bg-success-soft px-5 py-4 text-sm text-success"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          <span>{notice}</span>
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="animate-fade-up relative mt-6 flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 px-5 py-4 text-sm text-destructive"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      <ProCard membership={membership} upgrading={upgrading} onUpgrade={onUpgrade} />

      {/* Routes */}
      <section className="relative mt-12">
        <SectionTitle title="可訂閱的航線" hint="從台北出發，挑一條設定目標價" />
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {ROUTES.map((route, i) => (
            <RouteCard
              key={route.id}
              route={route}
              current={subscribed.get(route.id)}
              onSubscribe={onSubscribe}
              delay={i * 90}
            />
          ))}
        </div>
      </section>

      {/* Subscriptions */}
      <section className="relative mt-14">
        <SectionTitle title="我的訂閱" hint="按「模擬降價通知」可以馬上收到一封測試信" />
        <div className="mt-5 space-y-4">
          {loading ? (
            <Empty text="載入中…" />
          ) : subs.length === 0 ? (
            <Empty text="還沒有訂閱任何航線 — 從上面挑一條開始吧。" />
          ) : (
            subs.map((s) => (
              <Ticket
                key={s.id}
                sub={s}
                email={email}
                sending={sendingId === s.id}
                disabled={sendingId !== null}
                onSimulate={onSimulate}
                onUnsubscribe={onUnsubscribe}
              />
            ))
          )}
        </div>
      </section>
    </main>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  small,
}: {
  icon: typeof Radar;
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 px-4 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className={`truncate font-bold ${small ? "text-sm" : "text-lg"}`}>{value}</dd>
      </div>
    </div>
  );
}

function SectionTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
      {text}
    </p>
  );
}

const DISCOUNTS = [0.9, 0.8, 0.7] as const;

function RouteCard({
  route,
  current,
  onSubscribe,
  delay,
}: {
  route: FlightRoute;
  current: Subscription | undefined;
  onSubscribe: (route: FlightRoute, price: number) => Promise<void>;
  delay: number;
}) {
  const [price, setPrice] = useState(
    String(current?.target_price ?? Math.round((route.typicalPrice * 0.85) / 100) * 100),
  );
  const [busy, setBusy] = useState(false);
  const inputId = `target-${route.id}`;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const n = Number(price);
    if (!Number.isFinite(n) || n <= 0) return;
    setBusy(true);
    await onSubscribe(route, Math.round(n));
    setBusy(false);
  }

  return (
    <form
      onSubmit={submit}
      aria-label={`${route.originName} 到 ${route.destinationName}`}
      style={{ animationDelay: `${delay}ms` }}
      className={`animate-fade-up group relative flex flex-col overflow-hidden rounded-3xl border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-float ${
        route.isNew ? "border-primary/60" : "border-border hover:border-primary/40"
      }`}
    >
      {route.isNew && (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full bg-primary/30 blur-3xl"
        />
      )}
      <div className="relative flex items-center justify-between">
        <p className="text-lg font-bold">
          {route.originName} ✈ {route.destinationName}
        </p>
        <div className="flex shrink-0 gap-1.5">
          {current && (
            <span className="flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              <CheckCircle2 className="size-3" />
              已訂閱
            </span>
          )}
          {route.isNew && (
            <span className="flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground shadow-float">
              <Sparkles className="size-3" />
              NEW
            </span>
          )}
        </div>
      </div>

      <div className="relative mt-5">
        <FlightPath
          from={route.origin}
          fromLabel="Taipei"
          to={route.destination}
          toLabel={route.destinationEn}
          duration={route.flightTime}
        />
      </div>

      <p className="relative mt-4 text-sm text-muted-foreground">
        近期單程約{" "}
        <span className="font-semibold text-foreground">{formatTwd(route.typicalPrice)}</span>
      </p>

      <Label htmlFor={inputId} className="relative mt-5 text-xs text-muted-foreground">
        目標價（低於這個價格就通知我）
      </Label>
      <div className="relative mt-2">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          NT$
        </span>
        <Input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={1}
          step={100}
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="h-11 pl-12 text-base font-semibold"
        />
      </div>
      <div className="relative mt-2 flex gap-2">
        {DISCOUNTS.map((d) => {
          const p = Math.round((route.typicalPrice * d) / 100) * 100;
          const active = Number(price) === p;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setPrice(String(p))}
              className={`flex-1 rounded-lg border px-2 py-1.5 text-xs transition-colors ${
                active
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              −{Math.round((1 - d) * 100)}%
            </button>
          );
        })}
      </div>

      <Button type="submit" size="lg" className="relative mt-5" disabled={busy}>
        <BellRing className="size-4" />
        {busy ? "處理中…" : current ? "更新目標價" : "訂閱這條航線"}
      </Button>
    </form>
  );
}

function Ticket({
  sub,
  email,
  sending,
  disabled,
  onSimulate,
  onUnsubscribe,
}: {
  sub: Subscription;
  email: string;
  sending: boolean;
  disabled: boolean;
  onSimulate: (sub: Subscription) => Promise<void>;
  onUnsubscribe: (id: number) => Promise<void>;
}) {
  const route = findRoute(sub.route_id);
  const since = new Date(sub.created_at).toLocaleDateString("zh-TW", {
    month: "long",
    day: "numeric",
  });

  return (
    <article className="animate-fade-up relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card md:flex-row">
      {/* Stub */}
      <div className="relative flex-1 p-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          <BellRing className="size-3.5" />
          追蹤中・{since}起
        </div>
        <div className="mt-4 max-w-md">
          <FlightPath
            from={sub.origin}
            fromLabel={route?.originName ?? sub.origin}
            to={sub.destination}
            toLabel={route?.destinationName ?? sub.destination}
            duration={route?.flightTime}
            size="sm"
          />
        </div>
      </div>

      {/* Perforation */}
      <div aria-hidden className="relative hidden w-px md:block">
        <span className="absolute -top-3 left-1/2 size-6 -translate-x-1/2 rounded-full bg-background" />
        <span className="absolute inset-y-4 left-0 border-l-2 border-dashed border-border" />
        <span className="absolute -bottom-3 left-1/2 size-6 -translate-x-1/2 rounded-full bg-background" />
      </div>

      {/* Price + actions */}
      <div className="flex flex-col justify-between gap-4 border-t border-dashed border-border p-6 md:w-80 md:border-t-0">
        <div>
          <p className="text-xs text-muted-foreground">目標價</p>
          <p className="text-2xl font-extrabold tracking-tight text-primary">
            {formatTwd(sub.target_price)}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">通知寄到 {email}</p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            className="flex-1"
            disabled={disabled}
            onClick={() => void onSimulate(sub)}
          >
            <Mail className="size-4" />
            {sending ? "寄送中…" : "模擬降價通知"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => void onUnsubscribe(sub.id)}
            aria-label={`取消訂閱 ${sub.origin} 到 ${sub.destination}`}
            title="取消訂閱"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
