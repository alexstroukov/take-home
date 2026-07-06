import { readFileSync, writeFileSync } from "fs";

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
  // TODO: implement discount logic
  return departures;
};

// -----------------------------------------------------------------------------
// CLI: read / write and main
// -----------------------------------------------------------------------------

const DEPARTURES_PATH = "sample-departures.json";
const CONFIG_PATH = "sample-discount-config.json";
const OUTPUT_PATH = "output.json";

const readDepartures = (path = DEPARTURES_PATH): Departure[] =>
  JSON.parse(readFileSync(path, "utf-8")).map((d: Record<string, unknown>) => ({
    ...d,
    departureStartDate: new Date(d.departureStartDate as string),
    departureEndDate: new Date(d.departureEndDate as string),
  }));

const readConfig = (path = CONFIG_PATH): DiscountConfig[] =>
  JSON.parse(readFileSync(path, "utf-8"));

const writeDepartures = (departures: Departure[], path = OUTPUT_PATH): void => {
  const output = departures.map((d) => ({
    ...d,
    departureStartDate: d.departureStartDate.toISOString().slice(0, 10),
    departureEndDate: d.departureEndDate.toISOString().slice(0, 10),
  }));
  writeFileSync(path, JSON.stringify(output, null, 2));
};

const main = (): void => {
  const departures = readDepartures();
  const config = readConfig();
  const result = applyDiscounts(departures, config);
  writeDepartures(result);
  console.log(`Wrote ${result.length} departures to ${OUTPUT_PATH}`);
};

main();
