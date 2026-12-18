import { useNavigate } from "react-router-dom";
import { LogOut, PlaneTakeoff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";

export default function AppHome() {
  const { user } = useAuth();
  const navigate = useNavigate();

  async function signOut() {
    await supabase.auth.signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="min-h-screen">
      <SiteHeader>
        <Button variant="outline" onClick={() => void signOut()}>
          <LogOut className="size-4" />
          Sign out / 登出
        </Button>
      </SiteHeader>
      <main className="relative mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
        <section className="animate-fade-up relative rounded-2xl border border-border bg-card p-10 text-center shadow-float">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
            <PlaneTakeoff className="size-7" />
          </span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Hi {user?.email}</h1>
          <p className="mt-4 text-lg">
            你的航線追蹤儀表板即將上線 — 下一個里程碑會加上訂閱航線的功能。
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Your dashboard is coming soon. Route-subscription will be added in the next milestone.
          </p>
        </section>
      </main>
    </div>
  );
}
