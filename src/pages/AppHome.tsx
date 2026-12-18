import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { BellRing, CheckCircle2, LogOut, Mail, Plane, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader } from "@/components/SiteHeader";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import { ROUTES, findRoute, formatTwd, type FlightRoute } from "@/lib/routes";
import {
  listSubscriptions,
  simulateNotification,
  subscribe,
  unsubscribe,
  type Subscription,
} from "@/lib/subscriptions";

export default function AppHome() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<number | null>(null);

  async function refresh() {
    try {
      setSubs(await listSubscriptions());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    navigate("/", { replace: true });
  }

  async function handleSubscribe(route: FlightRoute, price: number) {
    setNotice(null);
    setError(null);
    try {
      await subscribe(route, price);
      setNotice(
        `已訂閱 ${route.originName} ✈ ${route.destinationName}，票價低於 ${formatTwd(price)} 時會通知 ${user?.email ?? "你"}。`,
      );
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function handleUnsubscribe(id: number) {
    setNotice(null);
    try {
      await unsubscribe(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function handleSimulate(s: Subscription) {
    setNotice(null);
    setError(null);
    setSendingId(s.id);
    try {
      const r = await simulateNotification(s.route_id);
      setNotice(
        `已寄出模擬降價通知到 ${r.to}：${s.origin} → ${s.destination} 現在 ${formatTwd(r.simulated_price)}（目標價 ${formatTwd(r.target_price)}）。請到信箱查看（也看看垃圾郵件）。`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSendingId(null);
    }
  }

  const subscribedIds = new Set(subs.map((s) => s.route_id));

  return (
    <div className="min-h-screen">
      <SiteHeader>
        <Button variant="outline" onClick={() => void signOut()}>
          <LogOut className="size-4" />
          Sign out / 登出
        </Button>
      </SiteHeader>
      <main className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
        <div className="relative">
          <h1 className="text-3xl font-extrabold tracking-tight">Hi {user?.email}</h1>
          <p className="mt-2 text-muted-foreground">
            選一條航線、設定目標價，票價低於目標價就寄 email 通知你。
          </p>

          {notice && (
            <p
              role="status"
              className="mt-6 flex items-center gap-2 rounded-xl border border-success/40 bg-success-soft px-4 py-3 text-sm text-success"
            >
              <CheckCircle2 className="size-4 shrink-0" />
              {notice}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-6 text-sm text-destructive">
              {error}
            </p>
          )}

          <h2 className="mt-10 text-lg font-bold">可訂閱的航線</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {ROUTES.map((route) => (
              <RouteCard
                key={route.id}
                route={route}
                subscribed={subscribedIds.has(route.id)}
                onSubscribe={handleSubscribe}
              />
            ))}
          </div>

          <h2 className="mt-12 text-lg font-bold">我的訂閱</h2>
          <div className="mt-4 rounded-2xl border border-border bg-card shadow-card">
            {loading ? (
              <p className="p-6 text-sm text-muted-foreground">載入中…</p>
            ) : subs.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">還沒有訂閱任何航線。</p>
            ) : (
              <ul className="divide-y divide-border">
                {subs.map((s) => {
                  const route = findRoute(s.route_id);
                  return (
                    <li key={s.id} className="flex items-center justify-between gap-4 p-5">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                          <BellRing className="size-5" />
                        </span>
                        <div>
                          <p className="font-semibold">
                            {route
                              ? `${route.originName} ✈ ${route.destinationName}`
                              : `${s.origin} ✈ ${s.destination}`}
                            <span className="ml-2 text-xs text-muted-foreground">
                              {s.origin} → {s.destination}
                            </span>
                          </p>
                          <p className="text-sm text-muted-foreground">
                            目標價 {formatTwd(s.target_price)}・通知寄到 {user?.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={sendingId !== null}
                          onClick={() => void handleSimulate(s)}
                        >
                          <Mail className="size-4" />
                          {sendingId === s.id ? "寄送中…" : "模擬降價通知"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void handleUnsubscribe(s.id)}
                          aria-label={`取消訂閱 ${s.origin} 到 ${s.destination}`}
                        >
                          <Trash2 className="size-4" />
                          取消
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function RouteCard({
  route,
  subscribed,
  onSubscribe,
}: {
  route: FlightRoute;
  subscribed: boolean;
  onSubscribe: (route: FlightRoute, price: number) => Promise<void>;
}) {
  const [price, setPrice] = useState(String(Math.round(route.typicalPrice * 0.85)));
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
      className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card"
    >
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-lg font-bold">
          <Plane className="size-4 text-primary" />
          {route.originName} ✈ {route.destinationName}
        </p>
        {route.isNew && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            NEW
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {route.origin} → {route.destination}・近期約 {formatTwd(route.typicalPrice)}
      </p>
      <Label htmlFor={inputId} className="mt-4">
        目標價（TWD）
      </Label>
      <Input
        id={inputId}
        type="number"
        min={1}
        step={100}
        required
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="mt-2"
      />
      <Button type="submit" className="mt-4" disabled={busy}>
        {busy ? "處理中…" : subscribed ? "更新目標價" : "訂閱"}
      </Button>
    </form>
  );
}
