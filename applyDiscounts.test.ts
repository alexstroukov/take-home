import { describe, it, expect, vi } from "vitest";
import {
  applyDiscounts,
  type Departure,
  type DiscountConfig,
} from "./applyDiscounts.js";

describe("applyDiscounts", () => {
  it("returns a new array and does not mutate input when no discount config is provided", () => {
    const departures: Departure[] = [
      {
        tourCode: "EG1",
        departureCode: "EG1_15DEC2025",
        departureStartDate: new Date("2025-12-15"),
        departureEndDate: new Date("2025-12-28"),
        originalPrice: 1000,
        discountedPrice: 1000,
        capacity: 10,
        occupancy: 0,
      },
    ];
    const configs: DiscountConfig[] = [];
    const result = applyDiscounts(departures, configs);
    expect(result).not.toBe(departures);
    expect(result).toEqual(departures);
    expect(departures[0].discountedPrice).toBe(1000);
  });

  it("applies maximum matching discount when multiple configs match", () => {
    const departures: Departure[] = [
      {
        tourCode: "EG1",
        departureCode: "EG1_15DEC2025",
        departureStartDate: new Date("2026-06-15"),
        departureEndDate: new Date("2026-06-28"),
        originalPrice: 1000,
        discountedPrice: 1000,
        capacity: 10,
        occupancy: 2,
      },
    ];
    const configs: DiscountConfig[] = [
      { minOccupancy: 0, maxOccupancy: 5, discountPercent: 5 },
      { minOccupancy: 0, maxOccupancy: 5, discountPercent: 10 },
    ];
    const result = applyDiscounts(departures, configs);
    expect(result).toEqual([{ ...departures[0], discountedPrice: 900 }]); // 10% off, not 15%
  });

  it("leaves discountedPrice unchanged when no config matches", () => {
    const departures: Departure[] = [
      {
        tourCode: "EG1",
        departureCode: "EG1_15DEC2025",
        departureStartDate: new Date("2025-12-15"),
        departureEndDate: new Date("2025-12-28"),
        originalPrice: 2500,
        discountedPrice: 2500,
        capacity: 12,
        occupancy: 10,
      },
    ];
    const configs: DiscountConfig[] = [
      { maxOccupancy: 3, discountPercent: 5 },
    ];
    const result = applyDiscounts(departures, configs);
    expect(result).toEqual([{ ...departures[0], discountedPrice: 2500 }]);
  });

  it("respects eligibleDepartureCodes when provided", () => {
    const departures: Departure[] = [
      {
        tourCode: "EG1",
        departureCode: "EG1_15DEC2025",
        departureStartDate: new Date("2026-06-15"),
        departureEndDate: new Date("2026-06-28"),
        originalPrice: 1000,
        discountedPrice: 1000,
        capacity: 10,
        occupancy: 1,
      },
      {
        tourCode: "JP2",
        departureCode: "JP2_10JAN2026",
        departureStartDate: new Date("2026-06-10"),
        departureEndDate: new Date("2026-06-24"),
        originalPrice: 1000,
        discountedPrice: 1000,
        capacity: 10,
        occupancy: 1,
      },
    ];
    const configs: DiscountConfig[] = [
      { eligibleDepartureCodes: ["EG1_15DEC2025"], discountPercent: 10 },
    ];
    const result = applyDiscounts(departures, configs);
    expect(result).toEqual([
      { ...departures[0], discountedPrice: 900 },
      { ...departures[1], discountedPrice: 1000 },
    ]);
  });

  it("applies 15% to all departures at 0 occupancy that are at 120 days before departure", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-02-15T12:00:00Z")); // 120 days before 2026-06-15, 121 before 2026-06-16
      const departures: Departure[] = [
        {
          tourCode: "EG1",
          departureCode: "EG1_15JUN2026",
          departureStartDate: new Date("2026-06-15"),
          departureEndDate: new Date("2026-06-28"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 0,
        },
        {
          tourCode: "JP2",
          departureCode: "JP2_16JUN2026",
          departureStartDate: new Date("2026-06-16"),
          departureEndDate: new Date("2026-06-30"),
          originalPrice: 2000,
          discountedPrice: 2000,
          capacity: 10,
          occupancy: 0,
        },
      ];
      const configs: DiscountConfig[] = [
        {
          minOccupancy: 0,
          maxOccupancy: 0,
          daysBeforeDepartureToApplyDiscount: 120,
          discountPercent: 15,
        },
      ];
      const result = applyDiscounts(departures, configs);
      expect(result).toEqual([
        { ...departures[0], discountedPrice: 850 }, // 120 days away → 15% off
        { ...departures[1], discountedPrice: 2000 }, // 121 days away → no discount
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("respects daysBeforeDepartureToApplyDiscount", () => {
    vi.useFakeTimers();
    try {
      const departures: Departure[] = [
        {
          tourCode: "EG1",
          departureCode: "EG1_15DEC2025",
          departureStartDate: new Date("2026-02-15"),
          departureEndDate: new Date("2026-02-28"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 1,
        },
      ];
      const configs: DiscountConfig[] = [
        { daysBeforeDepartureToApplyDiscount: 60, discountPercent: 10 },
      ];

      // Apply when days until departure <= 60 (at that or lower). 61 days before → no discount
      vi.setSystemTime(new Date("2025-12-16T12:00:00Z")); // 61 days before 2026-02-15
      const sixtyOneDaysBefore = applyDiscounts(departures, configs);
      expect(sixtyOneDaysBefore).toEqual([{ ...departures[0], discountedPrice: 1000 }]);

      // 60 days before → 10% discount
      vi.setSystemTime(new Date("2025-12-17T12:00:00Z")); // 60 days before 2026-02-15
      const sixtyDaysBefore = applyDiscounts(departures, configs);
      expect(sixtyDaysBefore).toEqual([{ ...departures[0], discountedPrice: 900 }]);
    } finally {
      vi.useRealTimers();
    }
  });
});
