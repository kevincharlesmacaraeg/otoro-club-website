/* Club Caviar by Otoro Club: /club-caviar only. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var stages = [].slice.call(document.querySelectorAll("[data-stage]"));
  var navs = [].slice.call(document.querySelectorAll(".cc-nav a"));
  var active = -1;                       // lineup row being pointed at
  var stage = 0, prev = 0, mixT = 1;     // the picture on the dots, and the one it came from
  var kick = function () {};             // asks the canvas for a new frame

  /* ---- which section is on screen ---- */
  function read() {
    // Halfway: by then the headline has left the screen, so it never sits on the story dots.
    var line = innerHeight * 0.5, now = stages[0];
    stages.forEach(function (el) { if (el.getBoundingClientRect().top <= line) now = el; });
    var s = +now.dataset.stage;
    if (s !== stage) { prev = stage; stage = s; mixT = reduce.matches ? 1 : 0; }
    var sec = now.closest("[data-nav]"), id = sec ? "#" + sec.dataset.nav : "";
    navs.forEach(function (a) {
      if (a.getAttribute("href") === id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    kick();
  }
  addEventListener("scroll", read, { passive: true });
  addEventListener("resize", read);

  /* ---- lineup rows light their bead ---- */
  [].forEach.call(document.querySelectorAll(".cc-tins li"), function (li, i, all) {
    function on() { [].forEach.call(all, function (o) { o.classList.toggle("is-on", o === li); }); active = i; kick(); }
    ["pointerenter", "focus", "click"].forEach(function (e) { li.addEventListener(e, on); });
  });

  /* ---- the dots ---- */
  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes; uniform float uDpr, uCell, uTime, uMix, uTop, uBase, uScroll, uOn, uGape, uLid; uniform vec3 uSpoon; uniform vec2 uPtr;",
    "uniform int uA, uB; uniform sampler2D uP1, uP2, uP3; uniform vec2 uS1, uS2;",
    // Brand paper, Club gold and roe. ink is whatever the current dot is printed in.
    "const vec3 PAPER = vec3(.953, .953, .937), GOLD = vec3(.812, .667, .443), ROE = vec3(1., .29, .11); vec3 ink;",
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
    // One bead. p is measured from its center; the light sits up and to the left.
    "float bead(vec2 p, float R, float k){",
    "  float a = atan(p.y, p.x);",
    "  R *= 1. + k * (.006 * sin(a * 2. + uTime * .7) + .004 * sin(a * 3. - uTime * .9));",
    "  float r = length(p) / R; if (r > 1.) return 0.;",
    "  vec3 n = vec3(p / R, sqrt(1. - r * r));",
    "  vec3 L = normalize(vec3(-.42 + uPtr.x * .1, -.62 + uPtr.y * .1, .62));",
    "  float d = max(dot(n, L), 0.);",
    "  float b = .05 + .10 * d;",
    "  b += .50 * pow(smoothstep(.66, 1., r), 2.6);",                                     // soft bright rim
    "  b += .42 * pow(max(dot(n, normalize(vec3(.50, .62, .42))), 0.), 3.);",             // light coming out the far side
    "  b += .16 * pow(max(dot(n, normalize(vec3(.62, -.30, .60))), 0.), 5.);",
    "  vec2 e = n.xy - vec2(.23 + .03 * sin(uTime * .23), -.46 + .025 * cos(uTime * .19));", // the eye: a soft shadow inside
    "  b *= mix(.05, 1., smoothstep(.08, .34, length(e * vec2(1., 1.1))));",
    "  b += .26 * pow(d, 26.) + 1.1 * smoothstep(.9875, .9925, d);",                      // the highlight
    "  b += .8 * smoothstep(.9968, .9985, dot(n, normalize(L + vec3(.30, -.10, .02))));", // and its small echo
    "  return b;",
    "}",
    // Ordered dither: an 8 by 8 threshold grid, so tone comes from how many dots print, not their size.
    "float bayer(vec2 c){",
    "  vec2 g = mod(floor(c / uCell), 8.); float v = 0., w = 32.;",
    "  for (int i = 0; i < 3; i++) { vec2 h = mod(g, 2.); v += w * (h.x == h.y ? h.x : 2. + h.y) / 2.; g = floor(g / 2.); w /= 4.; }",
    "  return (v + .5) / 64.;",
    "}",
    // Black caviar: a dark bead, so it prints as a faint body, a black edge and one wet highlight.
    "void egg(vec2 p, vec2 o, inout float b){",
    "  vec2 d = (p - o) / 35.; float r = length(d); if (r > 1.) return;",
    "  b = r > .84 ? 0. : length(d + vec2(.24, .28)) < .27 ? 1. : .05 + .16 * smoothstep(.2, 1.1, dot(d, vec2(.6, .8)));",
    "}",
    // The spoon, side on. p is measured from the middle of the bowl.
    "float bowl(vec2 p){",
    "  float b = 0.;",
    "  if (uSpoon.z > .5) { ink = PAPER; egg(p, vec2(-30., -66.), b); egg(p, vec2(33., -68.), b); egg(p, vec2(-62., -12.), b); egg(p, vec2(63., -12.), b); egg(p, vec2(0., -18.), b); }",
    "  if (p.y > 0. && length(p / vec2(104., 54.)) < 1.) { ink = GOLD; b = p.y < 12. ? 1. : .5; }",
    "  return b;",
    "}",
    "float handle(vec2 p){",                                                              // distance to the handle's edge
    "  vec2 a = vec2(92., 5.), d = vec2(.966, -.259); float t = clamp(dot(p - a, d), 0., 470.);",
    "  return length(p - a - d * t) - mix(8., 15., t / 470.);",
    "}",
    // The Otoro Club tuna. Art units are the logo file's own, 1080 square; the mouth points up.
    "float fish(vec2 c){",
    "  float k = (uBase - uTop) / 810.; vec2 p = vec2((c.x - uRes.x * .5) / k + 602., (c.y - uBase) / k + 990.);",
    "  if (p.y > 992.) return 0.;",
    "  vec2 sp = p - uSpoon.xy; float h = handle(sp);",
    "  if (h < 0.) { ink = GOLD; return .95; }",
    "  if (h < 9. && sp.x > 104.) return 0.;",
    // Mouth: open or close the wedge between the jaws around the corner of the mouth.
    "  p *= .9; vec2 o = vec2(506., 386.), v = p - o; float an = degrees(atan(v.x, -v.y)), len = length(v);",
    "  float L = mix(21., -9., uGape), Q = mix(22., 44., uGape);",
    "  if (abs(an) < 100.) {",
    "    if (an < L) an = -100. + (an + 100.) * 91. / (L + 100.);",
    "    else if (an < Q) an = -9. + (an - L) / (Q - L) * 53.;",
    "    else an = 100. - (100. - an) * 56. / (100. - Q);",
    "    p = o + len * vec2(sin(radians(an)), -cos(radians(an)));",
    "  }",
    "  vec4 t = texture2D(uP3, p / 1080.);",
    "  float line = step(.45, t.r), body = step(.5, t.g);",
    // Eyelid: skin comes down over the eye and leaves a curved lash line.
    "  vec2 e = (p - vec2(629., 541.)) / vec2(84., 82.); float q = dot(e, e);",
    "  if (q < 1. && uLid > .02) {",
    "    float edge = (-1. + 1.62 * uLid) * sqrt(1. - e.x * e.x);",
    "    if (e.y < edge + .24) line = step(edge, e.y);",
    "    else if (uLid > .9) line = 0.;",
    "  }",
    "  if (body < .5) return bowl(sp);",                                                  // the bowl goes in behind the jaws
    "  if (line > .5) { ink = PAPER; return .697; }",
    "  ink = GOLD; float tone = .80 - .42 * smoothstep(300., 700., p.x) + .22 * smoothstep(420., 860., p.y);",
    "  return tone > bayer(c) ? .697 : 0.;",
    "}",
    "float photo(sampler2D t, vec2 s, vec2 c, vec2 f){",
    "  float k = max(uRes.x / s.x, uRes.y / s.y); vec2 u = (c - uRes * f) / (s * k) + f;",
    "  float b = texture2D(t, u).r; ink = mix(GOLD, PAPER, smoothstep(.35, .8, b)); return b;",
    "}",
    "float isRoe(float i){ return i > 2.5 && i < 5.5 ? 1. : 0.; }",
    "float row7(vec2 c){",
    "  float W = min(uRes.x * .94, 1200.), g = W / 7., i = floor((c.x - (uRes.x - W) * .5) / g);",
    "  if (i < 0. || i > 6.) return 0.;",
    "  vec2 o = vec2((uRes.x - W) * .5 + (i + .5) * g, uRes.x < 760. ? uRes.y * .22 : uRes.y * .235);",
    "  float hit = 1. - step(.5, abs(i - uOn)), R = min(g * .42, uRes.y * .1);",
    "  float b = bead(c - o, R * (1. + .1 * hit), 0.); if (isRoe(i) > .5) ink = ROE;",
    "  return b * (uOn < 0. ? .9 : mix(.42, 1.35, hit)) + (b > 0. ? .16 * hit : 0.);",
    "}",
    // An open tin from above: a metal rim, a dark gap, then beads packed edge to edge.
    "float tin(vec2 c){",
    "  float R = min(uRes.y * .43, uRes.x * .43); vec2 p = c - vec2(uRes.x * .5, uRes.y * .45);",
    "  float r = length(p) / R; if (r > 1.) return 0.;",
    "  float lit = .5 + .5 * dot(p / (R * r + .01), normalize(vec2(-.5, -.8)));",
    "  if (r > .935) { ink = GOLD; return .22 + .75 * lit * lit; }",
    "  if (r > .895) return 0.;",
    "  float s = uCell * (uRes.x < 760. ? 6. : 7.), best = 9., tone = 0.; vec2 q = p / s, rel = vec2(0.);",
    "  float ry = floor(q.y / .866);",
    "  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {",
    "    float y = ry + float(j), x = floor(q.x - .5 * mod(y, 2.)) + float(i); vec2 id = vec2(x, y);",
    "    vec2 m = vec2(x + .5 + .5 * mod(y, 2.), (y + .5) * .866) + .14 * (vec2(hash(id), hash(id + 7.)) - .5);",
    "    float d = length(q - m); if (d < best) { best = d; rel = q - m; tone = hash(id + 3.); }",
    "  }",
    "  float b = best > .47 ? 0. : .13 + .12 * tone;",
    "  b += (.65 + .5 * tone) * (1. - smoothstep(.13, .21, length(rel + vec2(.12, .13))));",
    "  return b * (.55 + .6 * lit) * (1. - .35 * smoothstep(.7, .9, r));",
    "}",
    "float scene(int s, vec2 c){",
    "  ink = PAPER; if (s == 0) return fish(c);",
    "  if (s == 1) { float R = max(uRes.x, uRes.y) * .95; return .8 * bead(c - vec2(uRes.x * .62, uRes.y * 1.02 - uScroll * .08), R, .6); }",
    "  if (s == 2) return photo(uP1, uS1, c, vec2(.5, .32));",
    "  if (s == 3) return photo(uP2, uS2, c, vec2(.5, .62));",
    "  if (s == 4) return row7(c);",
    "  if (s == 6) { ink = GOLD; float R = min(uRes.y * .27, uRes.x * .36); return 1.15 * bead(c - vec2(uRes.x * .5, uRes.y * .36), R, .7); }",
    "  return tin(c);",
    "}",
    "void main(){",
    "  vec2 f = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;",
    "  vec2 c = (floor(f / uCell) + .5) * uCell;",
    "  float b = scene(uB, c); vec3 col = ink;",
    "  if (uMix < 1.) { float a0 = scene(uA, c); col = mix(ink, col, step(a0 * (1. - uMix), b * uMix)); b = mix(a0, b, uMix); }",
    "  float r = floor(sqrt(clamp(b, 0., 1.)) * 6. + .15 + .7 * bayer(c)) / 6. * uCell * .5;",
    "  float a = r > 0. ? clamp((r - length(f - c)) * uDpr + .5, 0., 1.) : 0.;",
    "  gl_FragColor = vec4(mix(vec3(.0275, .0314, .0392), col, a), 1.);",
    "}"
  ].join("\n");

  (function dots() {
    var wrap = $("ccStill"), cv = $("ccCanvas"), h1 = $("ccH1"), gl = null;
    try { gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); } catch (e) {}
    function off() { wrap.classList.add("is-off"); kick = function () {}; }
    if (!gl) return off();
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return off();
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["uP3", "uBase", "uGape", "uLid", "uSpoon", "uRes", "uDpr", "uCell", "uTime", "uMix", "uTop", "uScroll", "uOn", "uPtr", "uA", "uB", "uP1", "uP2", "uS1", "uS2"]
      .forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });

    function photo(unit, src, size) {
      gl.activeTexture(gl.TEXTURE0 + unit); var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
      if (size) gl.uniform2f(U[size], 720, 540);
      var im = new Image();
      im.onload = function () {
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        if (size) gl.uniform2f(U[size], im.width, im.height); kick();
      };
      return function () { if (!im.src) im.src = src; };
    }
    var loads = [photo(0, "/assets/club-caviar/study.jpg", "uS1"), photo(1, "/assets/club-caviar/drops.jpg", "uS2")];
    photo(2, "/assets/club-caviar/fish.png")();
    gl.uniform1i(U.uP3, 2); gl.uniform1i(U.uP1, 0); gl.uniform1i(U.uP2, 1);
    addEventListener("scroll", function () { loads.forEach(function (f) { f(); }); }, { once: true, passive: true });

    var W, H, D, cell, unit = 1, raf = 0, last = 0, ptr = [0, 0], to = [0, 0];
    function size() {
      D = Math.min(devicePixelRatio || 1, 2); W = wrap.clientWidth; H = wrap.clientHeight;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, D); cell = W < 760 ? 4 : 5; gl.uniform1f(U.uCell, cell);
      // The fish stands on the bottom edge, as wide as the screen allows, always clear of the headline.
      var base = Math.min(innerHeight, H), bottom = h1.getBoundingClientRect().bottom + scrollY;
      gl.uniform1f(U.uBase, base + 6);
      var tall = Math.min(base - bottom - 92, W * (W < 760 ? 0.9 : 0.6)); unit = (tall + 6) / 810;
      gl.uniform1f(U.uTop, base - tall);
      kick();
    }
    /* One loop: blink, open wide, the spoon comes in, bite, the spoon leaves empty, chew, blink.
       It starts and ends on the logo as drawn. */
    var LOOP = 8.4;
    function ease(a, b, t) { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
    function keys(t, k) { for (var i = 1; i < k.length; i++) if (t < k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease(k[i - 1][0], k[i][0], t); return k[k.length - 1][1]; }
    var GAPE = [[0, 1], [1.5, 1], [2.2, 1.35], [2.95, 1.35], [3.1, .1], [3.45, .1], [3.62, .7], [3.95, .7], [4.15, 0], [4.45, .4], [4.7, 0], [4.95, .4], [5.2, 0], [5.9, 0], [6.7, 1]];
    var IN = [[0, 1], [1.3, 1], [2.45, 0], [3.8, 0], [4.9, 1]];           // 1 is off the right edge, 0 is over the mouth
    var DIP = [[0, 0], [2.35, 0], [2.9, 1], [3.5, 1], [3.85, 0]];         // 0 is above the jaws, 1 is in the bite
    function blink(t, at) { return ease(at, at + .11, t) - ease(at + .19, at + .36, t); }
    function act(t) {
      t = reduce.matches ? 0 : t % LOOP;
      var away = 602 + W / 2 / unit + 110, x = keys(t, IN), y = keys(t, DIP);
      gl.uniform1f(U.uGape, keys(t, GAPE));
      gl.uniform1f(U.uLid, Math.min(1, blink(t, .7) + blink(t, 3.12) + blink(t, 5.35) + blink(t, 7.4)));
      gl.uniform3f(U.uSpoon, 690 + (away - 690) * x - 56 * y, 108 + 150 * y, t < 3.2 ? 1 : 0);
    }
    function frame(t) {
      raf = 0;
      var live = (stage < 2 || stage === 6) && !reduce.matches, moving = mixT < 1;
      if (!moving && live && t - last < 32) { raf = requestAnimationFrame(frame); return; }
      var dt = Math.min(t - last, 50); last = t;
      if (moving) mixT = Math.min(1, mixT + dt / 450);
      ptr[0] += (to[0] - ptr[0]) * 0.08; ptr[1] += (to[1] - ptr[1]) * 0.08;
      act(t / 1000);
      gl.uniform1f(U.uTime, reduce.matches ? 0 : t / 1000);
      gl.uniform1f(U.uScroll, reduce.matches ? 0 : Math.max(0, scrollY - H));
      gl.uniform1f(U.uMix, mixT); gl.uniform1i(U.uA, prev); gl.uniform1i(U.uB, stage);
      gl.uniform1f(U.uOn, active); gl.uniform2f(U.uPtr, ptr[0], ptr[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if ((live || moving) && !document.hidden) raf = requestAnimationFrame(frame);
    }
    kick = function () { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
    addEventListener("resize", size);
    addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch" || reduce.matches) return;
      to = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1];
    }, { passive: true });
    document.addEventListener("visibilitychange", function () { kick(); });
    cv.addEventListener("webglcontextlost", off);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    size();
  })();
  read();

  /* ---- typing ----
     Each display line types once as it scrolls in, one line at a time per panel. A line scrolled past
     finishes at once. The words stay in the page throughout, so screen readers get the full text.
     The headline, body copy and email button never wait. */
  (function typing() {
    if (reduce.matches || !window.IntersectionObserver) return;
    var CPS = 48, STOP = 170;            // letters a second, and the rest after a full stop
    var els = [].slice.call(document.querySelectorAll(".cc-beats > span, .cc-label, .cc main h2:not(.cc-sr), .cc-card h3, .cc-kevin, .cc-star, .cc-edition, .cc-notes h3, .cc-notes dd, .cc-big--gap"));
    var queues = new Map();

    function prepare(el) {
      var bits = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = walk.nextNode())) if (n.data.trim()) bits.push(n);
      bits = bits.map(function (node) {
        var rest = document.createElement("span"), text = node.data;
        rest.className = "cc-wait"; rest.textContent = text;
        node.data = ""; node.parentNode.insertBefore(rest, node.nextSibling);
        return { node: node, rest: rest, text: text };
      });
      var boxes = [].slice.call(el.querySelectorAll("strong"));
      if (el.classList.contains("cc-edition")) boxes.push(el);
      boxes.forEach(function (b) { b.classList.add("cc-untyped"); });
      return { el: el, bits: bits, boxes: boxes, done: false, queued: false };
    }
    function finish(job) {
      if (job.done) return;
      job.done = true;
      job.bits.forEach(function (b) { b.node.data = b.text; b.rest.remove(); });
      job.boxes.forEach(function (b) { b.classList.remove("cc-untyped"); });
      seen.unobserve(job.el);
    }
    function type(job, next) {
      var i = 0, at = 0, due = performance.now();
      function step(now) {
        if (job.done) return next();
        while (due <= now) {
          var b = job.bits[i];
          if (!b) { finish(job); return next(); }
          if (!at) job.boxes.forEach(function (x) { if (x.contains(b.node)) x.classList.remove("cc-untyped"); });
          var ch = b.text.charAt(at++);
          b.node.data = b.text.slice(0, at); b.rest.textContent = b.text.slice(at); b.rest.classList.add("is-now");
          due += ch === "." ? STOP : 1000 / CPS;
          if (at >= b.text.length) { b.rest.classList.remove("is-now"); i++; at = 0; }
        }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function run(q) {
      var job = q.jobs.shift();
      if (!job) { q.busy = false; return; }
      q.busy = true; type(job, function () { run(q); });
    }
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        var job = jobs.get(e.target);
        if (!e.isIntersecting) { if (e.boundingClientRect.bottom < 0) finish(job); return; }
        if (job.queued) return;
        job.queued = true;
        var key = job.el.closest(".cc-panel, .cc-card"), q = queues.get(key);
        if (!q) queues.set(key, q = { jobs: [], busy: false });
        q.jobs.push(job);
        if (!q.busy) run(q);
      });
    }, { rootMargin: "0px 0px -14% 0px" });
    var jobs = new Map(els.map(function (el) { return [el, prepare(el)]; }));
    els.forEach(function (el) { seen.observe(el); });
  })();

  /* ---- back to Otoro Club: the page tears, dithers away to Club green, then the main site loads ----
     Bright bands stay thin and few, so no large area flashes. Skipped with reduced motion. */
  (function leave() {
    var MS = 950, B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
    var GREEN = [28, 62, 40], DEEP = [20, 45, 29], SPARK = [[207, 170, 113], [243, 243, 239], [255, 74, 28]];
    var parts = document.querySelectorAll(".cc-head, .cc-nav, .cc-still, .cc main, .cc-foot"), cv = null, timer = 0;
    function reset() {
      clearInterval(timer); if (cv) cv.remove(); cv = null;
      [].forEach.call(parts, function (el) { el.style.transform = ""; });
    }
    function go(href) {
      var cell = innerWidth < 760 ? 6 : 8, w = Math.ceil(innerWidth / cell), h = Math.ceil(innerHeight / cell), start = performance.now();
      cv = document.createElement("canvas"); cv.className = "cc-leave"; cv.width = w; cv.height = h; cv.setAttribute("aria-hidden", "true");
      document.body.appendChild(cv);
      var cx = cv.getContext("2d"), im = cx.createImageData(w, h), d = im.data;
      function step() {
        var t = Math.min(1, (performance.now() - start) / MS), y = 0;
        while (y < h) {                                         // one torn band at a time
          var tall = 1 + Math.floor(Math.random() * Math.random() * 16), hot = Math.random() < .22 * (1 - t);
          if (hot) tall = Math.min(tall, 4);
          var slip = Math.floor((Math.random() - .5) * 24), cover = t * t * 1.1 + (hot ? .3 : 0);
          var ink = hot ? SPARK[Math.floor(Math.random() * 3)] : Math.random() < t ? GREEN : DEEP;
          for (var end = Math.min(h, y + tall); y < end; y++) for (var x = 0; x < w; x++) {
            var i = (y * w + x) * 4;
            if (t < 1 && cover <= (B[(y & 7) * 8 + ((x + slip) & 7)] + .5) / 64) { if (d[i + 3] && Math.random() < .5) continue; d[i + 3] = 0; continue; }
            var c = t < 1 ? ink : GREEN; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
          }
        }
        cx.putImageData(im, 0, 0);
        [].forEach.call(parts, function (el) { el.style.transform = "translateX(" + Math.round((Math.random() - .5) * 70 * t) + "px) skewX(" + ((Math.random() - .5) * 5 * t).toFixed(1) + "deg)"; });
        if (t === 1) { clearInterval(timer); location.href = href; }
      }
      step(); timer = setInterval(step, 70);
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href="/"]');
      if (!a || reduce.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); if (!cv) go(a.href);
    });
    addEventListener("pageshow", function (e) { if (e.persisted) reset(); });   // Back button: the page returns whole
  })();

  /* ---- cookie notice: same stored choice as the rest of the site ---- */
  (function cookies() {
    var KEY = "otoro.cookieConsent", bar = $("cookiebar"), v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    function analytics() {
      ["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"].forEach(function (src) {
        var s = document.createElement("script"); s.defer = true; s.src = src; document.body.appendChild(s);
      });
    }
    if (v === "accept") analytics(); else if (!v) bar.hidden = false;
    bar.addEventListener("click", function (e) {
      var el = e.target.closest("[data-cookie]"), a = el && el.getAttribute("data-cookie");
      if (!a || a === "manage") return;
      try { localStorage.setItem(KEY, a); } catch (x) {}
      if (a === "accept") analytics();
      bar.hidden = true;
    });
  })();
})();
