// POST /api/ecpay/notify — ECPay server-to-server notifications.
// Used as both ReturnURL (first charge) and PeriodReturnURL (each later monthly charge).
// Must answer the exact text "1|OK" once the message is received and verified.
import { ecpayConfig, isUuid, readForm, recordPayment, verifyCheckMac } from "../_lib/ecpay.js";

const text = (status: number, body: string) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

export async function POST(request: Request): Promise<Response> {
  const fields = await readForm(request);
  const cfg = ecpayConfig();
  if (!verifyCheckMac(fields, cfg)) return text(400, "0|CheckMacValue error");

  const userId = fields["CustomField1"] || "";
  if (!isUuid(userId)) return text(200, "1|OK"); // not one of ours; acknowledge so ECPay stops retrying

  const success = fields["RtnCode"] === "1";
  const amount = Number(fields["TradeAmt"] || fields["Amount"] || fields["PeriodAmount"] || 0);
  const times = fields["TotalSuccessTimes"] ? Number(fields["TotalSuccessTimes"]) : null;
  try {
    await recordPayment({
      userId,
      merchantTradeNo: fields["MerchantTradeNo"] || "",
      ecpayTradeNo: fields["TradeNo"] || fields["gwsr"] || null,
      amount,
      success,
      message: `${fields["RtnCode"]} ${fields["RtnMsg"] ?? ""}`.trim(),
      successTimes: times,
    });
  } catch (err) {
    console.error("ecpay notify: record failed", err);
    return text(500, "0|record failed"); // ECPay will retry
  }
  return text(200, "1|OK");
}
