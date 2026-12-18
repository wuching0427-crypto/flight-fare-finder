// Local-only preview of the signed-in dashboard with sample data (no Supabase).
// Mounted only when import.meta.env.DEV, so it never ships to production.
import { SiteHeader } from "@/components/SiteHeader";
import { Dashboard } from "@/components/Dashboard";
import { Button } from "@/components/ui/button";
import type { Subscription } from "@/lib/subscriptions";

const SAMPLE: Subscription[] = [
  {
    id: 1,
    route_id: "TPE-LON",
    origin: "TPE",
    destination: "LON",
    target_price: 23800,
    currency: "TWD",
    created_at: "2026-12-18T11:40:00Z",
  },
];

const noop = async () => {};

export default function DevPreview() {
  return (
    <div className="min-h-screen">
      <SiteHeader>
        <Button variant="outline">Sign out / 登出</Button>
      </SiteHeader>
      <Dashboard
        email="traveler@example.com"
        subs={SAMPLE}
        loading={false}
        notice="已訂閱 台北 ✈ 倫敦！票價低於 NT$ 23,800 時會寄 email 到 traveler@example.com。"
        error={null}
        sendingId={null}
        onSubscribe={noop}
        onUnsubscribe={noop}
        onSimulate={noop}
        membership={null}
        upgrading={false}
        onUpgrade={() => {}}
      />
    </div>
  );
}
