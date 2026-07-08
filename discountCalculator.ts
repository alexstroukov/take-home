import type { Departure, DiscountConfig } from "./applyDiscounts.js";
import { BUSINESS_TIME_ZONE } from "./constants.js";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const BUSINESS_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

class DiscountCalculator {
  public calculateDiscountedPrice(
    departure: Departure,
    configs: DiscountConfig[],
  ): number {
    const bestDiscountPercent = configs
      .filter((config) => this.matchesDiscountConfig(departure, config))
      .reduce<
        number | undefined
      >((memo, next) => (memo === undefined ? next.discountPercent : Math.max(memo, next.discountPercent)), undefined);
    if (bestDiscountPercent === undefined) {
      return departure.discountedPrice;
    }
    const calculatedDiscountedPrice = this.applyDiscountPercent(
      departure.originalPrice,
      bestDiscountPercent,
    );
    return Math.min(departure.discountedPrice, calculatedDiscountedPrice);
  }
  private matchesDiscountConfig(
    departure: Departure,
    config: DiscountConfig,
  ): boolean {
    return (
      this.matchesEligibleDepartureCode(departure, config) &&
      this.matchesOccupancy(departure, config) &&
      this.matchesDaysBeforeDeparture(departure, config)
    );
  }
  private matchesOccupancy(
    departure: Departure,
    config: DiscountConfig,
  ): boolean {
    if (config.maxOccupancy === 0) {
      return false;
    }
    return (
      (config.minOccupancy === undefined ||
        departure.occupancy >= config.minOccupancy) &&
      (config.maxOccupancy === undefined ||
        departure.occupancy <= config.maxOccupancy)
    );
  }
  private matchesEligibleDepartureCode(
    departure: Departure,
    config: DiscountConfig,
  ): boolean {
    return (
      config.eligibleDepartureCodes === undefined ||
      config.eligibleDepartureCodes.length === 0 ||
      config.eligibleDepartureCodes.includes(departure.departureCode)
    );
  }
  private matchesDaysBeforeDeparture(
    departure: Departure,
    config: DiscountConfig,
  ): boolean {
    if (config.daysBeforeDepartureToApplyDiscount === undefined) {
      return true;
    }
    const daysUntilDeparture = this.getCalendarDaysBetween(
      new Date(),
      departure.departureStartDate,
    );
    return (
      daysUntilDeparture >= 0 &&
      daysUntilDeparture <= config.daysBeforeDepartureToApplyDiscount
    );
  }
  private getCalendarDaysBetween(from: Date, to: Date): number {
    return (
      (this.getDateOnlyUtcStart(to) - this.getBusinessDateUtcStart(from)) /
      MILLISECONDS_PER_DAY
    );
  }
  private getBusinessDateUtcStart(date: Date): number {
    const parts = BUSINESS_DATE_FORMATTER.formatToParts(date);
    const year = this.getDatePart(parts, "year");
    const month = this.getDatePart(parts, "month");
    const day = this.getDatePart(parts, "day");
    return Date.UTC(year, month - 1, day);
  }
  private getDateOnlyUtcStart(date: Date): number {
    return Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
    );
  }
  private getDatePart(
    parts: Intl.DateTimeFormatPart[],
    type: Intl.DateTimeFormatPartTypes,
  ): number {
    const part = parts.find((datePart) => datePart.type === type);
    return Number(part?.value);
  }
  private applyDiscountPercent(
    originalPrice: number,
    discountPercent: number,
  ): number {
    const payablePercent = 100 - discountPercent;
    return Math.round((originalPrice * payablePercent) / 100); // round to the nearest cent
  }
}

export default new DiscountCalculator();
