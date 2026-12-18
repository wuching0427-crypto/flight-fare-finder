import { describe, expect, it } from "vitest";
import { searchFlights, sortFlights, formatClock, dayOffset, formatDuration } from "@/lib/flights";

describe("flights", () => {
  const flights = searchFlights("TPE", "NRT", "2026-12-25");

  it("returns the same results for the same search", () => {
    expect(flights.length).toBeGreaterThan(0);
    expect(searchFlights("TPE", "NRT", "2026-12-25")).toEqual(flights);
  });

  it("returns nothing when origin equals destination", () => {
    expect(searchFlights("TPE", "TPE", "2026-12-25")).toEqual([]);
  });

  it("sorts by price, departure time and duration ascending", () => {
    const asc = (xs: number[]) => xs.every((x, i) => i === 0 || (xs[i - 1] ?? 0) <= x);
    expect(asc(sortFlights(flights, "price").map((f) => f.price))).toBe(true);
    expect(asc(sortFlights(flights, "depart").map((f) => f.departMinutes))).toBe(true);
    expect(asc(sortFlights(flights, "duration").map((f) => f.durationMinutes))).toBe(true);
  });

  it("formats times and durations", () => {
    expect(formatClock(1500)).toBe("01:00");
    expect(dayOffset(1500)).toBe(1);
    expect(formatDuration(200)).toBe("3 小時 20 分");
  });
});
