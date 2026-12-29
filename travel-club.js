/* Otoro Travel Club. Loaded only on /travel-club.
   The gate switch (GATE) lives in the page's inline head script.
   The access phrase check runs in the browser: theater, not security. */
(function () {
  "use strict";

  // ---- settings: one place each ----
  var PHRASE = "southbound";   // Kevin picks the real one
  var SEATS = 8;               // final cap may be 8 to 16
  var MAIL = "reservations@otoroclub.com";
  var OPEN_KEY = "otoro.tcOpen";

  var root = document.documentElement;
  var body = document.body;
  var $ = function (id) { return document.getElementById(id); };
  var qa = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  body.setAttribute("data-pace", "slow");
  qa("[data-seats]").forEach(function (el) { el.textContent = SEATS; });

  /* ================= THE DOORS ================= */
  (function doors() {
    var wrap = $("tcDoors"), form = $("tcGate"), input = $("tcPhrase"), msg = $("tcGateMsg");
    var behind = [document.querySelector(".tc-head"), $("main"), document.querySelector(".tc-foot"), document.querySelector(".tc-skip")];
    if (!root.classList.contains("tc-locked")) { wrap.hidden = true; return; }
    behind.forEach(function (el) { if (el) el.inert = true; });
    setTimeout(function () { input.focus(); }, 60);
    var norm = function (s) { return String(s).trim().replace(/\s+/g, " ").toLowerCase(); };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (norm(input.value) !== PHRASE) {
        msg.textContent = "";
        wrap.classList.remove("is-wrong"); void wrap.offsetWidth; wrap.classList.add("is-wrong");
        setTimeout(function () { msg.textContent = "Not that one. Try again."; }, 30);
        input.select();
        return;
      }
      try { sessionStorage.setItem(OPEN_KEY, "1"); } catch (x) {}
      msg.textContent = "";
      input.blur();
      wrap.classList.add("is-opening");
      var half = reduce ? 0 : 1250, done = reduce ? 650 : 2500;
      setTimeout(function () { root.classList.add("tc-entered"); }, half);
      setTimeout(function () {
        wrap.classList.add("is-gone");
        setTimeout(function () {
          wrap.hidden = true;
          root.classList.remove("tc-locked", "tc-entered");
          behind.forEach(function (el) { if (el) el.inert = false; });
          var h = $("tcTitle"); if (h) h.focus({ preventScroll: true });
          showCookies();
        }, reduce ? 10 : 700);
      }, done);
    });
  })();

  /* ================= HEADER, MENU, PROGRESS, RING ================= */
  var head = $("tcHead"), prog = $("tcProgress"), barMob = $("tcBarMob"), build = $("build");
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    head.classList.toggle("is-scrolled", y > 40);
    prog.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    if (barMob && build) {
      var r = build.getBoundingClientRect(), f = $("tcFile").getBoundingClientRect();
      barMob.classList.toggle("is-on", r.top < innerHeight * .5 && r.bottom > innerHeight && f.top > innerHeight);
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = $("tcBurger"), menu = $("tcMenu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    menu.hidden = !open;
    body.style.overflow = open ? "hidden" : "";
    if (open) menu.querySelector("a").focus();
  }
  burger.addEventListener("click", function () { setMenu(menu.hidden); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });

  (function ring() {
    var el = $("tcRing");
    if (reduce || !window.matchMedia("(hover: hover)").matches) return;
    addEventListener("pointermove", function (e) {
      el.classList.add("is-on");
      el.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
      el.classList.toggle("is-hover", !!e.target.closest("a, button, label, input, textarea"));
    }, { passive: true });
    document.addEventListener("pointerleave", function () { el.classList.remove("is-on"); });
  })();

  /* ================= REVEAL ================= */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    qa(".tc-rv").forEach(function (el) { io.observe(el); });
  } else qa(".tc-rv").forEach(function (el) { el.classList.add("is-in"); });

  /* ================= PACE: one value, everywhere ================= */
  var form = $("weekend");
  var paceChosen = false;
  function setPace(p, fromForm) {
    body.setAttribute("data-pace", p);
    paceChosen = true;
    qa(".tc-switch button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-pace") === p ? "true" : "false"); });
    if (!fromForm) { var r = form.querySelector('input[name="pace"][value="' + p + '"]'); if (r) r.checked = true; }
    syncSlideImg();
    update();
  }
  qa(".tc-switch button").forEach(function (b) {
    b.addEventListener("click", function () { setPace(b.getAttribute("data-pace"), false); });
  });

  /* ================= ITINERARY SLIDER ================= */
  var tabs = qa('.tc-tabs [role="tab"]'), panels = qa(".tc-day"), cur = 0, daysTimer = null, daysPaused = false, daysHold = false;
  var daysSec = $("weekend-days"), daysPauseBtn = $("tcDaysPause");
  function syncSlideImg() {
    qa(".tc-slide-img").forEach(function (img) { img.classList.toggle("is-on", +img.getAttribute("data-slide") === cur); });
  }
  function goDay(i, focusTab) {
    cur = (i + 3) % 3;
    tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === cur ? "true" : "false"); t.tabIndex = k === cur ? 0 : -1; });
    panels.forEach(function (p, k) { p.hidden = k !== cur; });
    $("tcDayN").textContent = "0" + (cur + 1);
    syncSlideImg();
    if (focusTab) tabs[cur].focus();
  }
  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { goDay(k); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goDay(cur + 1, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goDay(cur - 1, true); }
    });
  });
  qa(".tc-arrow").forEach(function (b) { b.addEventListener("click", function () { goDay(cur + +b.getAttribute("data-step")); }); });
  function daysTick() {
    clearInterval(daysTimer);
    if (reduce || daysPaused) return;
    daysTimer = setInterval(function () { if (!daysHold) goDay(cur + 1); }, 7000);
  }
  daysPauseBtn.addEventListener("click", function () {
    daysPaused = !daysPaused;
    daysPauseBtn.setAttribute("aria-pressed", daysPaused ? "true" : "false");
    daysPauseBtn.textContent = daysPaused ? "Play" : "Pause";
    daysTick();
  });
  if (reduce) { daysPauseBtn.hidden = true; }
  ["mouseenter", "focusin"].forEach(function (ev) { daysSec.addEventListener(ev, function () { daysHold = true; }); });
  ["mouseleave", "focusout"].forEach(function (ev) { daysSec.addEventListener(ev, function () { daysHold = false; }); });
  daysTick();

  /* ================= THE TABLE: rotating panel + video ================= */
  (function table() {
    var vs = qa(".tc-venue"), dots = qa(".tc-dot"), i = 0, t = null, paused = false, hold = false;
    var btn = $("tcVenuePause"), sec = $("table"), video = $("tcVideo");
    function go(n) {
      i = (n + 3) % 3;
      vs.forEach(function (v, k) { v.classList.toggle("is-on", k === i); v.setAttribute("aria-hidden", k === i ? "false" : "true"); });
      dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); d.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    }
    function tick() { clearInterval(t); if (reduce || paused) return; t = setInterval(function () { if (!hold) go(i + 1); }, 6000); }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { go(k); }); });
    btn.addEventListener("click", function () {
      paused = !paused;
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      btn.textContent = paused ? "Play" : "Pause";
      if (video) { if (paused) video.pause(); else if (!reduce) video.play().catch(function () {}); }
      tick();
    });
    ["mouseenter", "focusin"].forEach(function (ev) { sec.addEventListener(ev, function () { hold = true; }); });
    ["mouseleave", "focusout"].forEach(function (ev) { sec.addEventListener(ev, function () { hold = false; }); });
    go(0); tick();
    if (video && !reduce && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting && !paused) { video.preload = "auto"; video.play().catch(function () {}); } else video.pause(); });
      }, { threshold: .2 }).observe(video);
    }
  })();

  /* ================= BUILD YOUR TOUR ================= */
  var NS = "Not sure yet";
  var roomBox = $("tcRoom"), countBox = $("tcCount"), countIn = $("tcCountIn");
  var picked = function (name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r : null; };
  var val = function (name) { var r = picked(name); return r ? r.value : ""; };
  var lab = function (name) { var r = picked(name); return r ? r.getAttribute("data-label") : ""; };
  function count() { var n = parseInt(countIn.value, 10); if (isNaN(n)) n = 8; return Math.max(6, Math.min(16, n)); }

  function partyText() {
    var p = val("party");
    if (p === "two") return "Two of us";
    if (p === "solo") return "On my own" + (val("room") ? ", " + lab("room").toLowerCase() : "");
    if (p === "table") return "A full table, " + count() + " of us";
    return "";
  }

  function setRow(name, text) {
    var row = document.querySelector('[data-row="' + name + '"]');
    var dd = row.querySelector("dd");
    row.querySelector(".tc-val").textContent = text;
    row.querySelector(".tc-pending").textContent = text ? "" : "Not chosen yet";
    dd.classList.toggle("is-open", !!text);
  }

  // A line of the outline: plain text pieces and bars. Bars say why they are bars.
  function paint(el, parts) {
    el.textContent = "";
    parts.forEach(function (p) {
      if (typeof p === "string") { el.appendChild(document.createTextNode(p)); return; }
      var b = document.createElement("span");
      b.className = "tc-o-bar" + (p.fixed ? " tc-o-bar--fixed" : "");
      b.setAttribute("aria-hidden", "true");
      var s = document.createElement("span");
      s.className = "tc-sr";
      s.textContent = p.fixed ? "Not announced. " : "Not chosen yet. ";
      el.appendChild(b); el.appendChild(s);
    });
  }

  function update() {
    var party = partyText(), pace = val("pace"), water = val("water"), stay = lab("stay"), glass = lab("glass"), crossing = val("crossing");
    setRow("party", party);
    setRow("pace", lab("pace"));
    setRow("water", lab("water"));
    setRow("stay", stay);
    setRow("glass", glass);
    setRow("crossing", lab("crossing"));

    var seats = val("party") === "table" ? count() : SEATS;
    $("tcSeats").textContent = seats;

    // Day 01
    var d1 = [];
    if (!crossing) d1.push({});
    else d1.push(crossing === "solo" ? "Meet us on the other side." : "Noon, the border.");
    d1.push(" Tacos. Dinner.");
    paint($("tcO1"), d1);
    // Day 02
    var d2 = [];
    if (!water) d2.push({}, " ");
    else if (water === "out") d2.push("The water. ");
    d2.push("Lunch. Dinner.");
    if (!pace) d2.push(" ", {});
    else if (pace === "slow") d2.push(" A quiet glass.");
    else d2.push(" ", { fixed: true });
    paint($("tcO2"), d2);

    var answered = ["party", "pace", "water", "stay", "glass", "crossing"].filter(function (n) { return !!val(n); }).length;
    var anyField = answered || $("tcName").value.trim() || val("passport") || val("raw") || $("tcWhy").value.trim();
    var status = answered === 6 ? "Ready" : anyField ? "Opening" : "Sealed";
    $("tcStatus").textContent = status;
    $("tcBarStatus").textContent = status;

    $("tcSend").href = mailto();
  }

  function mailto() {
    var or = function (s) { return s ? s : NS; };
    var lines = [
      "Name: " + or($("tcName").value.trim()),
      "Party: " + or(partyText()),
      "Pace: " + or(lab("pace")),
      "Water: " + or(lab("water")),
      "Stay: " + or(lab("stay")),
      "Drinks: " + or(lab("glass")),
      "Crossing: " + or(lab("crossing")),
      "Valid passport: " + or(val("passport")),
      "Raw fish: " + or(val("raw")),
      "Why: " + or($("tcWhy").value.trim())
    ];
    return "mailto:" + MAIL + "?subject=" + encodeURIComponent("Otoro Travel Club: invitation request") +
      "&body=" + encodeURIComponent(lines.join("\r\n") + "\r\n");
  }

  form.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "party") {
      qa('input[name="room"]', form).forEach(function (r) { r.checked = false; });
      countIn.value = 8;
      roomBox.hidden = t.value !== "solo";
      countBox.hidden = t.value !== "table";
    }
    if (t.name === "pace") { setPace(t.value, true); return; }
    if (t.name === "count") countIn.value = count();
    update();
  });
  form.addEventListener("input", function (e) {
    if (e.target.id === "tcWhy") $("tcWhyN").textContent = e.target.value.length + " / 280";
    update();
  });
  qa(".tc-stepper button").forEach(function (b) {
    b.addEventListener("click", function () { countIn.value = Math.max(6, Math.min(16, count() + +b.getAttribute("data-n"))); update(); });
  });
  $("tcSend").addEventListener("click", function () {
    this.href = mailto();
    $("tcSent").textContent = "Your email should be open. Send it, and we will write back.";
  });
  update();

  /* ================= LOCAL TIME, SOUTH ================= */
  (function clock() {
    var el = $("tcClock"), fmt;
    try { fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Tijuana", hour: "numeric", minute: "2-digit" }); } catch (e) { return; }
    function tick() { el.textContent = fmt.format(new Date()); }
    tick(); setInterval(tick, 15000);
  })();

  /* ================= THE STOPS: drift with scroll (desktop) ================= */
  (function strip() {
    var wrap = document.querySelector(".tc-strip-wrap"), sec = $("stops");
    if (reduce || !wrap) return;
    var mq = window.matchMedia("(min-width: 761px)");
    addEventListener("scroll", function () {
      if (!mq.matches) return;
      var r = sec.getBoundingClientRect(), span = r.height + innerHeight;
      var p = Math.min(1, Math.max(0, (innerHeight - r.top) / span));
      wrap.scrollLeft = p * (wrap.scrollWidth - wrap.clientWidth);
    }, { passive: true });
  })();

  /* ================= CORNER PHOTOS DRIFT ================= */
  (function corners() {
    if (reduce) return;
    var cs = qa(".tc-corner"), sec = document.querySelector(".tc-close");
    var rot = [-7, 6, 5, -6], dir = [-1, -1, 1, 1];
    addEventListener("scroll", function () {
      var r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var p = (innerHeight - r.top) / (r.height + innerHeight) - .5;
      cs.forEach(function (c, k) { c.style.transform = "translateY(" + (dir[k] * p * 120).toFixed(1) + "px) rotate(" + rot[k] + "deg)"; });
    }, { passive: true });
  })();

  /* ================= COOKIE NOTICE (same stored choice as the main site) ================= */
  var KEY = "otoro.cookieConsent", bar = $("cookiebar");
  function analytics() {
    ["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"].forEach(function (src) {
      var s = document.createElement("script"); s.defer = true; s.src = src; document.body.appendChild(s);
    });
  }
  function showCookies() {
    if (!bar) return;
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    if (v === "accept") analytics(); else if (!v) bar.hidden = false;
  }
  if (bar) {
    bar.addEventListener("click", function (e) {
      var el = e.target.closest("[data-cookie]"), a = el && el.getAttribute("data-cookie");
      if (!a || a === "manage") return;
      try { localStorage.setItem(KEY, a); } catch (x) {}
      if (a === "accept") analytics();
      bar.hidden = true;
    });
    if (!root.classList.contains("tc-locked")) showCookies();
  }
})();
