// POST /api/ecpay/result — OrderResultURL. ECPay posts the result here from the
// customer's browser right after payment; we verify, record, and send them back to /app.
// The server-to-server ReturnURL (/api/ecpay/notify) stays the source of truth.
import { ecpayConfig, isUuid, readForm, recordPayment, verifyCheckMac } from "../_lib/ecpay.js";

function redirect(origin: string, status: "success" | "failed" | "invalid"): Response {
  return new Response(null, {
    status: 303,
    headers: { Location: `${origin}/app?payment=${status}` },
  });
}

export async function POST(request: Request): Promise<Response> {
  const origin = process.env["SITE_URL"] || new URL(request.url).origin;
  const fields = await readForm(request);
  if (!verifyCheckMac(fields, ecpayConfig())) return redirect(origin, "invalid");

  const success = fields["RtnCode"] === "1";
  const userId = fields["CustomField1"] || "";
  if (isUuid(userId)) {
    try {
      await recordPayment({
        userId,
        merchantTradeNo: fields["MerchantTradeNo"] || "",
        ecpayTradeNo: fields["TradeNo"] || null,
        amount: Number(fields["TradeAmt"] || 0),
        success,
        message: `${fields["RtnCode"]} ${fields["RtnMsg"] ?? ""}`.trim(),
      });
    } catch (err) {
      console.error("ecpay result: record failed", err); // notify will still record it
    }
  }
  return redirect(origin, success ? "success" : "failed");
}

// Some browsers come back with GET (e.g. refresh); just send them to the app.
export function GET(request: Request): Response {
  const origin = process.env["SITE_URL"] || new URL(request.url).origin;
  return Response.redirect(`${origin}/app`, 303);
}
