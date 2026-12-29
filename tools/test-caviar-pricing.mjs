// Caviar calculator rules. Run from the repo root:
//   TZ=America/Los_Angeles node --test tools/test-caviar-pricing.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { estimate, isWeekend } from "../caviar-pricing.js";

const rows = [
  // 500g, 250g, serving, display, staff, weekend, guests, subtotal, 15%, total
  [1, 0, "small", false, 3, false, 100, 1675, 0, 1675],
  [1, 0, "generous", false, 5, false, 50, 2125, 0, 2125],
  [1, 0, "tasting", true, 5, false, 25, 2525, 0, 2525],
  [0, 1, "small", false, 3, false, 50, 1275, 0, 1275],
  [0, 1, "generous", true, 3, true, 25, 1675, 251.25, 1926.25],
  [0, 1, "tasting", true, 3, false, 12, 1675, 0, 1675],
  [1, 0, "small", false, 3, true, 100, 1675, 251.25, 1926.25],
  [2, 1, "small", true, 7, true, 250, 4575, 686.25, 5261.25],
  [0, 2, "generous", false, 5, false, 50, 2325, 0, 2325],
];
for (const [g500, g250, serving, display, staff, weekend, guests, sub, add, total] of rows)
  test(`${g500}x500g ${g250}x250g ${serving} display=${display} staff=${staff} weekend=${weekend}`, () => {
    const e = estimate({ g500, g250, serving, display, staff, weekend });
    assert.deepEqual([e.guests, e.subtotalCents, e.weekendCents, e.totalCents], [guests, sub * 100, add * 100, total * 100]);
  });

for (const [date, want] of [["2027-01-29", false], ["2027-01-30", true], ["2027-01-31", true], ["2027-02-01", false]])
  test(`${date} weekend=${want}`, () => assert.equal(isWeekend(date), want));

const base = { g500: 1, g250: 0, serving: "small", staff: 3 };
test("staff below 3 becomes 3", () => {
  for (const staff of [2, 0, -4, "", NaN]) assert.equal(estimate({ ...base, staff }).staff, 3);
});
test("no caviar is invalid", () => assert.equal(estimate({ ...base, g500: 0 }).valid, false));
test("a weekday date overrides the weekend toggle", () =>
  assert.equal(estimate({ ...base, weekend: true, date: "2027-02-01" }).weekendCents, 0));
test("outside San Diego flags travel without changing the number", () => {
  const home = estimate({ ...base, inSanDiego: true }), away = estimate({ ...base, inSanDiego: false });
  assert.equal(away.travelFeeApplies, true);
  assert.equal(home.travelFeeApplies, false);
  assert.equal(away.totalCents, home.totalCents);
});
