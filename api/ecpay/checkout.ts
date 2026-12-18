// POST /api/ecpay/checkout   Authorization: Bearer <Supabase access token>
// Returns { action, fields } for the browser to auto-submit to ECPay's cashier page
// (信用卡定期定額, Pro plan NT$99/month).
import {
  PRO_PLAN,
  checkMacValue,
  ecpayConfig,
  newMerchantTradeNo,
  taipeiDateTime,
} from "../_lib/ecpay.js";

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export async function POST(request: Request): Promise<Response> {
  const supabaseUrl = process.env["VITE_SUPABASE_URL"];
  const supabaseKey = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!supabaseUrl || !supabaseKey) return json(500, { error: "Supabase env missing" });

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { error: "請先登入" });
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` },
  });
  if (!userRes.ok) return json(401, { error: "登入已失效，請重新登入" });
  const user = (await userRes.json()) as { id: string; email?: string };

  let cfg;
  try {
    cfg = ecpayConfig();
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : String(err) });
  }

  const origin = process.env["SITE_URL"] || new URL(request.url).origin;
  const fields: Record<string, string | number> = {
    MerchantID: cfg.merchantId,
    MerchantTradeNo: newMerchantTradeNo(),
    MerchantTradeDate: taipeiDateTime(),
    PaymentType: "aio",
    TotalAmount: PRO_PLAN.amount,
    TradeDesc: PRO_PLAN.tradeDesc,
    ItemName: PRO_PLAN.itemName,
    ReturnURL: `${origin}/api/ecpay/notify`,
    OrderResultURL: `${origin}/api/ecpay/result`,
    ChoosePayment: "Credit",
    EncryptType: 1,
    PeriodAmount: PRO_PLAN.amount,
    PeriodType: PRO_PLAN.periodType,
    Frequency: PRO_PLAN.frequency,
    ExecTimes: PRO_PLAN.execTimes,
    PeriodReturnURL: `${origin}/api/ecpay/notify`,
    CustomField1: user.id,
  };
  fields["CheckMacValue"] = checkMacValue(fields, cfg.hashKey, cfg.hashIv);

  return json(200, { action: cfg.checkoutUrl, fields, test: !cfg.isProduction });
}
