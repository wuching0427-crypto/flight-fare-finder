import { describe, expect, it } from "vitest";
import { rankRoutes } from "@/lib/search-history";

describe("rankRoutes", () => {
  it("counts routes, drops invalid ones and sorts by count", () => {
    const rows = [
      { from_code: "TPE", to_code: "NRT" },
      { from_code: "TPE", to_code: "KIX" },
      { from_code: "TPE", to_code: "NRT" },
      { from_code: "TPE", to_code: "TPE" },
      { from_code: "XXX", to_code: "NRT" },
    ];
    expect(rankRoutes(rows, 5)).toEqual([
      { from: "TPE", to: "NRT", count: 2 },
      { from: "TPE", to: "KIX", count: 1 },
    ]);
    expect(rankRoutes(rows, 1)).toHaveLength(1);
  });
});
