import { supabase } from "@/lib/supabase";

export type Membership = {
  plan: string;
  status: "active" | "failed";
  amount: number;
  success_times: number;
  last_paid_at: string | null;
  merchant_trade_no: string;
};

export async function getMembership(): Promise<Membership | null> {
  const { data, error } = await supabase
    .from("memberships")
    .select("plan, status, amount, success_times, last_paid_at, merchant_trade_no")
    .maybeSingle();
  if (error) throw error;
  return (data as Membership | null) ?? null;
}

/**
 * Ask the server for a signed ECPay order, then post it to ECPay's cashier page.
 * The browser leaves the site here; ECPay sends it back to /app?payment=… afterwards.
 */
export async function startProCheckout(): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("請先登入");
  const res = await fetch("/api/ecpay/checkout", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = (await res.json().catch(() => ({}))) as {
    action?: string;
    fields?: Record<string, string | number>;
    error?: string;
  };
  if (!res.ok || !body.action || !body.fields) {
    throw new Error(body.error ?? `建立訂單失敗（${res.status}）`);
  }

  const form = document.createElement("form");
  form.method = "POST";
  form.action = body.action;
  form.acceptCharset = "UTF-8";
  for (const [name, value] of Object.entries(body.fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = String(value);
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}
