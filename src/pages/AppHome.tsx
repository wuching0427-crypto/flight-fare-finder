import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";
import { Dashboard } from "@/components/Dashboard";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import { formatTwd, type FlightRoute } from "@/lib/routes";
import {
  listSubscriptions,
  simulateNotification,
  subscribe,
  unsubscribe,
  type Subscription,
} from "@/lib/subscriptions";

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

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
      setError(message(err));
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
        `已訂閱 ${route.originName} ✈ ${route.destinationName}！票價低於 ${formatTwd(price)} 時會寄 email 到 ${user?.email ?? "你的信箱"}。`,
      );
      await refresh();
    } catch (err) {
      setError(message(err));
    }
  }

  async function handleUnsubscribe(id: number) {
    setNotice(null);
    try {
      await unsubscribe(id);
      await refresh();
    } catch (err) {
      setError(message(err));
    }
  }

  async function handleSimulate(s: Subscription) {
    setNotice(null);
    setError(null);
    setSendingId(s.id);
    try {
      const r = await simulateNotification(s.route_id);
      setNotice(
        `已寄出降價通知到 ${r.to}：${s.origin} → ${s.destination} 現在 ${formatTwd(r.simulated_price)}，低於目標價 ${formatTwd(r.target_price)}。請到信箱查看（也看看垃圾郵件）。`,
      );
    } catch (err) {
      setError(message(err));
    } finally {
      setSendingId(null);
    }
  }

  return (
    <div className="min-h-screen">
      <SiteHeader>
        <Button variant="outline" onClick={() => void signOut()}>
          <LogOut className="size-4" />
          Sign out / 登出
        </Button>
      </SiteHeader>
      <Dashboard
        email={user?.email ?? ""}
        subs={subs}
        loading={loading}
        notice={notice}
        error={error}
        sendingId={sendingId}
        onSubscribe={handleSubscribe}
        onUnsubscribe={handleUnsubscribe}
        onSimulate={handleSimulate}
      />
    </div>
  );
}
