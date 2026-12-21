/* Venue map — the list + map widget built from data/venues.js (Dec 20 2026, OTO-100).
   The list is real HTML and works on its own. The map is an extra: MapLibre GL JS
   (self-hosted, exact version) and OpenFreeMap tiles load only when the section nears
   the screen, and if anything fails the map is removed and the list carries on.
   No geolocation. No scroll-wheel zoom. Two-finger pan on touch screens. */
(function () {
  "use strict";
  var ML = "/assets/vendor/maplibre-gl-6.23.0/";
  var STYLE = "https://tiles.openfreemap.org/styles/positron";
  var GROUP_PX = 34; // pins closer than this on screen merge into one numbered group
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;

  document.querySelectorAll("[data-vm]").forEach(init);

  function init(root) {
    var data = [];
    try { data = JSON.parse(root.querySelector(".vm-data").textContent); } catch (e) {}
    var byId = {};
    data.forEach(function (d) { byId[d.id] = d; });
    var list = root.querySelector(".vm-list");
    var rows = [].slice.call(root.querySelectorAll(".vm-row[data-id]"));
    var mapBox = root.querySelector(".vm-map");
    var selected = null;
    var map = null, markers = [], maplib = null;

    root.classList.add("is-js");

    /* ---------- List ---------- */
    function rowOf(id) { return root.querySelector('.vm-row[data-id="' + id + '"]'); }

    function select(id, opts) {
      opts = opts || {};
      if (id && !byId[id]) id = null;
      selected = id;
      rows.forEach(function (r) {
        var on = r.dataset.id === id;
        r.classList.toggle("is-sel", on);
        r.querySelector(".vm-btn").setAttribute("aria-expanded", on ? "true" : "false");
      });
      drawPins();
      if (!id) return;
      if (opts.scrollList) scrollListTo(rowOf(id));
      if (opts.moveMap) moveTo(byId[id]);
    }

    // Scroll only the list (desktop, where it scrolls inside the frame). On phones the
    // list is part of the page, so leave the page where it is.
    function scrollListTo(row) {
      if (!row) return;
      if (list.scrollHeight > list.clientHeight + 4 && getComputedStyle(list).overflowY !== "visible") {
        var top = row.offsetTop - list.offsetTop - 8;
        list.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      }
    }

    rows.forEach(function (r) {
      r.querySelector(".vm-btn").addEventListener("click", function () {
        var id = r.dataset.id;
        if (selected === id) { select(null); return; }
        select(id, { moveMap: true });
      });
    });

    // Type filters (only rendered once more than one type is published)
    root.querySelectorAll(".vm-filter").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.dataset.type;
        root.querySelectorAll(".vm-filter").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        rows.forEach(function (r) { r.hidden = !(t === "all" || r.dataset.type === t); });
        if (selected && rowOf(selected).hidden) select(null);
        drawPins();
        fitAll();
      });
    });

    // #map-roam opens with that venue selected.
    function fromHash() {
      var m = /^#map-([a-z0-9-]+)$/.exec(location.hash);
      if (m && byId[m[1]]) select(m[1], { moveMap: true });
    }
    window.addEventListener("hashchange", fromHash);
    fromHash();

    /* ---------- Map ---------- */
    function visible() {
      return data.filter(function (d) {
        var r = rowOf(d.id);
        return d.lat != null && d.lng != null && r && !r.hidden;
      });
    }

    function fail() {
      if (map) { try { map.remove(); } catch (e) {} map = null; }
      root.classList.add("vm--nomap");
      if (mapBox && mapBox.parentNode) mapBox.parentNode.removeChild(mapBox);
    }

    function webgl() {
      try {
        var c = document.createElement("canvas");
        return !!(window.WebGL2RenderingContext && c.getContext("webgl2")) || !!(window.WebGLRenderingContext && c.getContext("webgl"));
      } catch (e) { return false; }
    }

    // Brand-book base map: paper land, pale grey-green water, white roads, Club green labels.
    function brand(style) {
      var GREEN = "#1C3E28", PAPER = "#F3F3EF", WATER = "#D9E2DC", PARK = "#E2E9E1", ROAD = "#FFFFFF", CASE = "#E4E5DF";
      var hide = /^(building|railway|aeroway|landcover_ice|landcover_glacier|road_shield|highway-shield|boundary_disputed|label_country|label_state)/;
      style.layers = style.layers.filter(function (l) { return !hide.test(l.id) && l.type !== "raster"; });
      style.layers.forEach(function (l) {
        var p = l.paint = l.paint || {};
        if (l.type === "background") p["background-color"] = PAPER;
        else if (l.id === "water") p["fill-color"] = WATER;
        else if (l.id === "waterway") p["line-color"] = WATER;
        else if (l.id === "park" || l.id === "landcover_wood") { p["fill-color"] = PARK; p["fill-opacity"] = 1; }
        else if (l.id === "landuse_residential") p["fill-color"] = PAPER;
        else if (l.type === "line" && /casing/.test(l.id)) p["line-color"] = CASE;
        else if (l.type === "line" && /^(highway|tunnel|road)/.test(l.id)) p["line-color"] = ROAD;
        else if (l.id === "boundary_2" || l.id === "boundary_3") p["line-color"] = "rgba(28,62,40,.25)";
        if (l.type === "symbol") {
          p["text-color"] = GREEN;
          p["text-halo-color"] = PAPER;
          p["text-halo-width"] = 1.2;
          if (l.layout) delete l.layout["icon-image"];
        }
      });
      return style;
    }

    function start() {
      if (map || !mapBox) return;
      if (!webgl()) { fail(); return; }
      var timer = setTimeout(fail, 15000);
      var css = document.createElement("link");
      css.rel = "stylesheet"; css.href = ML + "maplibre-gl.css";
      document.head.appendChild(css);
      Promise.all([
        import(ML + "maplibre-gl.mjs"),
        fetch(STYLE).then(function (r) { if (!r.ok) throw new Error("style " + r.status); return r.json(); }),
      ]).then(function (res) {
        maplib = res[0].default || res[0];
        var opts = {
          container: mapBox.querySelector(".vm-canvas"),
          style: brand(res[1]),
          bounds: bounds(visible()) || undefined,
          fitBoundsOptions: { padding: pad() },
          center: [-117.2, 32.76], zoom: 10,
          maxZoom: 17, minZoom: 8,
          scrollZoom: false,
          dragRotate: false, pitchWithRotate: false, touchPitch: false,
          cooperativeGestures: coarse,
          attributionControl: { compact: false },
          fadeDuration: reduce ? 0 : 300,
        };
        if (coarse) opts.locale = { "CooperativeGesturesHandler.MobileHelpText": "Use two fingers to move the map." };
        map = new maplib.Map(opts);
        map.touchZoomRotate.disableRotation();
        map.keyboard.disableRotation();
        map.addControl(new maplib.NavigationControl({ showCompass: false }), "top-right");
        // Before the first load, any error means no map. After it, a stray tile error is ignored.
        var ready = false;
        map.on("error", function () { if (!ready) { clearTimeout(timer); fail(); } });
        map.on("load", function () {
          ready = true;
          clearTimeout(timer);
          root.classList.add("vm--ready");
          drawPins();
          if (selected) moveTo(byId[selected]);
        });
        map.on("moveend", drawPins);
        map.on("resize", drawPins);
      }).catch(function () { clearTimeout(timer); fail(); });
    }

    function pad() {
      var w = mapBox.clientWidth;
      return w < 480 ? 44 : 70;
    }
    function bounds(pts) {
      if (!pts.length) return null;
      var w = 180, s = 90, e = -180, n = -90;
      pts.forEach(function (d) { w = Math.min(w, d.lng); e = Math.max(e, d.lng); s = Math.min(s, d.lat); n = Math.max(n, d.lat); });
      return [[w, s], [e, n]];
    }
    function fitAll() {
      if (!map) return;
      var b = bounds(visible());
      if (b) map.fitBounds(b, { padding: pad(), maxZoom: 14, duration: reduce ? 0 : 700 });
    }
    function moveTo(d) {
      if (!map || !d || d.lat == null) return;
      var z = Math.max(map.getZoom(), 15);
      var o = { center: [d.lng, d.lat], zoom: z };
      if (reduce) map.jumpTo(o); else map.flyTo(Object.assign(o, { duration: 900, essential: false }));
    }

    // Numbered pins, grouped in screen space when they would overlap.
    function drawPins() {
      if (!map || !maplib) return;
      var focusId = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.pin : null;
      markers.forEach(function (m) { m.remove(); });
      markers = [];
      var pts = visible().map(function (d) { return { d: d, p: map.project([d.lng, d.lat]) }; });
      var groups = [];
      pts.forEach(function (pt) {
        var g = groups.find(function (g) { return Math.hypot(g.p.x - pt.p.x, g.p.y - pt.p.y) < GROUP_PX; });
        if (g) { g.items.push(pt.d); g.p = { x: (g.p.x * (g.items.length - 1) + pt.p.x) / g.items.length, y: (g.p.y * (g.items.length - 1) + pt.p.y) / g.items.length }; }
        else groups.push({ p: pt.p, items: [pt.d] });
      });
      groups.forEach(function (g) {
        var el = document.createElement("button");
        el.type = "button";
        el.className = "vm-pin";
        var key;
        if (g.items.length === 1) {
          var d = g.items[0];
          key = d.id;
          el.textContent = d.n;
          el.setAttribute("aria-label", d.name + ", " + d.area);
          el.classList.toggle("is-sel", d.id === selected);
          el.addEventListener("click", function (e) { e.stopPropagation(); select(d.id, { scrollList: true }); });
        } else {
          key = "g:" + g.items.map(function (d) { return d.id; }).join(",");
          el.classList.add("vm-pin--group");
          el.textContent = g.items.length;
          el.setAttribute("aria-label", g.items.length + " venues: " + g.items.map(function (d) { return d.name; }).join(", ") + ". Zoom in.");
          el.classList.toggle("is-sel", g.items.some(function (d) { return d.id === selected; }));
          el.addEventListener("click", function (e) {
            e.stopPropagation();
            map.fitBounds(bounds(g.items), { padding: pad() + 40, maxZoom: 17, duration: reduce ? 0 : 700 });
          });
        }
        el.dataset.pin = key;
        var ll = map.unproject([g.p.x, g.p.y]);
        markers.push(new maplib.Marker({ element: el }).setLngLat(ll).addTo(map));
        if (focusId && focusId === key) el.focus({ preventScroll: true });
      });
    }

    // On the page that holds the activation builder, "Plan an activation here" picks the
    // venue in place instead of reloading the page.
    var builder = document.getElementById("activation");
    if (builder) root.addEventListener("click", function (e) {
      var a = e.target.closest('a[href*="?venue="]');
      if (!a) return;
      var id = (/[?&]venue=([a-z0-9-]+)/.exec(a.getAttribute("href")) || [])[1];
      var radio = id && builder.querySelector('input[name="venue"][value="' + id + '"]');
      if (!radio) return;
      e.preventDefault();
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
      var target = document.getElementById("brand");
      if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      setTimeout(function () { radio.focus({ preventScroll: true }); }, reduce ? 0 : 700);
    });

    var allBtn = root.querySelector(".vm-all");
    if (allBtn) allBtn.addEventListener("click", fitAll);

    if (!mapBox) return;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); start(); }
      }, { rootMargin: "600px 0px" });
      io.observe(root);
    } else start();
  }
})();
