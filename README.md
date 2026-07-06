# Conditional discount generation and pricing

We sell group travel experiences, and each trip has multiple departures — specific travel dates a customer can book. To help fill trips, we run conditional discounts: rules that automatically reduce the price of a departure when certain conditions are met (e.g. low occupancy or the departure date approaching).

Your task is to implement `applyDiscounts`: take the list of departures and a discount config, and produce a new list with discounted prices applied. If a departure matches more than one rule, apply the maximum discount (do not add discounts together).

---

## What's a departure?

A departure represents a travel date for a specific trip. It has:

| Field                 | Description                                     |
|-----------------------|-------------------------------------------------|
| `tourCode`            | Trip identifier (e.g. `EG1`)                    |
| `departureCode`       | Unique departure id (e.g. `EG1_15DEC2025`)      |
| `departureStartDate`  | Start of the trip (ISO date string)             |
| `departureEndDate`    | End of the trip (ISO date string)               |
| `originalPrice`       | Price before any discount                       |
| `discountedPrice`     | Price after applying the best matching discount |
| `capacity`            | Max number of travelers                         |
| `occupancy`           | Current number of travelers booked              |

---

## Discount config

Each rule in the config can have any combination of the following conditions, plus a discount percentage:

- `minOccupancy` / `maxOccupancy` – the departure's occupancy must fall within this range.
- `daysBeforeDepartureToApplyDiscount` – the discount only applies when the departure is within this many days from today. For example, if today is January 1st 2026 and the value is 10, a departure on January 11th 2026 gets the discount but a departure on January 12th 2026 does not.
- `eligibleDepartureCodes` – if provided, only departures with a matching `departureCode` are eligible. If omitted, all departures are eligible.
- `discountPercent` – the percentage to take off `originalPrice` when all conditions are met (e.g. 10 means 10% off).

---

## Tips

- Focus on clarity and correctness. You don't need to optimise for performance; assume at most ~1k entries.
- Document assumptions and decisions in code where helpful.
- Use and extend the existing structure; don't rewrite the boilerplate.
- You can trust that the input data will be valid; there is no need to validate it.
- Think about how you can demonstrate that your solution is correct.

---

## Running the app

Run `npm install` then `npm start`. This reads `sample-departures.json` and `sample-discount-config.json`, calls `applyDiscounts`, and writes `output.json`. Implement the logic in `applyDiscounts` in `applyDiscounts.ts` so that discounts are applied correctly.

## Running the tests

Run `npm test`. The test file describes the expected behaviour; implement `applyDiscounts` so that these tests pass.

## Deliverables

1. Code that implements the discount logic in `applyDiscounts.ts` using the types and structure there.
2. Tests (or another clear way) to show the behaviour is correct.
3. A Loom (max 5 minutes) walking through your code and assumptions. Imagine you're explaining this to a colleague who's unfamiliar with the codebase and the domain — walk them through what the function does, why it works, and any decisions you made along the way.
