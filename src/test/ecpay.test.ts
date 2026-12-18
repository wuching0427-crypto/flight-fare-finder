import { describe, expect, it } from "vitest";

import {
  checkMacValue,
  ecpayConfig,
  newMerchantTradeNo,
  taipeiDateTime,
  verifyCheckMac,
} from "../../api/_lib/ecpay";

describe("ECPay CheckMacValue", () => {
  it("matches ECPay's worked example (developers.ecpay.com.tw/?p=2902)", () => {
    const params = {
      TradeDesc: "促銷方案",
      PaymentType: "aio",
      MerchantTradeDate: "2023/03/12 15:30:23",
      MerchantTradeNo: "ecpay20230312153023",
      MerchantID: "3002607",
      ReturnURL: "https://www.ecpay.com.tw/receive.php",
      ItemName: "Apple iphone 15",
      TotalAmount: 30000,
      ChoosePayment: "ALL",
      EncryptType: 1,
    };
    expect(checkMacValue(params, "pwFHCqoQZGmho4w6", "EkRm7iFT261dpevs")).toBe(
      "6C51C9E6888DE861FD62FB1DD17029FC742634498FD813DC43D4243B5685B840",
    );
  });

  it("verifies a signed notification and rejects a tampered one", () => {
    const cfg = ecpayConfig({});
    const fields: Record<string, string> = {
      MerchantID: cfg.merchantId,
      MerchantTradeNo: "FPNTEST1",
      RtnCode: "1",
      RtnMsg: "交易成功",
      CustomField1: "8c1f0a3e-1111-4222-8333-944455556666",
    };
    fields["CheckMacValue"] = checkMacValue(fields, cfg.hashKey, cfg.hashIv);
    expect(verifyCheckMac(fields, cfg)).toBe(true);
    expect(verifyCheckMac({ ...fields, RtnCode: "0" }, cfg)).toBe(false);
  });

  it("formats trade numbers and dates the way ECPay requires", () => {
    const no = newMerchantTradeNo();
    expect(no).toMatch(/^[A-Z0-9]{1,20}$/);
    expect(taipeiDateTime(new Date("2026-12-18T16:05:09Z"))).toBe("2026/12/19 00:05:09");
  });
});
