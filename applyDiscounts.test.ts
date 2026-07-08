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
  it("applies the single biggest matching discount when multiple discounts match", () => {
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
    const configs: DiscountConfig[] = [{ maxOccupancy: 3, discountPercent: 5 }];
    const result = applyDiscounts(departures, configs);
    expect(result).toEqual([{ ...departures[0], discountedPrice: 2500 }]);
  });
  it("applies discounts only to given departures when eligibleDepartureCodes are provided", () => {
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
  it("applies discounts to all departures when eligibleDepartureCodes are not provided", () => {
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
        originalPrice: 2000,
        discountedPrice: 2000,
        capacity: 10,
        occupancy: 1,
      },
    ];

    const result = applyDiscounts(departures, [
      { eligibleDepartureCodes: undefined, discountPercent: 10 },
    ]);

    expect(result).toEqual([
      { ...departures[0], discountedPrice: 900 },
      { ...departures[1], discountedPrice: 1800 },
    ]);
  });
  it("applies discounts to all departures when eligibleDepartureCodes are an empty array", () => {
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
        originalPrice: 2000,
        discountedPrice: 2000,
        capacity: 10,
        occupancy: 1,
      },
    ];

    const result = applyDiscounts(departures, [
      { eligibleDepartureCodes: [], discountPercent: 10 },
    ]);

    expect(result).toEqual([
      { ...departures[0], discountedPrice: 900 },
      { ...departures[1], discountedPrice: 1800 },
    ]);
  });
  it("applies discounts when occupancy is exactly the minimum boundary", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 3,
    };

    const result = applyDiscounts(
      [departure],
      [{ minOccupancy: 3, maxOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 900 }]);
  });
  it("applies discounts when occupancy is exactly the maximum boundary", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 5,
    };

    const result = applyDiscounts(
      [departure],
      [{ minOccupancy: 3, maxOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 900 }]);
  });
  it("applies discounts when occupancy is set to minimum only and occupancy is above the minimum", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 6,
    };

    const result = applyDiscounts(
      [departure],
      [{ minOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 900 }]);
  });
  it("applies discounts when occupancy is set to minimum only and occupancy is at the minimum", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 5,
    };

    const result = applyDiscounts(
      [departure],
      [{ minOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 900 }]);
  });
  it("does not apply discounts when occupancy is set to minimum only and occupancy is below the minimum", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 4,
    };

    const result = applyDiscounts(
      [departure],
      [{ minOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 1000 }]);
  });
  it("applies discounts when occupancy is set to maximum only and occupancy is below the maximum", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 4,
    };

    const result = applyDiscounts(
      [departure],
      [{ maxOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 900 }]);
  });
  it("applies discounts when occupancy is set to maximum only and occupancy is at the maximum", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 5,
    };

    const result = applyDiscounts(
      [departure],
      [{ maxOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 900 }]);
  });
  it("does not apply discounts when occupancy is set to maximum only and occupancy is above the maximum", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 6,
    };

    const result = applyDiscounts(
      [departure],
      [{ maxOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 1000 }]);
  });
  it("does not apply discounts when maximum occupancy is set to 0", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 0,
    };

    const result = applyDiscounts(
      [departure],
      [{ minOccupancy: 0, maxOccupancy: 0, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 1000 }]);
  });
  it("applies discount when eligibleDepartureCodes, occupancy, and daysBeforeDepartureToApplyDiscount conditions match", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-01-01T17:00:00Z")); // Jan 1 in US Eastern

      const departures: Departure[] = [
        {
          tourCode: "EG1",
          departureCode: "MATCH",
          departureStartDate: new Date("2026-01-10"),
          departureEndDate: new Date("2026-01-23"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 2,
        },
        {
          tourCode: "EG1",
          departureCode: "MATCH",
          departureStartDate: new Date("2026-01-10"),
          departureEndDate: new Date("2026-01-23"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 6,
        },
        {
          tourCode: "EG1",
          departureCode: "OTHER",
          departureStartDate: new Date("2026-01-10"),
          departureEndDate: new Date("2026-01-23"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 2,
        },
        {
          tourCode: "EG1",
          departureCode: "MATCH",
          departureStartDate: new Date("2026-01-20"),
          departureEndDate: new Date("2026-02-02"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 2,
        },
        {
          tourCode: "EG1",
          departureCode: "MATCH",
          departureStartDate: new Date("2026-01-10"),
          departureEndDate: new Date("2026-01-23"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 0,
        },
      ];

      const result = applyDiscounts(departures, [
        {
          minOccupancy: 1,
          maxOccupancy: 5,
          daysBeforeDepartureToApplyDiscount: 10,
          eligibleDepartureCodes: ["MATCH"],
          discountPercent: 10,
        },
      ]);

      expect(result).toEqual([
        { ...departures[0], discountedPrice: 900 },
        { ...departures[1], discountedPrice: 1000 },
        { ...departures[2], discountedPrice: 1000 },
        { ...departures[3], discountedPrice: 1000 },
        { ...departures[4], discountedPrice: 1000 },
      ]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("applies discounts to matching departures when occupancy and daysBeforeDepartureToApplyDiscount conditions are provided and eligibleDepartureCodes are omitted in the discount config", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-01-01T17:00:00Z")); // Jan 1 in US Eastern

      const departures: Departure[] = [
        {
          tourCode: "EG1",
          departureCode: "MATCH",
          departureStartDate: new Date("2026-01-10"),
          departureEndDate: new Date("2026-01-23"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 2,
        },
        {
          tourCode: "EG1",
          departureCode: "MATCH",
          departureStartDate: new Date("2026-01-10"),
          departureEndDate: new Date("2026-01-23"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 6,
        },
        {
          tourCode: "EG1",
          departureCode: "MATCH",
          departureStartDate: new Date("2026-01-20"),
          departureEndDate: new Date("2026-02-02"),
          originalPrice: 1000,
          discountedPrice: 1000,
          capacity: 10,
          occupancy: 2,
        },
      ];

      const result = applyDiscounts(departures, [
        {
          minOccupancy: 0,
          maxOccupancy: 5,
          daysBeforeDepartureToApplyDiscount: 10,
          discountPercent: 10,
        },
      ]);

      expect(result).toEqual([
        { ...departures[0], discountedPrice: 900 },
        { ...departures[1], discountedPrice: 1000 },
        { ...departures[2], discountedPrice: 1000 },
      ]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("applies discounts when departure start dates are within daysBeforeDepartureToApplyDiscount", () => {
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

      vi.setSystemTime(new Date("2025-12-18T12:00:00Z")); // 59 days before 2026-02-15
      const result = applyDiscounts(departures, configs);

      expect(result).toEqual([{ ...departures[0], discountedPrice: 900 }]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("applies discounts when departure start dates are on the first eligible day within daysBeforeDepartureToApplyDiscount", () => {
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

      vi.setSystemTime(new Date("2025-12-17T12:00:00Z")); // 60 days before 2026-02-15
      const result = applyDiscounts(departures, configs);

      expect(result).toEqual([{ ...departures[0], discountedPrice: 900 }]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("does not apply discounts when departure start dates are outside daysBeforeDepartureToApplyDiscount", () => {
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

      vi.setSystemTime(new Date("2025-12-16T12:00:00Z")); // 61 days before 2026-02-15
      const result = applyDiscounts(departures, configs);

      expect(result).toEqual([{ ...departures[0], discountedPrice: 1000 }]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("uses the business timezone date when calculating the current day for daysBeforeDepartureToApplyDiscount rules", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-01-02T04:30:00Z")); // Jan 1 in US Eastern

      const departure: Departure = {
        tourCode: "EG1",
        departureCode: "EG1_11JAN2026",
        departureStartDate: new Date("2026-01-11"),
        departureEndDate: new Date("2026-01-24"),
        originalPrice: 1000,
        discountedPrice: 1000,
        capacity: 10,
        occupancy: 1,
      };

      const result = applyDiscounts(
        [departure],
        [{ daysBeforeDepartureToApplyDiscount: 9, discountPercent: 10 }],
      );

      expect(result).toEqual([{ ...departure, discountedPrice: 1000 }]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("does not apply daysBeforeDepartureToApplyDiscount discounts to past departures", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-02-20T12:00:00Z"));

      const departure: Departure = {
        tourCode: "EG1",
        departureCode: "EG1_15FEB2026",
        departureStartDate: new Date("2026-02-15"),
        departureEndDate: new Date("2026-02-28"),
        originalPrice: 1000,
        discountedPrice: 1000,
        capacity: 10,
        occupancy: 1,
      };

      const result = applyDiscounts(
        [departure],
        [{ daysBeforeDepartureToApplyDiscount: 60, discountPercent: 10 }],
      );

      expect(result).toEqual([{ ...departure, discountedPrice: 1000 }]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("evaluates days before departure using calendar days, not exact milliseconds", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-01-02T00:30:00Z"));

      const departure: Departure = {
        tourCode: "EG1",
        departureCode: "EG1_12JAN2026",
        departureStartDate: new Date("2026-01-12"),
        departureEndDate: new Date("2026-01-25"),
        originalPrice: 1000,
        discountedPrice: 1000,
        capacity: 10,
        occupancy: 1,
      };

      const result = applyDiscounts(
        [departure],
        [{ daysBeforeDepartureToApplyDiscount: 9, discountPercent: 10 }],
      );

      expect(result).toEqual([{ ...departure, discountedPrice: 1000 }]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("does not mutate departure objects when a discount is applied", () => {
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

    const result = applyDiscounts(departures, [
      { minOccupancy: 0, maxOccupancy: 5, discountPercent: 10 },
    ]);

    expect(result).not.toBe(departures);
    expect(result).toEqual([{ ...departures[0], discountedPrice: 900 }]);
    expect(departures[0].discountedPrice).toBe(1000);
  });
  it("preserves existing discountedPrice when no config matches", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 2500,
      discountedPrice: 2400,
      capacity: 12,
      occupancy: 10,
    };

    const result = applyDiscounts(
      [departure],
      [{ maxOccupancy: 3, discountPercent: 5 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 2400 }]);
  });
  it("preserves existing discountedPrice when a matching rule would increase it", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 800,
      capacity: 10,
      occupancy: 2,
    };

    const result = applyDiscounts(
      [departure],
      [{ minOccupancy: 0, maxOccupancy: 5, discountPercent: 10 }],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 800 }]);
  });
  it("uses the maximum matching discount regardless of config order", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 1000,
      discountedPrice: 1000,
      capacity: 10,
      occupancy: 2,
    };

    const result = applyDiscounts(
      [departure],
      [
        { minOccupancy: 0, maxOccupancy: 5, discountPercent: 10 },
        { minOccupancy: 0, maxOccupancy: 5, discountPercent: 5 },
      ],
    );

    expect(result).toEqual([{ ...departure, discountedPrice: 900 }]);
  });
  it("rounds fractional discounted cents to the nearest cent", () => {
    const departure: Departure = {
      tourCode: "EG1",
      departureCode: "EG1_15DEC2025",
      departureStartDate: new Date("2026-06-15"),
      departureEndDate: new Date("2026-06-28"),
      originalPrice: 999,
      discountedPrice: 999,
      capacity: 10,
      occupancy: 2,
    };

    const result = applyDiscounts([departure], [{ discountPercent: 7 }]);

    expect(result).toEqual([{ ...departure, discountedPrice: 929 }]);
  });
  it.each([
    ["rounding fractional cents down", 999, 7, 929],
    ["rounding fractional cents up", 1005, 10, 905],
    ["very small price", 99, 10, 89],
    ["large price", 1_000_000, 12.5, 875000],
    ["zero percent discount", 999, 0, 999],
    ["one hundred percent discount", 999, 100, 0],
    ["decimal discount percentage", 200, 12.5, 175],
  ])(
    "calculates discounted prices for %s",
    (_, originalPrice, discountPercent, expectedDiscountedPrice) => {
      const departure: Departure = {
        tourCode: "EG1",
        departureCode: "EG1_15DEC2025",
        departureStartDate: new Date("2026-06-15"),
        departureEndDate: new Date("2026-06-28"),
        originalPrice,
        discountedPrice: originalPrice,
        capacity: 10,
        occupancy: 2,
      };

      const result = applyDiscounts([departure], [{ discountPercent }]);

      expect(result).toEqual([
        { ...departure, discountedPrice: expectedDiscountedPrice },
      ]);
    },
  );
});
