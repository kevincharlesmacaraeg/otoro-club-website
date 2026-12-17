/* Build your ceremony — catering page app (Dec 16 2026).
   Servings = usable yield / portion. Whole-fish yield ~45% of round weight.
   Main course ~8 oz a guest across the courses and handroll bar; appetizer ~4 oz.
   Calibrated to the Ceremony Menu PDF (bluefin main ≈ 80–120, bigeye main ≈ 50–80).
   Length = 40-minute cutting + service time; service scales with servings and
   divides by the number of chefs. All figures are estimates. */
(function () {
  const form = document.getElementById("builder");
  if (!form) return;
  const FISH = { bluefin: { name: "Bluefin", lb: [110, 130] }, bigeye: { name: "Bigeye", lb: [60, 80] } };
  const OZ = { main: 8, appetizer: 4 };
  const MIN_PER_SERVING = { main: 4, appetizer: 1.5 }; // chef-minutes per guest
  const YIELD = 0.45, CUT = 40;
  const $ = (id) => document.getElementById(id);
  const val = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
  const all = (n) => [...form.querySelectorAll(`input[name="${n}"]:checked`)].map((i) => i.value);
  const round10 = (x) => Math.round(x / 10) * 10;
  const fmtLen = (m) => { m = Math.round(m / 15) * 15; const h = Math.floor(m / 60), r = m % 60; return "About " + (h ? h + " hr" : "") + (h && r ? " " : "") + (r ? r + " min" : ""); };

  function update() {
    const format = val("format"), fish = FISH[val("fish")], chefs = +val("kitchen");
    const serv = fish.lb.map((lb) => round10((lb * YIELD * 16) / OZ[format]));
    const mid = (serv[0] + serv[1]) / 2;
    const len = CUT + (mid * MIN_PER_SERVING[format]) / chefs;
    const chef = val("chef");
    $("bldChef").textContent = chef;
    const adds = all("addon"), go = all("togo");
    $("bldServ").textContent = serv[0] + "–" + serv[1];
    $("bldFormat").textContent = format === "main" ? "Main course" : "Appetizer";
    $("bldFish").textContent = fish.name + ", " + fish.lb[0] + "–" + fish.lb[1] + " lb";
    $("bldKitchen").textContent = chefs + " chefs";
    $("bldLen").textContent = fmtLen(len);
    $("bldAdd").textContent = adds.length ? adds.join(", ") : "None";
    $("bldGo").textContent = go.length ? go.join(", ") : "None";
    const body = [
      "Date:", "Venue:", "Guests:", "",
      "My ceremony",
      "Format: " + $("bldFormat").textContent,
      "Fish: " + $("bldFish").textContent,
      "Chef on the knife: " + chef,
      "Kitchen: " + chefs + " chefs",
      "Estimated servings: " + $("bldServ").textContent,
      "Estimated length: " + $("bldLen").textContent,
      "Add-ons: " + $("bldAdd").textContent,
      "To go: " + $("bldGo").textContent,
    ].join("\n");
    $("bldSend").href = "mailto:reservations@otoroclub.com?subject=" + encodeURIComponent("Otoro Club — My ceremony") + "&body=" + encodeURIComponent(body);
    const big = $("bldServ"); big.classList.remove("bld-pop"); void big.offsetWidth; big.classList.add("bld-pop");
  }
  form.addEventListener("change", update);
  update();
})();
