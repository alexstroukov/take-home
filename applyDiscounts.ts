import discountCalculator from "./discountCalculator.js";

/**
 * A departure is a travel date for a given trip.
 */
export interface Departure {
  tourCode: string;
  departureCode: string;
  departureStartDate: Date;
  departureEndDate: Date;
  originalPrice: number;
  discountedPrice: number;
  capacity: number;
  occupancy: number;
}

/**
 * One conditional discount rule.
 * - If eligibleDepartureCodes is omitted, all departures are eligible.
 * - If provided, only departures whose departureCode is in the list are eligible.
 * - daysBeforeDepartureToApplyDiscount: apply when days until departure is this value or lower
 *   (e.g. 60 = within 60 days of departure; 61 days before → no discount, 60 or fewer → discount).
 */
export interface DiscountConfig {
  minOccupancy?: number;
  maxOccupancy?: number;
  daysBeforeDepartureToApplyDiscount?: number;
  eligibleDepartureCodes?: string[];
  discountPercent: number; // e.g. 10 => 10% off
}

/**
 * Applies conditional discounts from config to departures.
 * When a departure matches multiple configs, the maximum discount is applied (not the sum).
 * "Days before departure" is evaluated against the current date.
 *
 * @param departures - Input list of departures (will not be mutated)
 * @param configs - List of discount rules
 * @returns New list of departures with discountedPrice set
 */
export const applyDiscounts = (
  departures: Departure[],
  configs: DiscountConfig[],
): Departure[] => {
  return departures.map((departure) => ({
    ...departure,
    discountedPrice: discountCalculator.calculateDiscountedPrice(
      departure,
      configs,
    ),
  }));
};
