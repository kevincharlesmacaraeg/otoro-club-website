/* Caviar project calculator: /caviar/calculator (Dec 29 2026).
   Prices, counts and limits live in /caviar-pricing.js; this file only draws them.
   The estimate goes out as an email link, like every other inquiry on the site. */
import { CONFIG, estimate } from "/caviar-pricing.js";

const MAIL = "reservations@otoroclub.com";
const $ = (id) => document.getElementById(id);
const form = $("cq"), sum = $("cqSum"), bar = $("cqBar");
const pick = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value;
const setText = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };

const money = (cents) => "$" + (cents / 100).toLocaleString("en-US", cents % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (n) => words[n] || String(n);
const percent = Math.round(CONFIG.weekendRate * 100) + "%";
const { g500, g250 } = CONFIG.tins;

/* ---------- Fill the page from CONFIG ---------- */
const copy = {
  "display.price": money(CONFIG.displayCents),
  "staff.hint": `${money(CONFIG.staffCents)} per team member. Minimum of ${word(CONFIG.staffMin)}.`,
  "weekend.hint": `Weekend events add ${percent}.`,
};
for (const [k, t] of Object.entries(CONFIG.tins)) Object.assign(copy, { [k + ".label"]: t.label, [k + ".price"]: money(t.priceCents), [k + ".note"]: t.note || "" });
for (const [k, s] of Object.entries(CONFIG.servings)) Object.assign(copy, { [k + ".grams"]: s.grams + "g", [k + ".label"]: s.label });
for (const [k, n] of Object.entries(CONFIG.staffTiers)) Object.assign(copy, { [k + ".staff"]: n + " staff", [k + ".price"]: money(n * CONFIG.staffCents) });
form.querySelectorAll("[data-c]").forEach((el) => { el.textContent = copy[el.dataset.c]; });
form.querySelectorAll("[data-label]").forEach((el) => {
  el.setAttribute("aria-label", el.dataset.label.replace(/\{(\w+)\}/g, (_, k) => CONFIG.tins[k].label));
});

/* ---------- Number steppers ---------- */
const limits = { cq500: [0, CONFIG.maxPerSize, 1], cq250: [0, CONFIG.maxPerSize, 0], cqStaff: [CONFIG.staffMin, CONFIG.staffMax, CONFIG.staffTiers.light] };
const read = (id) => {
  const [lo, hi] = limits[id];
  return Math.min(hi, Math.max(lo, Math.trunc(Number($(id).value)) || 0));
};
for (const [id, [lo, hi, start]] of Object.entries(limits)) {
  const input = $(id);
  Object.assign(input, { min: lo, max: hi, value: start });
  input.closest("[data-stepper]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-by]");
    if (!b) return;
    input.value = Math.min(hi, Math.max(lo, read(id) + Number(b.dataset.by)));
    update();
  });
  // Typing is left alone until the field is done, so "12" can pass through "1".
  input.addEventListener("change", () => { input.value = read(id); update(); });
}

/* ---------- Date ---------- */
const now = new Date();
$("cqDate").min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
const longDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", year: "numeric", month: "long", day: "numeric" });
};
let dayChoice = "weekday"; // the client's own choice, restored when the date is cleared

/* ---------- Draw ---------- */
let current = null, liveTimer;

function state() {
  const past = $("cqDate").validity.rangeUnderflow;
  const sd = pick("sd");
  return {
    g500: read("cq500"), g250: read("cq250"), serving: pick("serving"), display: $("cqDisplay").checked,
    staff: read("cqStaff"), date: past ? "" : $("cqDate").value, past, weekend: dayChoice === "weekend",
    inSanDiego: sd ? sd === "yes" : undefined,
  };
}

// The same lines feed the summary panel, the email and the copied text.
function priceLines(s, e) {
  const sizes = [[s.g500, g500], [s.g250, g250]].filter(([n]) => n).map(([n, t]) => `${n} × ${t.label}`).join(", ");
  return [
    ["Caviar", sizes, money(e.caviarCents)],
    s.display && ["Tasting display", "", money(e.displayCents)],
    ["Service team", `${e.staff} × ${money(CONFIG.staffCents)}`, money(e.staffCents)],
    e.weekend && ["Weekend event", percent, money(e.weekendCents)],
    ["Custom branding", "", "Included"],
    e.travelFeeApplies && ["Travel fee", "", "Quoted separately"],
  ].filter(Boolean);
}
const totalLabel = (e) => (e.travelFeeApplies ? "Estimated total before travel" : "Estimated total");

function update() {
  const s = state(), e = estimate(s);
  current = { s, e };

  // Steps
  for (const id of Object.keys(limits)) {
    const [lo, hi] = limits[id], v = read(id), box = $(id).closest("[data-stepper]");
    // aria-disabled, not disabled: a button that disables itself would drop keyboard focus.
    box.querySelector('[data-by="-1"]').setAttribute("aria-disabled", v <= lo);
    box.querySelector('[data-by="1"]').setAttribute("aria-disabled", v >= hi);
  }
  form.querySelectorAll("[data-guests]").forEach((el) => {
    el.textContent = e.valid ? `Serves up to ${estimate({ ...s, serving: el.dataset.guests }).guests.toLocaleString("en-US")} guests` : "";
  });
  form.querySelectorAll('input[name="tier"]').forEach((r) => { r.checked = CONFIG.staffTiers[r.value] === e.staff; });
  const pairs = Math.round(g500.grams / g250.grams), saving = pairs * g250.priceCents - g500.priceCents;
  setText("cqSwap", s.g250 >= pairs && saving > 0 ? `One ${g500.label} is the same amount as ${word(pairs)} ${g250.label}, for ${money(saving)} less.` : "");
  const spare = e.grams - e.guests * CONFIG.servings[s.serving].grams;
  setText("cqSpare", e.valid && spare ? `Serves ${e.guests}, with ${spare}g to spare.` : "");
  $("cqRec").hidden = s.serving !== "tasting";

  form.querySelectorAll('input[name="day"]').forEach((r) => {
    r.disabled = Boolean(s.date);
    r.checked = (r.value === "weekend") === e.weekend;
  });
  setText("cqDateMsg", s.past ? "That date has passed. Choose a later one."
    : s.date ? `${longDate(s.date)}. ${e.weekend ? `Weekend, ${percent} added.` : "Weekday rate."}` : "");
  setText("cqTravel", e.travelFeeApplies ? "A travel fee applies. We'll confirm it with your quote." : "");

  // Summary
  $("cqEmpty").hidden = e.valid;
  $("cqFull").hidden = !e.valid;
  $("cqSend").disabled = $("cqCopy").disabled = !e.valid;
  setText("cqCopied", "");
  const guests = e.guests.toLocaleString("en-US"), total = money(e.totalCents);
  setText("cqGuests", guests);
  setText("cqTotal", total);
  form.querySelector("[data-total-label]").textContent = totalLabel(e);
  $("cqLines").replaceChildren(...[...priceLines(s, e), [totalLabel(e), "", total]].map(([name, detail, amount]) => {
    const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = name;
    if (detail) { const d = document.createElement("span"); d.textContent = detail; dt.append(" ", d); }
    dd.textContent = amount;
    row.append(dt, dd);
    return row;
  }));
  setText("cqPer", e.valid ? `About ${money(e.perGuestCents)} per guest` : "");
  setText("cqBarGuests", e.valid ? guests : "0");
  setText("cqBarTotal", e.valid ? total : "–");
  setText("cqBarLabel", e.travelFeeApplies ? "Before travel" : "Estimate");

  // One calm announcement, after the changes settle.
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => setText("cqLive", e.valid ? `Serves up to ${guests} guests. ${totalLabel(e)}: ${total}.` : $("cqEmpty").textContent), 600);
}

/* ---------- Email and copy ---------- */
function message() {
  const { s, e } = current, serving = CONFIG.servings[s.serving];
  const field = (id) => $(id).value.trim();
  const org = field("cqOrg");
  const body = [
    `Organization: ${org}`,
    `Name: ${field("cqName")}`,
    `Email: ${field("cqEmail")}`,
    `Venue or city: ${field("cqVenue")}`,
    `Event date: ${s.date ? longDate(s.date) : "Not set"} (${e.weekend ? "weekend" : "weekday"})`,
    `In San Diego County: ${s.inSanDiego === undefined ? "Not answered" : s.inSanDiego ? "Yes" : "No"}`,
    "",
    `Serving: ${serving.grams}g per guest, ${serving.label.toLowerCase()}`,
    `Serves up to: ${e.guests.toLocaleString("en-US")} guests (${e.grams.toLocaleString("en-US")}g)`,
    `Tasting display: ${s.display ? "Yes" : "No"}`,
    "",
    ...priceLines(s, e).map(([name, detail, amount]) => `${name}${detail ? ` (${detail})` : ""}: ${amount}`),
    `${totalLabel(e)}: ${money(e.totalCents)}`,
    `Per guest: about ${money(e.perGuestCents)}`,
    "",
    "This is an estimate, not a final quote.",
  ];
  return { subject: "Caviar service estimate" + (org ? ": " + org : ""), body };
}

$("cqSend").addEventListener("click", () => {
  const m = message();
  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body.join("\r\n"))}`;
});

$("cqCopy").addEventListener("click", async () => {
  const m = message(), text = [`To: ${MAIL}`, `Subject: ${m.subject}`, "", ...m.body].join("\n");
  let ok = true;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.cssText = "position:fixed;opacity:0";
    sum.append(t);
    t.select();
    ok = document.execCommand("copy");
    t.remove();
    $("cqCopy").focus();
  }
  setText("cqCopied", ok ? `Copied. Paste it into an email to ${MAIL}.` : `We couldn't copy it. Please write to ${MAIL}.`);
});

/* ---------- Events ---------- */
form.addEventListener("submit", (e) => e.preventDefault());
form.addEventListener("input", (e) => {
  if (e.target.name === "tier") $("cqStaff").value = CONFIG.staffTiers[e.target.value];
  if (e.target.name === "day") dayChoice = e.target.value;
  update();
});

/* ---------- Phones and tablets: fixed bar, and the summary as a sheet ---------- */
const small = matchMedia("(max-width: 960px)");
let sheet = false, held = [];

function openSheet() {
  if (sheet || !small.matches) return;
  sheet = true;
  sum.classList.add("is-sheet");
  sum.setAttribute("role", "dialog");
  sum.setAttribute("aria-modal", "true");
  document.body.classList.add("cq-sheet-on");
  // Everything outside the sheet is out of reach while it is open.
  for (let el = sum; el !== document.body; el = el.parentElement)
    for (const sib of el.parentElement.children)
      if (sib !== el && !sib.inert && sib.id !== "cqLive") { sib.inert = true; held.push(sib); }
  $("cqClose").focus();
  syncBar();
}
function closeSheet(refocus = true) {
  if (!sheet) return;
  sheet = false;
  sum.classList.remove("is-sheet");
  sum.removeAttribute("role");
  sum.removeAttribute("aria-modal");
  document.body.classList.remove("cq-sheet-on");
  held.forEach((el) => { el.inert = false; });
  held = [];
  syncBar();
  if (refocus) bar.focus({ preventScroll: true });
}
let stepsIn = false, sumIn = false;
function syncBar() {
  const on = small.matches && stepsIn && !sumIn && !sheet;
  bar.classList.toggle("is-on", on);
  document.body.classList.toggle("bld-bar-on", on);
}
new IntersectionObserver((es) => { stepsIn = es.at(-1).isIntersecting; syncBar(); }).observe($("cqSteps"));
new IntersectionObserver((es) => { if (!sheet) { sumIn = es.at(-1).isIntersecting; syncBar(); } }, { threshold: 0.15 }).observe(sum);
bar.addEventListener("click", openSheet);
$("cqClose").addEventListener("click", () => closeSheet());
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
small.addEventListener("change", () => { closeSheet(false); syncBar(); });

update();
