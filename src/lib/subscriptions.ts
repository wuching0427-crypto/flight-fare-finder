import { supabase } from "@/lib/supabase";
import type { FlightRoute } from "@/lib/routes";

export type Subscription = {
  id: number;
  route_id: string;
  origin: string;
  destination: string;
  target_price: number;
  currency: string;
  created_at: string;
};

const COLUMNS = "id, route_id, origin, destination, target_price, currency, created_at";

export async function listSubscriptions(): Promise<Subscription[]> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select(COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Subscription[];
}

/** Subscribe, or update the target price if this route is already subscribed. */
export async function subscribe(route: FlightRoute, targetPrice: number): Promise<void> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("請先登入");
  const { error } = await supabase.from("subscriptions").upsert(
    {
      user_id: auth.user.id,
      route_id: route.id,
      origin: route.origin,
      destination: route.destination,
      target_price: targetPrice,
      currency: "TWD",
    },
    { onConflict: "user_id,route_id" },
  );
  if (error) throw error;
}

export async function unsubscribe(id: number): Promise<void> {
  const { error } = await supabase.from("subscriptions").delete().eq("id", id);
  if (error) throw error;
}

export type SimulateResult = {
  sent: boolean;
  id?: string;
  to: string;
  route: string;
  simulated_price: number;
  target_price: number;
};

/** Ask the server to email a simulated "fare dropped below your target" alert. */
export async function simulateNotification(routeId: string): Promise<SimulateResult> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("請先登入");
  const res = await fetch("/api/simulate-notification", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ route_id: routeId }),
  });
  const body = (await res.json().catch(() => ({}))) as Partial<SimulateResult> & { error?: string };
  if (!res.ok) throw new Error(body.error ?? `寄送失敗（${res.status}）`);
  return body as SimulateResult;
}
