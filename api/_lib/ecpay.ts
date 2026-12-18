// ECPay (綠界) AIO helpers shared by the /api/ecpay/* functions.
// Files under api/_lib are not exposed as routes by Vercel.
import { createHash } from "node:crypto";

// Published ECPay stage (test) merchant — https://developers.ecpay.com.tw/?p=2856
const STAGE = {
  merchantId: "3002607",
  hashKey: "pwFHCqoQZGmho4w6",
  hashIv: "EkRm7iFT261dpevs",
  checkoutUrl: "https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5",
};

export type EcpayConfig = typeof STAGE & { isProduction: boolean };

/**
 * The site owner's own ECPay merchant once ECPAY_MERCHANT_ID / ECPAY_HASH_KEY / ECPAY_HASH_IV
 * are set in Vercel (set ECPAY_ENV=stage to force the public test merchant); otherwise the test merchant.
 */
export function ecpayConfig(env: Record<string, string | undefined> = process.env): EcpayConfig {
  const merchantId = env["ECPAY_MERCHANT_ID"]?.trim();
  const hashKey = env["ECPAY_HASH_KEY"]?.trim();
  const hashIv = env["ECPAY_HASH_IV"]?.trim();
  const any = Boolean(merchantId || hashKey || hashIv);
  if (env["ECPAY_ENV"] !== "stage" && (any || env["ECPAY_ENV"] === "production")) {
    if (!merchantId || !hashKey || !hashIv) {
      throw new Error(
        "綠界設定不完整：ECPAY_MERCHANT_ID / ECPAY_HASH_KEY / ECPAY_HASH_IV 三個都要填",
      );
    }
    return {
      merchantId,
      hashKey,
      hashIv,
      checkoutUrl: "https://payment.ecpay.com.tw/Cashier/AioCheckOut/V5",
      isProduction: true,
    };
  }
  return { ...STAGE, isProduction: false };
}

/** .NET HttpUtility.UrlEncode-compatible encoding, as ECPay's CheckMacValue requires. */
export function dotnetUrlEncode(s: string): string {
  // encodeURIComponent leaves  A-Z a-z 0-9 - _ . ! ~ * ' ( )  — .NET leaves the same set except ~ and '.
  return encodeURIComponent(s).replace(/%20/g, "+").replace(/~/g, "%7e").replace(/'/g, "%27");
}

/** https://developers.ecpay.com.tw/?p=2902 */
export function checkMacValue(
  params: Record<string, string | number>,
  hashKey: string,
  hashIv: string,
): string {
  const body = Object.keys(params)
    .filter((k) => k !== "CheckMacValue")
    .sort((a, b) => {
      const x = a.toLowerCase();
      const y = b.toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    })
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  const raw = `HashKey=${hashKey}&${body}&HashIV=${hashIv}`;
  const encoded = dotnetUrlEncode(raw).toLowerCase();
  return createHash("sha256").update(encoded).digest("hex").toUpperCase();
}

/** Constant-shape check of an incoming notification's CheckMacValue. */
export function verifyCheckMac(fields: Record<string, string>, cfg: EcpayConfig): boolean {
  const given = (fields["CheckMacValue"] || "").toUpperCase();
  if (!given) return false;
  return checkMacValue(fields, cfg.hashKey, cfg.hashIv) === given;
}

/** yyyy/MM/dd HH:mm:ss in Taiwan time (UTC+8). */
export function taipeiDateTime(d: Date = new Date()): string {
  const t = new Date(d.getTime() + 8 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${t.getUTCFullYear()}/${p(t.getUTCMonth() + 1)}/${p(t.getUTCDate())} ${p(t.getUTCHours())}:${p(t.getUTCMinutes())}:${p(t.getUTCSeconds())}`;
}

/** Unique alphanumeric MerchantTradeNo, at most 20 chars. */
export function newMerchantTradeNo(now: number = Date.now()): string {
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) =>
    (b % 36).toString(36),
  ).join("");
  return `FPN${now.toString(36)}${rand}`.toUpperCase().slice(0, 20);
}

export const PRO_PLAN = {
  amount: 299,
  itemName: "Flight Price Notifier Pro 月訂閱",
  tradeDesc: "機票降價通知 Pro 方案（每月）",
  periodType: "M",
  frequency: 1,
  execTimes: 12,
} as const;

export async function readForm(request: Request): Promise<Record<string, string>> {
  const text = await request.text();
  const out: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(text)) out[k] = v;
  return out;
}

/** Record a verified ECPay result in Supabase through the secret-guarded SQL function. */
export async function recordPayment(args: {
  userId: string;
  merchantTradeNo: string;
  ecpayTradeNo: string | null;
  amount: number;
  success: boolean;
  message: string;
  successTimes?: number | null;
}): Promise<void> {
  const url = process.env["VITE_SUPABASE_URL"];
  const key = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  const secret = process.env["ECPAY_CALLBACK_SECRET"];
  if (!url || !key || !secret) throw new Error("Supabase / ECPAY_CALLBACK_SECRET env missing");
  const res = await fetch(`${url}/rest/v1/rpc/record_ecpay_payment`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({
      p_secret: secret,
      p_user: args.userId,
      p_merchant_trade_no: args.merchantTradeNo,
      p_ecpay_trade_no: args.ecpayTradeNo,
      p_amount: args.amount,
      p_success: args.success,
      p_message: args.message,
      p_success_times: args.successTimes ?? null,
    }),
  });
  if (!res.ok) throw new Error(`record_ecpay_payment ${res.status}: ${await res.text()}`);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID.test(s);
