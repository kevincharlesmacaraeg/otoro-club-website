/* Build your activation — /occasions/corporate#brand (Dec 20 2026, OTO-100).
   Twin of /menu#build (builder.js): same look, own form (#activation) and ids (act…).
   Occasion · venue + guests · ceremony (grayed out when it can't fit the room) ·
   branded pieces. Ends in a prefilled email. No prices, nothing submitted.
   Visitor text only ever goes to the page through textContent. */
(function () {
  const form = document.getElementById("activation");
  if (!form) return;

  const r10 = (n) => Math.round(n / 10) * 10;
  const r5 = (n) => Math.round(n / 5) * 5;

  // Same numbers as builder.js. If they change there, change them here.
  const FISH = {
    bluefin: { lb: [110, 130], y: 0.45, whole: true },
    bigeye: { lb: [60, 80], y: 0.45, whole: true },
    yellowfin: { lb: [20, 20], y: 0.8, whole: false },
  };
  const FORMAT = {
    appetizer: { oz: 4, chefMin: 1.5, name: "Cocktail hour appetizers", short: "cocktail hour" },
    main: { oz: 8, chefMin: 4, name: "All you can eat sashimi & temaki", short: "all you can eat" },
  };

  const serves = (f, m) => FISH[f].lb.map((lb) => r10((lb * FISH[f].y * 16) / FORMAT[m].oz));

  function status(id, m, guests) {
    if (id === "flight") return {}; // Kevin, Dec 20 2026: the caviar flight has no guest limit.
    const max = serves(id, m)[1];
    if (FISH[id].whole && guests < 50) return { off: "A whole fish needs 50 guests or more." };
    if (id === "bluefin") return { fish: Math.max(1, Math.ceil(guests / max)) };
    return guests > max ? { off: `Serves up to ${max} guests.` } : { fish: 1 };
  }

  // Core kitchen, 4 chefs. Tuna ceremonies only.
  const minutes = (id, m, guests) => 20 + 40 + r5((guests * FORMAT[m].chefMin) / 4) + (id === "bluefin" ? 10 : 0);
  const clock = (m) => Math.floor(m / 60) + ":" + String(Math.round(m % 60)).padStart(2, "0");

  const OCCASION = { launch: "Product launch", holiday: "Company holiday party", sales: "Sales meeting" };
  // Venue names and capacities come from data/venues.js via the cards build.mjs renders.
  const CEREMONY = { bluefin: "Bluefiná bluefin", bigeye: "Hawaiʻi bigeye", yellowfin: "Yellowfin tuna loin", flight: "Caviar flight tasting" };
  const ORDER = ["bluefin", "bigeye", "yellowfin", "flight"];
  // Kevin, Dec 20 2026: each occasion suggests a ceremony (and the servings that suit it).
  // Sales meeting: caviar flight (picked) and the yellowfin loin (tagged too). The "temaki bar"
  // Kevin also named isn't a builder option yet. `also` = extra cards tagged, not picked.
  const SUGGEST = {
    launch: { cer: "bigeye", fmt: "appetizer", label: "Suggested for a product launch" },
    holiday: { cer: "bluefin", fmt: "main", label: "Suggested for a holiday party" },
    sales: { cer: "flight", also: ["yellowfin"], label: "Suggested for a sales meeting" },
  };
  const PIECES = [
    ["To photograph", { photo: "Photo op", station: "Branded cutting station", head: "The fish head portrait", reveal: "Product reveal" }],
    ["On the table", { display: "Sashimi display branding", tins: "Custom caviar display tins", roll: "A roll with your name", bands: "Handroll bands", menus: "Menus and place cards" }],
    ["To take home", { gifttins: "Caviar, your name on the lid", print: "A gyotaku print for the office" }],
  ];
  const NEEDS = { tuna: "Needs a tuna ceremony.", whole: "Needs a whole fish." };
  const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six"];
  const MIN = 10, OWN_MAX = 500;

  const $ = (id) => document.getElementById(id);
  const val = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
  const radio = (n, v) => form.querySelector(`input[name="${n}"][value="${v}"]`);
  const guestsEl = $("actGuests");

  const venueCap = () => {
    const r = radio("venue", val("venue"));
    return r && r.dataset.cap ? +r.dataset.cap : OWN_MAX;
  };
  const guests = () => +guestsEl.value;

  // Clamp the typed count (on blur / change, never per keystroke).
  function clampGuests() {
    let g = parseInt(guestsEl.value, 10);
    if (!isFinite(g)) g = MIN;
    g = Math.min(venueCap(), Math.max(MIN, g));
    guestsEl.value = g;
  }

  function stepState() {
    const cap = venueCap(), g = guests();
    guestsEl.max = cap;
    $("actMinus").disabled = g <= MIN;
    $("actPlus").disabled = g >= cap;
    const v = val("venue");
    $("actCapNote").textContent = v === "own" ? "From 10 to 500 guests." : radio("venue", v).dataset.name + " holds up to " + cap + ".";
  }

  let announce = "";

  // Pick the occasion's suggested ceremony. Runs on an occasion click and on first load,
  // never on other changes, so a visitor's own ceremony choice stands.
  function suggest() {
    const sg = SUGGEST[val("occasion")];
    if (!sg) return;
    if (sg.fmt) radio("format", sg.fmt).checked = true;
    radio("ceremony", sg.cer).checked = true;
  }

  function update() {
    const occ = val("occasion"), ven = val("venue"), g = guests();
    $("actOccOwn").hidden = occ !== "own";
    $("actVenOwn").hidden = ven !== "own";
    stepState();

    // Ceremony availability for this room.
    let fmt = val("format");
    let cer = val("ceremony");
    const st = {};
    ORDER.forEach((id) => {
      st[id] = status(id, fmt, g);
      const input = radio("ceremony", id), opt = input.closest(".bld-opt");
      input.disabled = !!st[id].off;
      opt.classList.toggle("is-off", !!st[id].off);
      form.querySelector(`[data-off="${id}"]`).textContent = st[id].off || "";
      const sv = form.querySelector(`[data-serves="${id}"]`);
      if (sv) {
        const s = serves(id, fmt);
        let line = "Serves " + (s[0] === s[1] ? s[0] : s[0] + "–" + s[1]);
        if (!st[id].off && st[id].fish > 1) line = (COUNT[st[id].fish] || st[id].fish) + " fish for this room.";
        sv.textContent = line;
      }
    });
    const sg = SUGGEST[occ];
    form.querySelectorAll("[data-rec]").forEach((el) => {
      const on = !!sg && (el.dataset.rec === sg.cer || (sg.also || []).includes(el.dataset.rec));
      el.hidden = !on;
      el.textContent = on ? sg.label : "";
    });
    if (st[cer].off) {
      const next = ORDER.find((id) => !st[id].off);
      if (next) {
        radio("ceremony", next).checked = true;
        cer = next;
        announce = "Changed to " + CEREMONY[next] + " to fit " + g + " guests.";
      }
    }

    // Servings only mean something for tuna.
    const isFlight = cer === "flight";
    form.querySelectorAll('input[name="format"]').forEach((i) => {
      i.disabled = isFlight;
      i.closest(".bld-opt").classList.toggle("is-muted", isFlight);
    });
    $("actFmtNote").hidden = !isFlight;

    // Pieces that need tuna, or a whole fish.
    const tuna = !isFlight, whole = cer === "bluefin" || cer === "bigeye";
    form.querySelectorAll('input[name="piece"]').forEach((i) => {
      const need = i.dataset.needs;
      const off = (need === "tuna" && !tuna) || (need === "whole" && !whole);
      if (off) i.checked = false;
      i.disabled = off;
      i.closest(".bld-opt").classList.toggle("is-off", off);
      const note = form.querySelector(`[data-off="${i.value}"]`);
      if (note) note.textContent = off ? NEEDS[need] : "";
    });
    const picked = [...form.querySelectorAll('input[name="piece"]:checked')].map((i) => i.value);

    // One shared tin mockup for either tin piece.
    const tinOn = picked.includes("tins") || picked.includes("gifttins");
    const brand = $("actTinInput").value.trim();
    $("actLid").classList.toggle("is-open", tinOn);
    $("actLid").setAttribute("aria-hidden", tinOn ? "false" : "true");
    $("actTinInput").tabIndex = tinOn ? 0 : -1;
    $("actTinName").textContent = brand || "Your brand";
    $("actTinName").classList.toggle("is-set", !!brand);

    // Summary
    const occText = $("actOccText").value.trim(), venText = $("actVenText").value.trim();
    const occName = occ === "own" ? occText : OCCASION[occ];
    const venName = ven === "own" ? venText : radio("venue", ven).dataset.name;
    const multi = !isFlight && st[cer].fish > 1;
    const est = isFlight || multi ? null : minutes(cer, fmt, g);

    $("actSumGuests").textContent = g;
    $("actSumLen").textContent = est === null ? "TBC" : clock(est);
    $("actSumPieces").textContent = picked.length;
    $("actLine").textContent = [occName || "Your occasion", venName || "Venue to be decided", CEREMONY[cer], isFlight ? "" : FORMAT[fmt].short]
      .filter(Boolean).join(" · ");

    const list = $("actList");
    list.textContent = "";
    if (!picked.length) {
      const p = document.createElement("p");
      p.className = "act-empty";
      p.textContent = "No pieces yet.";
      list.appendChild(p);
    } else {
      PIECES.forEach(([head, items]) => {
        const these = Object.keys(items).filter((k) => picked.includes(k));
        if (!these.length) return;
        const h = document.createElement("p");
        h.className = "act-list-h";
        h.textContent = head;
        const ul = document.createElement("ul");
        these.forEach((k) => {
          const li = document.createElement("li");
          li.textContent = items[k];
          ul.appendChild(li);
        });
        list.append(h, ul);
      });
    }

    // The email
    const names = Object.assign({}, ...PIECES.map((p) => p[1]));
    const body = [
      "Date:",
      "Company:",
      "",
      "My activation",
      "Occasion: " + (occName || "Other"),
      "Venue: " + (venName || "To be decided"),
      "Guests: " + g,
      "Ceremony: " + CEREMONY[cer],
      ...(isFlight ? [] : ["Servings: " + FORMAT[fmt].name]),
      "Activation pieces: " + (picked.length ? picked.map((k) => names[k]).join(", ") : "None"),
      ...(tinOn ? ["Name on the lid: " + brand] : []),
      ...(est === null ? [] : ["Estimate: about " + clock(est) + " hours"]),
    ].join("\n");
    $("actSend").href = "mailto:reservations@otoroclub.com?subject=" + encodeURIComponent("Otoro Club — Brand activation") + "&body=" + encodeURIComponent(body);

    $("actLive").textContent = announce;
    announce = "";

    $("actBarGuests").textContent = g;
    $("actBarPieces").textContent = picked.length;
  }

  // Venue picks reset the count to the room's capacity; "Add your own" keeps it.
  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "venue") {
      if (t.dataset.cap) guestsEl.value = t.dataset.cap;
      else clampGuests();
      if (t.value === "own") setTimeout(() => $("actVenText").focus({ preventScroll: true }), 0);
    }
    if (t.name === "occasion") suggest();
    if (t.name === "occasion" && t.value === "own") setTimeout(() => $("actOccText").focus({ preventScroll: true }), 0);
    if (t === guestsEl) clampGuests();
    update();
  });
  // Text fields: live summary while typing.
  ["actOccText", "actVenText", "actTinInput"].forEach((id) => $(id).addEventListener("input", update));
  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "radio" && e.target.type !== "checkbox") {
      e.preventDefault();
      if (e.target === guestsEl) { clampGuests(); update(); }
    }
  });

  // Stepper: steps of 10, held to the room.
  const stepBy = (d) => {
    let g = guests();
    g = d > 0 ? Math.floor(g / 10) * 10 + 10 : Math.ceil(g / 10) * 10 - 10;
    guestsEl.value = Math.min(venueCap(), Math.max(MIN, g));
    update();
  };
  $("actMinus").addEventListener("click", () => stepBy(-1));
  $("actPlus").addEventListener("click", () => stepBy(1));

  suggest();

  // /occasions/corporate?venue=roam#brand (from the venue map) preselects that venue.
  const want = new URLSearchParams(location.search).get("venue");
  const wanted = want && /^[a-z0-9-]+$/.test(want) ? radio("venue", want) : null;
  if (wanted && wanted.dataset.cap) {
    wanted.checked = true;
    guestsEl.value = wanted.dataset.cap;
  }

  update();

  // Venue cards sit in one sideways row. Arrows page it; the chosen card is brought into view.
  const row = $("actVenues");
  if (row) {
    const reduceMo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = (el) => {
      if (!el) return;
      const card = el.closest(".bld-opt");
      const left = card.offsetLeft - row.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
      row.scrollTo({ left: Math.max(0, left), behavior: reduceMo ? "auto" : "smooth" });
    };
    form.querySelectorAll(".act-rowbtn").forEach((b) => b.addEventListener("click", () => {
      row.scrollBy({ left: +b.dataset.row * row.clientWidth * 0.8, behavior: reduceMo ? "auto" : "smooth" });
    }));
    const edges = () => {
      form.querySelector('.act-rowbtn[data-row="-1"]').disabled = row.scrollLeft < 4;
      form.querySelector('.act-rowbtn[data-row="1"]').disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4;
    };
    row.addEventListener("scroll", edges, { passive: true });
    window.addEventListener("resize", edges);
    form.addEventListener("change", (e) => { if (e.target.name === "venue") show(e.target); });
    // Start with the chosen venue in view (e.g. ?venue=coast), without moving the page.
    requestAnimationFrame(() => { const c = form.querySelector('input[name="venue"]:checked'); if (c && c.value !== "tori") { row.scrollLeft = 0; show(c); } edges(); });
  }

  /* Phones: a slim results bar pinned to the bottom while the steps are on screen */
  const bar = $("actBar"), sum = $("actSum");
  if (bar && sum && "IntersectionObserver" in window) {
    const steps = form.querySelector(".bld-steps");
    let stepsIn = false, sumIn = false;
    const sync = () => {
      const on = stepsIn && !sumIn;
      bar.classList.toggle("is-on", on);
      document.body.classList.toggle("bld-bar-on", on);
    };
    new IntersectionObserver((es) => { stepsIn = es[0].isIntersecting; sync(); }, { threshold: 0 }).observe(steps);
    new IntersectionObserver((es) => { sumIn = es[0].isIntersecting; sync(); }, { threshold: 0.15 }).observe(sum);
    bar.addEventListener("click", (e) => {
      e.preventDefault();
      const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      sum.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }
})();
