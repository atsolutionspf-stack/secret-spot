import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isChristmas } from "./christmas";
import { slotsForDate } from "./hours";

describe("Christmas 2026/27 schedule", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("offers no bookings on closed holidays", () => {
    for (const d of ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]) expect(slotsForDate(d)).toEqual([]);
    for (const d of ["2026-12-26", "2026-12-27", "2027-01-02", "2027-01-03", "2027-01-07"]) expect(slotsForDate(d).length).toBeGreaterThan(0);
  });

  it("ends the campaign when 7 January starts in Madrid", () => {
    vi.setSystemTime(new Date("2027-01-06T22:59:00Z"));
    expect(isChristmas()).toBe(true);
    vi.setSystemTime(new Date("2027-01-06T23:00:00Z"));
    expect(isChristmas()).toBe(false);
  });
});

describe("orders on holiday closures", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("stops accepting orders even when the weekly schedule is open", async () => {
    const { fetchOrderConfig } = await import("@/features/orders/orderService");
    const body = { mode: "supabase", accepting: true, reason: null, pickup_slots: ["20:00"], prep_minutes: 20 };
    vi.stubGlobal("fetch", async () => Response.json(body));
    vi.setSystemTime(new Date("2026-12-24T18:30:00Z"));
    expect(await fetchOrderConfig()).toMatchObject({ accepting: false, reason: "closed", pickup_slots: [] });
    vi.setSystemTime(new Date("2026-12-25T23:30:00Z")); // 26 Dec 00:30 in Madrid: tail of the 25th
    expect((await fetchOrderConfig()).accepting).toBe(false);
    vi.setSystemTime(new Date("2026-12-26T18:30:00Z"));
    expect((await fetchOrderConfig()).accepting).toBe(true);
  });
});
