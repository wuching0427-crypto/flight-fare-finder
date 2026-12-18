import { Link } from "react-router-dom";
import { BellRing, CalendarX2, Radar } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";
import { useAuth } from "@/components/AuthProvider";

const FEATURES = [
  {
    icon: Radar,
    title: "盯緊熱門航線",
    en: "Always-on route watching",
    body: "持續監控台北出發的熱門航線（東京、首爾），自動抓最低票價。",
  },
  {
    icon: BellRing,
    title: "達標自動通知",
    en: "Target-price email alerts",
    body: "低於你設定的目標價，就寄 email 提醒你，附上立即訂購連結。",
  },
  {
    icon: CalendarX2,
    title: "隨時取消",
    en: "Cancel anytime",
    body: "月訂閱制，不想用隨時停，沒有綁約。",
  },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      <SiteHeader>
        {user ? (
          <Button asChild>
            <Link to="/app">我的儀表板</Link>
          </Button>
        ) : (
          <Button asChild>
            <Link to="/signin">Sign in / 登入</Link>
          </Button>
        )}
      </SiteHeader>

      <main>
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
          <div className="relative mx-auto max-w-4xl px-4 pb-24 pt-24 text-center sm:px-6 sm:pt-32">
            <p className="animate-fade-up text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              機票降價通知
            </p>
            <h1 className="animate-fade-up mt-4 text-5xl font-extrabold tracking-tight sm:text-7xl [animation-delay:80ms]">
              Flight Price Notifier
            </h1>
            <p className="animate-fade-up mt-6 text-2xl font-bold sm:text-3xl [animation-delay:160ms]">
              設定航線與目標價，機票降價就通知你
            </p>
            <p className="animate-fade-up mt-3 text-base text-muted-foreground sm:text-lg [animation-delay:240ms]">
              Set a route and a target price — we email you when the fare drops.
            </p>
            <div className="animate-fade-up mt-10 flex flex-wrap justify-center gap-3 [animation-delay:320ms]">
              <Button asChild size="lg">
                <Link to={user ? "/app" : "/signup"}>
                  {user ? "前往儀表板" : "免費註冊 / Sign up"}
                </Link>
              </Button>
              {!user && (
                <Button asChild size="lg" variant="outline">
                  <Link to="/signin">我已有帳號</Link>
                </Button>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-28 sm:px-6">
          <div className="grid gap-5 md:grid-cols-3">
            {FEATURES.map((f, i) => (
              <article
                key={f.title}
                style={{ animationDelay: `${400 + i * 100}ms` }}
                className="animate-fade-up rounded-2xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/60"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                  <f.icon className="size-5" />
                </span>
                <h2 className="mt-5 text-lg font-bold">
                  {f.title}
                  <span className="ml-2 text-sm font-medium text-muted-foreground">({f.en})</span>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        © 2026 Flight Price Notifier
      </footer>
    </div>
  );
}
