import { describe, expect, it } from "vitest";

import { ROUTES, findRoute } from "@/lib/routes";

describe("routes", () => {
  it("offers Taipei → London as a new route", () => {
    const lon = findRoute("TPE-LON");
    expect(lon).toMatchObject({ origin: "TPE", destination: "LON", destinationName: "倫敦", isNew: true });
  });

  it("has unique route ids", () => {
    expect(new Set(ROUTES.map((r) => r.id)).size).toBe(ROUTES.length);
  });
});
