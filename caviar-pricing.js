// Single source of truth for prices and rules. All money is in cents.
export const CONFIG = {
  tins: {
    g500: { label: "500g", grams: 500, priceCents: 100000 },
    g250: { label: "250g", grams: 250, priceCents: 60000, note: "Five 50g tins" },
  },
  maxPerSize: 10,
  servings: {
    small: { grams: 5, label: "Small bump" },
    generous: { grams: 10, label: "Generous bump" },
    tasting: { grams: 20, label: "Bumps and tasting display" },
  },
  displayCents: 40000,
  staffCents: 22500,
  staffMin: 3,
  staffMax: 20,
  staffTiers: { light: 3, core: 5, speed: 7 },
  weekendRate: 0.15,
  weekendDays: [0, 6], // Sunday, Saturday
};

// Takes "YYYY-MM-DD". Never use new Date("YYYY-MM-DD").getDay():
// it parses as UTC, so a Saturday reads as Friday in California.
export function isWeekend(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return CONFIG.weekendDays.includes(new Date(Date.UTC(y, m - 1, d)).getUTCDay());
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.trunc(Number(n)) || 0));

// { g500, g250, serving, display, staff, date, weekend, inSanDiego }
// date wins over the weekend toggle when both are present.
export function estimate(input) {
  const c = CONFIG;
  const g500 = clamp(input.g500, 0, c.maxPerSize);
  const g250 = clamp(input.g250, 0, c.maxPerSize);
  const staff = clamp(input.staff, c.staffMin, c.staffMax);
  const serving = c.servings[input.serving];
  if (!serving) throw new Error("Unknown serving: " + input.serving);

  const grams = g500 * c.tins.g500.grams + g250 * c.tins.g250.grams;
  const guests = Math.floor(grams / serving.grams); // always round down
  const caviarCents = g500 * c.tins.g500.priceCents + g250 * c.tins.g250.priceCents;
  const displayCents = input.display ? c.displayCents : 0;
  const staffCents = staff * c.staffCents;
  const subtotalCents = caviarCents + displayCents + staffCents;
  const weekend = input.date ? isWeekend(input.date) : Boolean(input.weekend);
  const weekendCents = weekend ? Math.round(subtotalCents * c.weekendRate) : 0;
  const totalCents = subtotalCents + weekendCents;

  return {
    valid: grams > 0, grams, guests, staff, weekend,
    caviarCents, displayCents, staffCents, subtotalCents, weekendCents, totalCents,
    perGuestCents: guests ? Math.round(totalCents / guests) : null,
    travelFeeApplies: input.inSanDiego === false, // amount is quoted, never computed
  };
}
