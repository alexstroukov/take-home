# Solution

## Assumptions

- `daysBeforeDepartureToApplyDiscount` uses calendar days, not exact millisecond differences.
  - With the absence of departure locations or timezones, I have decided to use a configured business timezone to determine the current calendar date rather than UTC. e.g. `when the departure is within this many days from today` means today is taken from the current time in the business timezone.
  - The daysBeforeDepartureToApplyDiscount threshold is inclusive: exactly `N` days before departure qualifies.
- Missing `minOccupancy` or `maxOccupancy` means that side of the range is uncapped.
- `maxOccupancy: 0` disables the discount config.
- If `eligibleDepartureCodes` is omitted or provided as an empty array, all departures are eligible for that rule.
- Prices are represented as integer minor units, such as cents or pence.
  - If prices were decimal, I would use a decimal library and convert the decimal prices to cents before discount logic runs. For example:

  ```ts
  import Big from "big.js";

  const toCents = (decimalPrice: string): number =>
    Number(new Big(decimalPrice).times(100).round(0).toString());

  const applyDiscountToDecimalPrice = (
    decimalPrice: string,
    discountPercent: string,
  ): number => {
    const priceInCents = new Big(decimalPrice).times(100);
    const payablePercent = new Big(100).minus(discountPercent);

    return Number(
      priceInCents.times(payablePercent).div(100).round(0).toString(),
    );
  };

  applyDiscountToDecimalPrice("999.00", "7"); // 92907 cents
  ```

- If a percentage calculation produces a fractional minor unit, the result is rounded to the nearest minor unit. For example, `999` cents with `7%` off becomes `929` cents rather than `929.07`.
- If no discount rule matches, the existing `discountedPrice` is preserved rather than replaced with non discounted price.
- If a discount rule matches but would produce a higher price than the existing `discountedPrice`, the existing lower `discountedPrice` is preserved so the customer-facing price does not get worse.
- Duplicate departure codes in the sample data are treated as unintentional data noise.
- I considered making eligibleDepartureCodes bypass the occupancy / daysBeforeDepartureToApplyDiscount because presumably eligibleDepartureCodes is a way to provide targeted discounts to specific departures and should just work. But decided not to because the wording in the readme explicitly called out `when all conditions are met.

## Implementation

The implementation is split into three files:

- `applyDiscounts.ts` owns the public `Departure` and `DiscountConfig` types and the list-level `applyDiscounts` function.
- `discountCalculator.ts` owns the rule-matching and price calculation logic.
- `index.ts` owns the CLI flow: read sample JSON, parse dates, call `applyDiscounts`, and write `output.json`.

## Testing

The test suite covers:

- testing that returned array and departure objects are not mutated
- variations of min/max occupancy conditions
  - disabled `maxOccupancy: 0` rules
  - undefined min / max occupancy means the discount config is uncapped
  - variations of min set / max unset or max set and min unset
- variations of daysBeforeDepartureToApplyDiscount rules
  - daysBeforeDepartureToApplyDiscount === today
  - daysBeforeDepartureToApplyDiscount < today
  - daysBeforeDepartureToApplyDiscount > today
- variations of eligibleDepartureCodes including and excluding departure codes
- requiring all configured conditions to match
- applying the biggest matching discount
- preserving `discountedPrice` when no rule matches
- preserving a lower existing `discountedPrice` when a matching rule would increase it
- US Eastern business-date calculation
- calendar-day date math
- excluding past departures
- rounding fractional minor-unit results to the nearest minor unit
- ensuring config order does not affect the maximum discount
