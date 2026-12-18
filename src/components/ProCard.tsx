import { BadgeCheck, CreditCard, Crown, Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Membership } from "@/lib/membership";

const PERKS = ["無限條航線追蹤", "每小時比價，跌破就寄信", "隨時取消，不綁約"];

/** Pro plan upsell, or the member's status once they've paid through ECPay. */
export function ProCard({
  membership,
  upgrading,
  onUpgrade,
}: {
  membership: Membership | null;
  upgrading: boolean;
  onUpgrade: () => void;
}) {
  const active = membership?.status === "active";

  if (active) {
    const paid = membership.last_paid_at
      ? new Date(membership.last_paid_at).toLocaleDateString("zh-TW", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "—";
    return (
      <section className="animate-fade-up relative mt-6 overflow-hidden rounded-3xl border border-primary/50 bg-gradient-to-br from-primary/25 via-card to-card p-6 shadow-float">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Crown className="size-6" />
            </span>
            <div>
              <p className="flex items-center gap-2 text-lg font-bold">
                Pro 會員
                <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
                  <BadgeCheck className="size-3" />
                  訂閱中
                </span>
              </p>
              <p className="text-sm text-muted-foreground">
                每月 NT$ {membership.amount}・已成功扣款 {membership.success_times} 期・最近一次{" "}
                {paid}
              </p>
            </div>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" />
            綠界 ECPay 定期定額
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="animate-fade-up relative mt-6 overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-card">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 -top-20 size-60 rounded-full bg-primary/20 blur-3xl"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <Crown className="size-6" />
          </span>
          <div>
            <p className="text-lg font-bold">
              升級 Pro{" "}<span className="text-primary">NT$ 299</span>
              <span className="text-sm font-medium text-muted-foreground"> / 月</span>
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-1.5">
                  <BadgeCheck className="size-4 text-primary" />
                  {p}
                </li>
              ))}
            </ul>
            {membership?.status === "failed" && (
              <p className="mt-2 text-sm text-destructive">上次付款沒有成功，可以再試一次。</p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <Button size="lg" onClick={onUpgrade} disabled={upgrading}>
            {upgrading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CreditCard className="size-4" />
            )}
            {upgrading ? "前往綠界…" : "用綠界訂閱 Pro"}
          </Button>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" />
            信用卡由綠界 ECPay 處理，本站不經手卡號
          </p>
        </div>
      </div>
    </section>
  );
}
