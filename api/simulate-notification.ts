// POST /api/simulate-notification  { "route_id": "TPE-LON" }
// Authorization: Bearer <the signed-in user's Supabase access token>
//
// Simulates a fare that is below the user's target price for one of their own
// subscriptions and emails them through Resend. Stand-in for the M1 AWS
// notifier while the AWS account is not active.
//
// Env (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY            re_…  (server-only, never VITE_-prefixed)
//   RESEND_FROM               optional, default "Flight Price Notifier <onboarding@resend.dev>"
//   VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY  (already set for the front-end)

type Subscription = {
  route_id: string;
  origin: string;
  destination: string;
  target_price: number;
  currency: string;
};

const CITY: Record<string, string> = { TPE: "台北", TYO: "東京", SEL: "首爾", LON: "倫敦" };

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export async function POST(request: Request): Promise<Response> {
  const supabaseUrl = process.env["VITE_SUPABASE_URL"];
  const supabaseKey = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  const resendKey = process.env["RESEND_API_KEY"];
  const from = process.env["RESEND_FROM"] || "Flight Price Notifier <onboarding@resend.dev>";
  if (!supabaseUrl || !supabaseKey) return json(500, { error: "Supabase env missing" });
  if (!resendKey) return json(500, { error: "RESEND_API_KEY 尚未設定" });

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { error: "請先登入" });

  let routeId = "";
  try {
    routeId = String(((await request.json()) as { route_id?: unknown }).route_id ?? "");
  } catch {
    return json(400, { error: "body 必須是 JSON" });
  }
  if (!/^[A-Z]{3}-[A-Z]{3}$/.test(routeId)) return json(400, { error: "route_id 格式錯誤" });

  // Who is calling? (Supabase verifies the token.)
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` },
  });
  if (!userRes.ok) return json(401, { error: "登入已失效，請重新登入" });
  const user = (await userRes.json()) as { email?: string };
  if (!user.email) return json(400, { error: "這個帳號沒有 email" });

  // Their subscription for this route — read with THEIR token, so RLS applies.
  const subRes = await fetch(
    `${supabaseUrl}/rest/v1/subscriptions?select=route_id,origin,destination,target_price,currency&route_id=eq.${routeId}`,
    { headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` } },
  );
  if (!subRes.ok) return json(502, { error: "讀取訂閱失敗" });
  const [sub] = (await subRes.json()) as Subscription[];
  if (!sub) return json(404, { error: "你還沒有訂閱這條航線" });

  // Simulated fare: 12% under the target price.
  const price = Math.max(1, Math.round((sub.target_price * 0.88) / 10) * 10);
  const saved = sub.target_price - price;
  const fmt = (n: number) => `NT$ ${n.toLocaleString("en-US")}`;
  const routeName = `${CITY[sub.origin] ?? sub.origin} ✈ ${CITY[sub.destination] ?? sub.destination}`;
  const bookUrl = `https://www.aviasales.com/search/${sub.origin}0101${sub.destination}1`;

  const subject = `✈ 降價通知：${routeName} 只要 ${fmt(price)}（低於你的目標價 ${fmt(sub.target_price)}）`;
  const html = `
  <div style="font-family:Arial,'Noto Sans TC',sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:16px">
    <p style="color:#7c3aed;font-weight:700;margin:0">Flight Price Notifier｜機票降價通知</p>
    <h1 style="font-size:22px;margin:12px 0">${escapeHtml(routeName)} 降價了！</h1>
    <p style="font-size:16px;margin:0 0 4px">目前最低票價：<b style="font-size:22px;color:#16a34a">${fmt(price)}</b></p>
    <p style="margin:0 0 16px;color:#555">你的目標價：${fmt(sub.target_price)}（便宜 ${fmt(saved)}）</p>
    <p style="margin:0 0 20px;color:#555">航線：${sub.origin} → ${sub.destination}</p>
    <a href="${bookUrl}" style="display:inline-block;background:#7c3aed;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none">查看機票</a>
    <p style="margin-top:24px;font-size:12px;color:#888">這是一封模擬降價通知（測試用）。寄給 ${escapeHtml(user.email)}。</p>
  </div>`;
  const text = `${routeName} 降價了！目前 ${fmt(price)}，低於你的目標價 ${fmt(sub.target_price)}（便宜 ${fmt(saved)}）。這是一封模擬降價通知。`;

  const send = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
      "User-Agent": "flight-price-notifier/1.0",
    },
    body: JSON.stringify({ from, to: [user.email], subject, html, text }),
  });
  const result = (await send.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!send.ok) {
    return json(502, {
      error: `Resend 寄信失敗（${send.status}）：${result.message ?? "unknown"}`,
    });
  }

  return json(200, {
    sent: true,
    id: result.id,
    to: user.email,
    route: sub.route_id,
    simulated_price: price,
    target_price: sub.target_price,
  });
}
