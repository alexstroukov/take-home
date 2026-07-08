import { readFileSync, writeFileSync } from "fs";
import { applyDiscounts, type Departure, type DiscountConfig } from "./applyDiscounts.js";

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
