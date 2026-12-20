/* Build your ceremony — catering page app (Dec 2026).
   Estimates only; the numbers below are the knobs.
   Servings: usable yield ~45% of the whole fish; ~8 oz a guest all you can
   eat, ~4 oz a guest at cocktail hour. Fish weights from the Ceremony Menu PDF.
   Service time: chef-minutes per guest divided by the chefs in the kitchen.
   Run of show: arrival, the cutting (inari tofu pockets served during it), live
   gyotaku by Jacelyn Rene right after the breakdown, the optional grand display, service,
   the otoro finale (bluefin), departure with anything to go. */
(function () {
  const form = document.getElementById("builder");
  if (!form) return;

  const FISH = { bluefin: { name: "Bluefiná bluefin", noun: "Bluefiná bluefin", lb: [110, 130] }, bigeye: { name: "Bigeye", noun: "bigeye", lb: [60, 80] },
    // Dec 20 2026: smallest offering. A trimmed loin, not a whole fish: ~80% usable (Kevin's call), no gyotaku.
    yellowfin: { name: "Yellowfin tuna loin", noun: "yellowfin loin", lb: [20, 20], yield: 0.8, loin: true } };
  const FORMAT = {
    appetizer: { name: "Cocktail hour appetizers", short: "cocktail hour", oz: 4, chefMin: 1.5 },
    main: { name: "All you can eat sashimi & temaki", short: "all you can eat", oz: 8, chefMin: 4 },
  };
  const KITCHEN = {
    light: { name: "Light", chefs: 3, foh: 2 },
    core: { name: "Core", chefs: 4, foh: 3 },
    speed: { name: "Speed", chefs: 6, foh: 4 },
  };
  const YIELD = 0.45, ARRIVAL = 20, CUT = 40, DISPLAY = 30, ROLLS = 60, FINALE = 10;

  const $ = (id) => document.getElementById(id);
  const val = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
  const all = (n) => [...form.querySelectorAll(`input[name="${n}"]:checked`)].map((i) => i.value);
  const r5 = (m) => Math.round(m / 5) * 5;
  const r10 = (x) => Math.round(x / 10) * 10;
  const clock = (m) => Math.floor(m / 60) + ":" + String(Math.round(m % 60)).padStart(2, "0");

  // People icons on the kitchen cards: filled = chef (first one wears the toque), outline = front of house.
  const PERSON = '<svg viewBox="0 0 16 20" width="14" height="18" aria-hidden="true"><circle cx="8" cy="5.5" r="3.4"/><path d="M1.5 19.2c0-4 2.9-7 6.5-7s6.5 3 6.5 7z"/></svg>';
  const TOQUE = '<svg viewBox="0 0 16 24" width="14" height="21" aria-hidden="true"><path d="M4.2 5.2a2.6 2.6 0 0 1 2-3.3 2.6 2.6 0 0 1 3.6 0 2.6 2.6 0 0 1 2 3.3v1.6H4.2z"/><circle cx="8" cy="10" r="3.2"/><path d="M1.5 23.2c0-4 2.9-7 6.5-7s6.5 3 6.5 7z"/></svg>';
  // Circle arrangement: exec chef (toque) in the centre, the rest of the crew
  // evenly around a ring (chefs first, then front of house). The box is a fixed
  // size, so every kitchen card is the same height.
  form.querySelectorAll(".bld-people").forEach((el) => {
    const c = +el.dataset.chefs, f = +el.dataset.foh, ring = c - 1 + f;
    let html = '<span class="bld-p bld-p--chef bld-p--exec" style="left:50%;top:50%">' + TOQUE + "</span>";
    for (let i = 0; i < ring; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / ring;
      const x = 50 + 38 * Math.cos(a), y = 50 + 38 * Math.sin(a);
      const cls = i < c - 1 ? "bld-p--chef" : "bld-p--foh";
      html += '<span class="bld-p ' + cls + '" style="left:' + x.toFixed(1) + "%;top:" + y.toFixed(1) + '%;transition-delay:' + i * 40 + 'ms">' + PERSON + "</span>";
    }
    el.innerHTML = html;
  });


  function update() {
    const fishKey = val("fish"), fish = FISH[fishKey], fmt = FORMAT[val("format")], k = KITCHEN[val("kitchen")];
    // Gyotaku needs a whole fish: switch it off for the loin.
    const gyoBox = form.querySelector('input[name="togo"][value="Gyotaku prints"]');
    if (gyoBox) {
      gyoBox.disabled = !!fish.loin;
      if (fish.loin) gyoBox.checked = false;
      gyoBox.closest(".bld-opt").classList.toggle("is-off", !!fish.loin);
    }
    const chef = val("chef"), adds = all("addon"), go = all("togo");
    const has = (a) => adds.includes(a);

    // Caviar tin mockup: opens when "your name on the lid" is picked.
    const lidOn = go.includes("Caviar with your name on the lid");
    const lidName = $("bldTinInput") ? $("bldTinInput").value.trim() : "";
    if ($("bldLid")) {
      $("bldLid").classList.toggle("is-open", lidOn);
      $("bldLid").setAttribute("aria-hidden", lidOn ? "false" : "true");
      $("bldTinInput").tabIndex = lidOn ? 0 : -1;
      $("bldTinName").textContent = lidName || "Your name here";
      $("bldTinName").classList.toggle("is-set", !!lidName);
    }

    // Gyotaku print flyout: opens when "Gyotaku prints" is picked.
    const gyoOn = go.includes("Gyotaku prints");
    if ($("bldGyo")) {
      $("bldGyo").classList.toggle("is-open", gyoOn);
      $("bldGyo").setAttribute("aria-hidden", gyoOn ? "false" : "true");
      $("bldGyo").querySelectorAll("a").forEach((l) => (l.tabIndex = gyoOn ? 0 : -1));
      $("bldGyoFish").textContent = fish.noun;
    }

    const serv = fish.lb.map((lb) => r10((lb * (fish.yield || YIELD) * 16) / fmt.oz));
    const guests = (serv[0] + serv[1]) / 2;
    const service = r5((guests * fmt.chefMin) / k.chefs);

    // Run of show
    const ros = [];
    let t = 0;
    const step = (name, text, mins) => { ros.push({ at: t, name, text }); t += mins; };
    step("Arrival", "Welcome drinks." + (has("caviar") ? " Caviar bumps as guests walk in." : ""), ARRIVAL);
    step("The cutting", chef + (fish.loin ? " breaks down the " + fish.noun : " opens the whole " + fish.noun) + " in front of the room and names each cut." +
      (has("inari") ? " Inari tofu pockets go around while the cutting runs." : ""), CUT);
    if (go.includes("Gyotaku prints")) ros.push({ at: t, name: "Live gyotaku", text: "Right after the breakdown, Jacelyn Rene paints a print from the fish, live." });
    if (has("display")) step("Grand sashimi display", "The full display goes out. The photo moment.", DISPLAY);
    const extras = [has("board") && "the caviar tasting board", has("rolls") && "additional sushi rolls"].filter(Boolean);
    step(fmt.short === "all you can eat" ? "All you can eat" : "Cocktail hour",
      (fmt.short === "all you can eat" ? "Sashimi and temaki until the room is full." : "Sashimi, nigiri and temaki, passed and stationed.") +
      (extras.length ? " With " + extras.join(" and ") + "." : ""), service + (has("rolls") ? ROLLS : 0));
    if (fishKey === "bluefin") step("Grand finale", "Ōtoro, the fattiest part of the belly.", FINALE);
    ros.push({ at: t, name: "Departure", text: go.length ? go.join(" and ") + " go home with your guests." : "Guests head out." });

    // Summary
    $("bldServ").textContent = serv[0] === serv[1] ? String(serv[0]) : serv[0] + "–" + serv[1];
    $("bldLen").textContent = clock(t);
    $("bldTeam").textContent = k.chefs + k.foh;
    $("bldLine").textContent = fish.name + " · " + fmt.short + " · " + k.name + " kitchen · " + chef + " on the knife";
    $("bldRos").innerHTML = ros.map((r) =>
      `<li><span class="bld-ros-t">${clock(r.at)}</span><span class="bld-ros-n">${r.name}</span><span class="bld-ros-d">${r.text}</span></li>`).join("");

    const addNames = { caviar: "Caviar service (bumps on arrival)", board: "Caviar tasting board", inari: "Inari tofu pockets", display: "Grand sashimi display", rolls: "Additional sushi rolls (+1 hour of service)" };
    const body = [
      "Date:", "Venue:", "Guests:", "",
      "My ceremony",
      "Servings: " + fmt.name,
      "Fish: " + fish.name + ", " + (fish.lb[0] === fish.lb[1] ? fish.lb[0] : fish.lb[0] + "–" + fish.lb[1]) + " lb",
      "Chef on the knife: " + chef,
      "Kitchen: " + k.name + " (executive chef + " + (k.chefs - 1) + " sous, " + k.foh + " front of house)",
      "Add-ons: " + (adds.length ? adds.map((a) => addNames[a]).join(", ") : "None"),
      "To go: " + (go.length ? go.join(", ") : "None"),
      ...(lidOn ? ["Name on the lid: " + (lidName || "")] : []),
      "Estimate: " + $("bldServ").textContent + " guests, about " + clock(t) + " hours",
    ].join("\n");
    $("bldSend").href = "mailto:reservations@otoroclub.com?subject=" + encodeURIComponent("Otoro Club — My ceremony") + "&body=" + encodeURIComponent(body);

    document.querySelectorAll(".bld-v").forEach((v) => { v.classList.remove("bld-pop"); void v.offsetWidth; v.classList.add("bld-pop"); });
  }
  form.addEventListener("change", update);
  if ($("bldTinInput")) {
    $("bldTinInput").addEventListener("input", update);
    $("bldTinInput").addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
  }
  update();

  /* Phones: a slim results bar pinned to the bottom while the steps are on screen */
  const bar = $("bldBar"), sum = $("bldSum");
  if (bar && sum && "IntersectionObserver" in window) {
    const steps = form.querySelector(".bld-steps");
    let stepsIn = false, sumIn = false;
    const sync = () => {
      $("bldBarServ").textContent = $("bldServ").textContent;
      $("bldBarLen").textContent = $("bldLen").textContent;
      const on = stepsIn && !sumIn;
      bar.classList.toggle("is-on", on);
      document.body.classList.toggle("bld-bar-on", on);
    };
    new IntersectionObserver((es) => { es.forEach((e) => { if (e.target === steps) stepsIn = e.isIntersecting; else sumIn = e.isIntersecting; }); sync(); }, { threshold: 0 }).observe(steps);
    new IntersectionObserver((es) => { sumIn = es[0].isIntersecting; sync(); }, { threshold: 0.15 }).observe(sum);
    form.addEventListener("change", sync);
    bar.addEventListener("click", (e) => { e.preventDefault(); sum.scrollIntoView({ behavior: "smooth", block: "start" }); });
  }
})();
