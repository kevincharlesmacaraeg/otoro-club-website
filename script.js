/* Otoro Club — site behaviors.
   Mega-flyout nav · burger drawer · reveal-on-scroll · cookie consent ·
   inquiry form · legacy hash redirects. Vanilla, no dependencies. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Legacy hash redirects ----------
     The old single-page site used #anchors that are in the wild. Map them to
     the new routes. Runs before anything paints. */
  var HASH_MAP = {
    "#about": "/ceremony",
    "#experience": "/ceremony/run-of-show",
    "#reserve": "/ceremony",
    "#gallery": "/gallery",
    "#services": "/occasions",
    "#formats": "/menu",
    "#instagram": "/about",
    "#faq": "/faq",
    "#inquire": "/inquire"
  };
  (function redirectLegacyHash() {
    var path = window.location.pathname;
    if (path !== "/" && path !== "/index.html") return;
    var h = window.location.hash;
    if (h && HASH_MAP[h]) {
      window.location.replace(HASH_MAP[h]);
    }
  })();

  /* ---------- Nav scroll state ---------- */
  var mnav = document.getElementById("mnav");
  function onScroll() {
    if (!mnav) return;
    mnav.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mega-flyout nav ---------- */
  (function flyouts() {
    var wrap = document.querySelector("[data-flyout]");
    if (!wrap) return;
    var items = Array.prototype.slice.call(wrap.querySelectorAll(".mnav-item"));
    var closeTimer = null;

    function panelOf(item) { return item.querySelector(".mnav-panel"); }
    function triggerOf(item) { return item.querySelector(".mnav-trigger"); }

    function closeAll(except) {
      items.forEach(function (item) {
        if (item === except) return;
        var p = panelOf(item), t = triggerOf(item);
        item.classList.remove("is-open");
        if (p) p.hidden = true;
        if (t) t.setAttribute("aria-expanded", "false");
      });
    }
    function open(item) {
      clearTimeout(closeTimer);
      closeAll(item);
      var p = panelOf(item), t = triggerOf(item);
      item.classList.add("is-open");
      if (p) p.hidden = false;
      if (t) t.setAttribute("aria-expanded", "true");
    }
    function close(item) {
      var p = panelOf(item), t = triggerOf(item);
      item.classList.remove("is-open");
      if (p) p.hidden = true;
      if (t) t.setAttribute("aria-expanded", "false");
    }

    items.forEach(function (item) {
      var t = triggerOf(item);
      if (!t) return;
      item.addEventListener("mouseenter", function () { open(item); });
      t.addEventListener("focus", function () { open(item); });
      t.addEventListener("click", function (e) {
        e.preventDefault();
        if (item.classList.contains("is-open")) close(item);
        else open(item);
      });
    });

    // Close when the cursor leaves the whole nav wrapper (cursor can cross the
    // gap into the panel first).
    wrap.addEventListener("mouseleave", function () {
      closeTimer = setTimeout(function () { closeAll(null); }, 120);
    });
    wrap.addEventListener("mouseenter", function () { clearTimeout(closeTimer); });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeAll(null);
      }
    });
    // Clicking anywhere outside the nav closes any open panel.
    document.addEventListener("click", function (e) {
      if (!wrap.contains(e.target)) closeAll(null);
    });
  })();

  /* ---------- Burger drawer ---------- */
  (function drawer() {
    var burger = document.getElementById("mnavBurger");
    var panel = document.getElementById("mnavDrawer");
    if (!burger || !panel) return;
    function set(open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      panel.hidden = !open;
      document.documentElement.classList.toggle("drawer-open", open);
    }
    burger.addEventListener("click", function () {
      set(panel.hidden);
    });
    panel.addEventListener("click", function (e) {
      // Close on a link, on the X, or on the dimmed backdrop around the sidebar.
      if (e.target.closest("a") || e.target.closest("[data-drawer-close]") || e.target === panel) set(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) set(false);
    });
  })();

  /* ---------- Reveal on scroll ---------- */
  (function reveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach(function (n) { io.observe(n); });
  })();

  /* ---------- Cookie consent ---------- */
  (function cookies() {
    var KEY = "otoro.cookieConsent";
    var bar = document.getElementById("cookiebar");
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) {}

    function loadAnalytics() {
      if (window.__otoroAnalytics) return;
      window.__otoroAnalytics = true;
      ["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"].forEach(function (src) {
        var s = document.createElement("script");
        s.defer = true; s.src = src;
        document.body.appendChild(s);
      });
    }
    function persist(v) {
      try { localStorage.setItem(KEY, v); } catch (e) {}
    }

    if (stored === "accept") loadAnalytics();
    if (!stored && bar) bar.hidden = false;

    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-cookie]");
      if (!el) return;
      var action = el.getAttribute("data-cookie");
      if (action === "manage") return; // follow the link to /legal/cookies
      e.preventDefault();
      persist(action);
      if (action === "accept") loadAnalytics();
      if (bar) bar.hidden = true;
    });
    // Footer "Cookie Preferences" re-opens the bar.
    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-cookie-manage]");
      if (!el || !bar) return;
      e.preventDefault();
      bar.hidden = false;
    });
  })();

  /* ---------- Sushi glossary flyout ----------
     Markup + data come from src/partials/_glossary.html, mounted globally,
     so this runs on every route. Renders once from the JSON block, then
     filters by hiding — no re-render on keystroke beyond the highlight pass. */
  (function glossary() {
    var tab = document.getElementById("glossaryTab");
    var panel = document.getElementById("glossaryPanel");
    var backdrop = document.getElementById("glossaryBackdrop");
    var closeBtn = document.getElementById("glossaryClose");
    var body = document.getElementById("glossaryBody");
    var jump = document.getElementById("glossaryJump");
    var search = document.getElementById("glossarySearch");
    var clearBtn = document.getElementById("glossaryClear");
    var dataEl = document.getElementById("glossaryData");
    if (!tab || !panel || !body || !dataEl) return;

    var data;
    try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }

    var FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';
    var entries = [];   // { el, search } for every rendered term
    var groups = [];    // { el, subs: [el] }
    var emptyEl, notesEl, lastFocus = null;

    /* ----- Render ----- */
    function stripTags(html) {
      var d = document.createElement("div");
      d.innerHTML = html;
      return d.textContent || "";
    }

    function termNode(item) {
      var wrap = document.createElement("div");
      wrap.className = "gl-term";

      var head = document.createElement("p");
      head.className = "gl-term-head";
      var name = document.createElement("span");
      name.className = "gl-term-name";
      name.textContent = item.t;
      head.appendChild(name);
      if (item.k) {
        var kanji = document.createElement("span");
        kanji.className = "gl-kanji";
        kanji.lang = "ja";
        kanji.textContent = item.k;
        head.appendChild(kanji);
      }

      var def = document.createElement("p");
      def.className = "gl-def";
      def.innerHTML = item.d;   // authored in the partial, not user input

      wrap.appendChild(head);
      wrap.appendChild(def);

      entries.push({
        el: wrap,
        name: name,
        def: def,
        rawDef: item.d,
        search: (item.t + " " + (item.k || "") + " " + stripTags(item.d)).toLowerCase()
      });
      return wrap;
    }

    function render() {
      data.groups.forEach(function (g) {
        var section = document.createElement("section");
        section.className = "gl-group";
        section.id = "gl-group-" + g.id;

        var h = document.createElement("h3");
        h.className = "gl-group-name";
        h.textContent = g.name;
        section.appendChild(h);

        var hr = document.createElement("hr");
        hr.className = "gl-group-rule";
        section.appendChild(hr);

        var subEls = [];
        if (g.subs) {
          g.subs.forEach(function (s) {
            var sub = document.createElement("div");
            sub.className = "gl-sub";
            var sh = document.createElement("h4");
            sh.className = "gl-sub-name";
            sh.textContent = s.name;
            sub.appendChild(sh);
            s.terms.forEach(function (it) { sub.appendChild(termNode(it)); });
            section.appendChild(sub);
            subEls.push(sub);
          });
        } else {
          g.terms.forEach(function (it) { section.appendChild(termNode(it)); });
        }

        groups.push({ el: section, subs: subEls });
        body.appendChild(section);

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gl-jump-btn";
        btn.textContent = g.name;
        btn.addEventListener("click", function () {
          if (search && search.value) { search.value = ""; filter(); }
          h.scrollIntoView({ block: "start" });
        });
        if (jump) jump.appendChild(btn);
      });

      // Closing prose — reference, not searchable terms, so it hides on filter.
      if (data.notes) {
        notesEl = document.createElement("div");
        notesEl.className = "gl-notes";
        var nh = document.createElement("h3");
        nh.className = "gl-group-name";
        nh.textContent = data.notes.title;
        notesEl.appendChild(nh);
        var nr = document.createElement("hr");
        nr.className = "gl-group-rule";
        notesEl.appendChild(nr);
        data.notes.paragraphs.forEach(function (p) {
          var el = document.createElement("p");
          el.innerHTML = p;
          notesEl.appendChild(el);
        });
        body.appendChild(notesEl);
      }

      emptyEl = document.createElement("p");
      emptyEl.className = "gl-empty";
      emptyEl.hidden = true;
      body.insertBefore(emptyEl, body.firstChild);
    }

    /* ----- Filter ----- */
    // Wrap matches in <mark> by walking text nodes, so the <em> markup in a
    // definition survives the highlight pass.
    function highlight(el, q) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var text = node.nodeValue;
        var lower = text.toLowerCase();
        var idx = lower.indexOf(q);
        if (idx === -1) return;
        var frag = document.createDocumentFragment();
        var pos = 0;
        while (idx !== -1) {
          if (idx > pos) frag.appendChild(document.createTextNode(text.slice(pos, idx)));
          var mk = document.createElement("mark");
          mk.textContent = text.slice(idx, idx + q.length);
          frag.appendChild(mk);
          pos = idx + q.length;
          idx = lower.indexOf(q, pos);
        }
        if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
        node.parentNode.replaceChild(frag, node);
      });
    }

    function filter() {
      var q = (search ? search.value : "").trim().toLowerCase();
      if (clearBtn) clearBtn.hidden = !q;

      var hits = 0;
      entries.forEach(function (en) {
        var match = !q || en.search.indexOf(q) !== -1;
        en.el.hidden = !match;
        if (match) hits++;

        // Reset then re-highlight — cheap at this list size.
        en.name.textContent = en.name.textContent;
        en.def.innerHTML = en.rawDef;
        if (q && match) {
          highlight(en.name, q);
          highlight(en.def, q);
        }
      });

      groups.forEach(function (g) {
        g.subs.forEach(function (sub) {
          sub.hidden = !sub.querySelector(".gl-term:not([hidden])");
        });
        g.el.hidden = !g.el.querySelector(".gl-term:not([hidden])");
      });

      if (notesEl) notesEl.hidden = !!q;
      if (emptyEl) {
        emptyEl.hidden = hits > 0;
        if (!hits) {
          emptyEl.textContent = "";
          emptyEl.appendChild(document.createTextNode("No term matches "));
          var strong = document.createElement("span");
          strong.className = "gl-empty-term";
          strong.textContent = "“" + (search ? search.value.trim() : "") + "”";
          emptyEl.appendChild(strong);
          emptyEl.appendChild(document.createTextNode(". Try a shorter word, or the kanji."));
        }
      }
      if (!q) body.scrollTop = 0;
    }

    /* ----- Open / close ----- */
    function focusables() {
      return Array.prototype.slice.call(panel.querySelectorAll(FOCUSABLE))
        .filter(function (el) { return el.offsetParent !== null || el === search; });
    }

    function isPhone() {
      return window.matchMedia("(max-width: 620px)").matches;
    }

    /* iOS Safari ignores `body { overflow: hidden }` — the page kept scrolling
       under the open panel, and closing it dumped you somewhere else on the
       page. Pin the body at its current offset instead and restore after. */
    var lockedY = 0;
    function lockScroll() {
      lockedY = window.scrollY || window.pageYOffset || 0;
      document.body.style.position = "fixed";
      document.body.style.top = -lockedY + "px";
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
    }
    function unlockScroll() {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      document.body.style.overflow = "";
      /* `html { scroll-behavior: smooth }` turns this restore into an animation
         that races the reflow and lands at the top of the page instead. Force
         it to jump, then hand smooth scrolling back. */
      var prev = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, lockedY);
      document.documentElement.style.scrollBehavior = prev;
    }

    function open() {
      if (document.documentElement.classList.contains("gl-open")) return;
      lastFocus = document.activeElement;
      panel.removeAttribute("inert");
      backdrop.removeAttribute("inert");
      document.documentElement.classList.add("gl-open");
      tab.setAttribute("aria-expanded", "true");
      lockScroll();
      /* Autofocusing the search field on a phone raised the keyboard over a
         panel that had barely opened, and Safari zoomed the viewport into the
         input on focus (and never zoomed back out). Focus the list instead —
         the field is one tap away. */
      if (search && !isPhone()) search.focus();
      else body.focus();
    }

    function close() {
      if (!document.documentElement.classList.contains("gl-open")) return;
      document.documentElement.classList.remove("gl-open");
      tab.setAttribute("aria-expanded", "false");
      unlockScroll();
      panel.setAttribute("inert", "");
      backdrop.setAttribute("inert", "");
      if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
      else tab.focus();
    }

    render();

    // Keep the tab clear of the homepage hero's decorative right rail.
    var rightRail = document.querySelector(".rail--right");
    if (rightRail && "IntersectionObserver" in window) {
      new IntersectionObserver(function (ents) {
        document.documentElement.classList.toggle("gl-rail", ents[0].isIntersecting);
      }, { threshold: 0 }).observe(rightRail);
    }

    tab.addEventListener("click", open);
    /* The rail tab is hidden on phones, so the glossary is also reachable from
       the burger drawer and the footer. Opening from the drawer has to shut the
       drawer first, or it sits behind the panel and is still there on close. */
    Array.prototype.forEach.call(document.querySelectorAll("[data-glossary-open]"), function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        var burger = document.getElementById("mnavBurger");
        var drawerPanel = document.getElementById("mnavDrawer");
        if (drawerPanel && !drawerPanel.hidden) {
          drawerPanel.hidden = true;
          document.documentElement.classList.remove("drawer-open");
          if (burger) {
            burger.setAttribute("aria-expanded", "false");
            burger.setAttribute("aria-label", "Open menu");
          }
        }
        open();
      });
    });
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    if (search) search.addEventListener("input", filter);
    if (clearBtn) clearBtn.addEventListener("click", function () {
      search.value = "";
      filter();
      search.focus();
    });

    panel.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });

    // Esc closes. Registered on document so it works even if focus escaped.
    // Stops propagation so the nav's own Esc handler doesn't also fire.
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.documentElement.classList.contains("gl-open")) {
        e.stopPropagation();
        close();
      }
    }, true);
  })();

  /* ---------- Live conditions: Windansea tide + surf + clock ----------
     Tide: NOAA CO-OPS predictions, station 9410230 (La Jolla, Scripps Pier),
     MLLW datum, 6-minute series — current height, rising/falling, next turn.
     Surf: Open-Meteo marine model, current significant wave height at
     Windansea (32.830, -117.281). Both are free, keyless and CORS-open. */
  (function conditions() {
    var root = document.querySelector('[data-conditions]');
    if (!root) return;
    var clockEl = root.querySelector('[data-clock]');
    var tideEl = root.querySelector('[data-tide]');
    var surfEl = root.querySelector('[data-surf]');
    var TZ = 'America/Los_Angeles';

    var clockFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', second: '2-digit' });
    var shortFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
    function tick() { clockEl.textContent = clockFmt.format(new Date()) + ' PT'; }
    tick(); setInterval(tick, 1000);

    function ymd(d) {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
      return p.replace(/-/g, '');
    }
    // NOAA "lst_ldt" times are La Jolla wall-clock; compare them as wall-clock too.
    function wallNow() {
      var parts = {};
      new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        .formatToParts(new Date()).forEach(function (x) { parts[x.type] = x.value; });
      return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
    }
    function parseWall(t) { var m = t.match(/(\d+)-(\d+)-(\d+) (\d+):(\d+)/); return Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]); }
    function wallLabel(ms) { var d = new Date(ms); var h = d.getUTCHours(), m = d.getUTCMinutes(); return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); }

    function loadTide() {
      var url = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=9410230&product=predictions' +
        '&datum=MLLW&interval=6&units=english&time_zone=lst_ldt&format=json&application=otoroclub&begin_date=' +
        ymd(new Date(Date.now() - 864e5)) + '&range=72';
      return fetch(url).then(function (r) { return r.json(); }).then(function (d) {
        var s = (d.predictions || []).map(function (p) { return { t: parseWall(p.t), v: parseFloat(p.v) }; });
        var now = wallNow(), i = 0;
        while (i < s.length - 1 && s[i + 1].t <= now) i++;
        if (!s[i + 1]) return;
        var cur = s[i].v, rising = s[i + 1].v > cur, next = null;
        for (var k = i + 1; k < s.length - 1; k++) {
          if (rising ? s[k + 1].v < s[k].v : s[k + 1].v > s[k].v) { next = s[k]; break; }
        }
        tideEl.textContent = 'Tide ' + cur.toFixed(1) + ' ft ' + (rising ? 'rising' : 'falling');
        tideEl.hidden = false;
        var nextEl = root.querySelector('[data-tide-next]');
        if (next && nextEl) { nextEl.textContent = (rising ? 'High ' : 'Low ') + wallLabel(next.t); nextEl.hidden = false; }
      });
    }
    function loadSurf() {
      var url = 'https://marine-api.open-meteo.com/v1/marine?latitude=32.830&longitude=-117.281' +
        '&current=wave_height,wave_period&timezone=America%2FLos_Angeles';
      return fetch(url).then(function (r) { return r.json(); }).then(function (d) {
        var c = d.current || {};
        if (typeof c.wave_height !== 'number') return;
        var ft = c.wave_height * 3.28084, lo = Math.max(0, Math.floor(ft)), hi = Math.max(1, Math.ceil(ft));
        if (hi === lo) hi = lo + 1;
        var txt = 'Surf ' + lo + '\u2013' + hi + ' ft';
        surfEl.textContent = txt;
        if (c.wave_period) {   /* no "@" here: Hamilton draws it as [at] */
          var per = document.createElement('span');
          per.className = 'ul-period';
          per.textContent = ', ' + Math.round(c.wave_period) + ' sec';
          surfEl.appendChild(per);
        }
        surfEl.hidden = false;
      });
    }
    function refresh() { loadTide().catch(function () {}); loadSurf().catch(function () {}); }
    refresh(); setInterval(refresh, 10 * 60 * 1000);
  })();

  /* The site has no forms — inquiries go by email (mailto). Nothing to wire. */
})();

/* ===================== BUILD-YOUR-CEREMONY WELCOME (Dec 17 2026) ===================== */
(function () {
  var pop = document.getElementById("bpop");
  if (!pop) return;
  var KEY = "otoro.buildPopSeen";
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  if (/^\/legal/.test(location.pathname) || location.hash === "#build") return;
  var shown = false, lastFocus = null;
  function seen() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  function open() {
    if (shown) return; shown = true; seen();
    window.removeEventListener("scroll", onScroll);
    lastFocus = document.activeElement;
    pop.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      pop.classList.add("is-open");
      var go = pop.querySelector("[data-bpop-go]"); if (go) go.focus({ preventScroll: true });
    }); });
    document.addEventListener("keydown", onKey);
  }
  function close() {
    pop.classList.add("is-closing"); pop.classList.remove("is-open");
    document.removeEventListener("keydown", onKey);
    setTimeout(function () { pop.hidden = true; pop.classList.remove("is-closing"); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }, 650);
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY / max > 0.3) open();
  }
  pop.addEventListener("click", function (e) {
    if (e.target.closest("[data-bpop-close]")) { e.preventDefault(); close(); return; }
    var go = e.target.closest("[data-bpop-go]");
    if (go && /^\/menu(\.html)?$/.test(location.pathname)) {
      e.preventDefault(); close();
      var b = document.getElementById("build"); if (b) b.scrollIntoView({ behavior: "smooth" });
    }
  });
  setTimeout(open, 9000);
  window.addEventListener("scroll", onScroll, { passive: true });
})();

/* ===================== HOME FILM (Dec 17 2026) ===================== */
(function () {
  var v = document.getElementById("homeFilm"), b = document.getElementById("homeFilmSound");
  if (!v) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("autoplay"); v.pause(); v.setAttribute("controls", ""); }
  if (b) b.addEventListener("click", function () {
    v.muted = !v.muted; if (!v.muted && v.paused) v.play();
    b.setAttribute("aria-pressed", String(!v.muted));
  });
  /* Pause while off screen to save battery */
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { if (!v.hasAttribute("controls")) v.play().catch(function () {}); } else v.pause(); });
  }, { threshold: 0.15 }).observe(v);
})();

/* ===================== FLOATING BUILD BUTTON (Dec 17 2026) ===================== */
(function () {
  var fab = document.getElementById("bfab");
  if (!fab) return;
  if (/^\/legal/.test(location.pathname)) { fab.remove(); return; }
  var build = document.getElementById("build"), buildIn = false;
  var onMenu = /^\/menu(\.html)?\/?$/.test(location.pathname);
  function blocked() {
    var cb = document.getElementById("cookiebar"), pop = document.getElementById("bpop");
    return (cb && !cb.hidden && cb.offsetParent !== null) || (pop && !pop.hidden) || document.body.classList.contains("bld-bar-on");
  }
  function sync() { fab.classList.toggle("is-on", scrollY > 320 && !buildIn && !blocked()); }
  if (build && "IntersectionObserver" in window) new IntersectionObserver(function (es) { buildIn = es[0].isIntersecting; sync(); }, { threshold: 0.05 }).observe(build);
  if (onMenu && build) fab.addEventListener("click", function (e) { e.preventDefault(); build.scrollIntoView({ behavior: "smooth" }); });
  window.addEventListener("scroll", sync, { passive: true });
  document.addEventListener("click", function () { setTimeout(sync, 700); });
  setInterval(sync, 1500);
  sync();
})();

/* Home gallery: arrow buttons scroll the 17-photo row one view at a time. */
(function () {
  var row = document.getElementById('homePics');
  if (!row) return;
  var btns = document.querySelectorAll('.ald-pics-btn');
  function sync() {
    var max = row.scrollWidth - row.clientWidth - 2;
    btns.forEach(function (b) { b.disabled = b.dataset.dir === '-1' ? row.scrollLeft <= 2 : row.scrollLeft >= max; });
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      row.scrollBy({ left: Number(b.dataset.dir) * row.clientWidth * 0.8, behavior: 'smooth' });
    });
  });
  row.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
})();

/* Season list: the sold-out nights rise in one after another when scrolled to. */
(function () {
  var list = document.querySelector('.season-list');
  if (!list) return;
  if (!('IntersectionObserver' in window)) { list.classList.add('is-in'); return; }
  new IntersectionObserver(function (es, io) {
    if (es[0].isIntersecting) { list.classList.add('is-in'); io.disconnect(); }
  }, { threshold: 0.25 }).observe(list);
})();

/* ===================== "WHAT DOES OTORO MEAN?" CARD (Dec 20 2026) =====================
   A small place card, bottom right (a slim bar on phones), linking to /about.
   Edit the page list here. Shows after half the page is scrolled or 20 s,
   whichever comes first; once per visit. Closed: back in 30 days. Clicked, or
   /about visited: never again on this browser. Waits while anything else is
   up (cookie bar, menu, glossary, the Build-your-ceremony welcome, typing),
   and steps aside when it would cover the footer, an Inquire button or the
   home film's sound toggle. No personal data stored. No events tracked (the
   site doesn't track clicks yet). */
(function () {
  var SHOW_ON = [/^\/$/, /^\/caviar$/, /^\/products$/, /^\/gallery$/, /^\/faq$/, /^\/occasions(\/.*)?$/, /^\/excursions$/];
  var KEY = "otoro.otoroPop", VISIT = "otoro.otoroPopVisit", DAYS30 = 30 * 864e5;
  var path = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/").replace(/(.)\/$/, "$1") || "/";

  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }
  function done() { set("localStorage", KEY, JSON.stringify({ done: true })); }

  if (/^\/about(\/|$)/.test(path)) { done(); return; }
  if (!SHOW_ON.some(function (re) { return re.test(path); })) return;

  var saved = null;
  try { saved = JSON.parse(get("localStorage", KEY) || "null"); } catch (e) {}
  if (saved && (saved.done || (saved.closed && Date.now() - saved.closed < DAYS30))) return;
  if (get("sessionStorage", VISIT)) return;
  // The Build-your-ceremony welcome is a real pop-up and goes first: if it
  // hasn't been seen yet, it may open on this page, so this card waits for another.
  if (document.getElementById("bpop") && !get("localStorage", "otoro.buildPopSeen")) return;

  var card, ready = false, shown = false, gone = false;

  function busy() {
    var cb = document.getElementById("cookiebar"), bp = document.getElementById("bpop"), gl = document.getElementById("glossaryPanel");
    var a = document.activeElement;
    return (cb && !cb.hidden && cb.getClientRects().length > 0) ||
      (bp && !bp.hidden) ||
      document.documentElement.classList.contains("drawer-open") ||
      (gl && !gl.hasAttribute("inert")) ||
      (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable) && !(card && card.contains(a)));
  }
  function overlaps() {
    var r = card.getBoundingClientRect();
    var guards = document.querySelectorAll(".site-footer, #homeFilmSound, a[href='/inquire'], a[href^='mailto:'].btn, .bld-bar");
    for (var i = 0; i < guards.length; i++) {
      var g = guards[i].getBoundingClientRect();
      if (!g.width || !g.height) continue;
      if (g.left < r.right && g.right > r.left && g.top < r.bottom && g.bottom > r.top) return true;
    }
    return false;
  }
  function lift() {
    var tab = document.getElementById("glossaryTab");
    var h = tab && tab.getClientRects().length ? tab.offsetHeight : 0;
    document.documentElement.style.setProperty("--otp-lift", h + "px");
  }
  function build() {
    card = document.createElement("aside");
    card.className = "otp";
    card.setAttribute("aria-label", "About the name");
    card.innerHTML = '<p class="otp-q">What does otoro mean?</p><a class="otp-go" href="/about">Find out</a>' +
      '<button type="button" class="otp-x" aria-label="Close"><span aria-hidden="true">&times;</span></button>';
    document.body.appendChild(card);
    card.querySelector(".otp-go").addEventListener("click", function () { done(); });
    card.querySelector(".otp-x").addEventListener("click", function () { close(true); });
  }
  function sync() {
    if (!ready || gone) return;
    var show = !busy();
    if (show) { card.classList.add("is-on"); show = !overlaps(); }   // measure in place, then decide
    card.classList.toggle("is-on", show);
    card.inert = !show;
    document.documentElement.classList.toggle("otp-bar-on", show && matchMedia("(max-width: 640px)").matches);
    if (show && !shown) { shown = true; set("sessionStorage", VISIT, "1"); }
  }
  function trigger() {
    if (ready || gone) return;
    ready = true; lift(); build();
    requestAnimationFrame(sync);
  }
  function close(user) {
    gone = true;
    if (user) set("localStorage", KEY, JSON.stringify({ closed: Date.now() }));
    card.classList.remove("is-on"); card.inert = true;
    document.documentElement.classList.remove("otp-bar-on");
  }
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY / max >= 0.5) trigger();
    sync();
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && shown && !gone && card.classList.contains("is-on")) close(true); });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { if (ready) { lift(); sync(); } });
  document.addEventListener("focusin", sync); document.addEventListener("focusout", function () { setTimeout(sync, 0); });
  setTimeout(trigger, 20000);
  setInterval(sync, 1000);
})();
