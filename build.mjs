#!/usr/bin/env node
// Otoro Club — static site assembler.
// No framework. Reads shared partials + per-page content fragments from src/,
// emits pure static HTML at the repo root so Vercel serves crawlable files with
// per-page <head> and shared nav/footer/notices that can never drift.
//
//   node build.mjs
//
// Page fragments live in src/pages/**.html and open with a <!--META … META-->
// JSON block. Everything after it is the page's <main> content.

import { readFileSync, writeFileSync, readdirSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, "src");
const PARTIALS = join(SRC, "partials");
const PAGES = join(SRC, "pages");

const partial = (name) => readFileSync(join(PARTIALS, name), "utf8");

// Substitute {{KEY}} tokens; unknown tokens collapse to "".
const fill = (tpl, vars) =>
  tpl.replace(/\{\{\s*([A-Z0-9_]+)\s*\}\}/g, (_, k) => (k in vars ? vars[k] : ""));

// Recursively collect *.html fragment paths under src/pages.
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (entry.endsWith(".html")) out.push(p);
  }
  return out;
}

const HEAD = partial("_head.html");
const HEAD_BARE = partial("_head_bare.html");
const UTILITY = partial("_utility.html");
const NAV = partial("_nav.html");
const NOTICES = partial("_notices.html");
const FOOTER = partial("_footer.html");
const COOKIE = partial("_cookie.html");
const GLOSSARY = partial("_glossary.html");
const CLIENTS = partial("_clients.html");
const SCRIPTS = partial("_scripts.html");
const BUILDPOP = partial("_buildpop.html");


// ---------- Venues (data/venues.js -> venue map + activation builder cards) ----------
// data/venues.js holds the full facts and is never deployed (.vercelignore). Only what
// a page needs is written into it. A venue with showAddress:false loses its street
// address and exact coordinates here; its pin moves to the neighbourhood.
const VENUES_ALL = (await import(pathToFileURL(join(ROOT, "data", "venues.js")).href)).default;
const VENUEMAP = partial("_venuemap.html");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MAIL = "reservations@otoroclub.com";
const mailto = (subject, body) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const venues = VENUES_ALL.filter((v) => v.published).map((v) => {
  const pub = v.showAddress !== false;
  const lat = pub ? v.lat : v.areaLat, lng = pub ? v.lng : v.areaLng;
  return {
    id: v.id, type: v.type || "venue", name: v.name, area: v.area, room: v.room || "",
    capacity: v.capacity, note: v.note || "", builder: v.builder || false,
    photo: v.photo || "", photoThumb: v.photoThumb || "", photoAlt: v.photoAlt || "", logo: v.logo || "",
    address: pub ? v.address : null, showAddress: pub,
    lat: lat ?? null, lng: lng ?? null,
  };
});
const venueTitle = (v) => (v.room ? `${v.name}, ${v.room.toLowerCase()}` : v.name);
function venueImg(v, cls, sizes) {
  if (!v.photo) return "";
  const alt = esc(v.photoAlt);
  if (!v.photo.startsWith("/")) {
    const t = `/assets/library/thumb/${v.photo}`, f = `/assets/library/full/${v.photo}`;
    return `<img class="${cls}" src="${t}" srcset="${t} 900w, ${f} 2000w" sizes="${sizes}" alt="${alt}" loading="lazy" />`;
  }
  if (v.photoThumb) return `<img class="${cls}" src="${v.photoThumb}" srcset="${v.photoThumb} 900w, ${v.photo} 1500w" sizes="${sizes}" alt="${alt}" loading="lazy" />`;
  return `<img class="${cls}" src="${v.photo}" alt="${alt}" loading="lazy" />`;
}
function renderVenueMap() {
  const rows = venues.map((v, i) => {
    const n = i + 1;
    const meta = `${esc(v.area)} &middot; up to ${v.capacity} guests`;
    const lines = [
      v.logo ? `<img class="vm-logo" src="${v.logo}" alt="" loading="lazy" />` : "",
      v.room ? `<p class="vm-room">${esc(v.room)}</p>` : "",
      `<p class="vm-addr">${v.showAddress ? esc(v.address) : "Address on request"}</p>`,
      v.note ? `<p class="vm-note">${esc(v.note)}</p>` : "",
    ].join("");
    const links = [
      `<a class="vm-link" href="${esc(mailto("Otoro Club — Venue inquiry", `Venue: ${venueTitle(v)}\nDate:\nGuests:\nOccasion:\n`))}">Inquire about this venue</a>`,
      v.showAddress ? `<a class="vm-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${v.name}, ${v.address}`)}" target="_blank" rel="noopener">Directions<span class="sr-only"> to ${esc(v.name)} (opens in a new tab)</span></a>` : "",
      v.builder ? `<a class="vm-link" href="/occasions/corporate?venue=${v.id}#brand">Plan an activation here</a>` : "",
    ].join("");
    return `        <li class="vm-row" id="map-${v.id}" data-id="${v.id}" data-type="${esc(v.type)}">
          <button type="button" class="vm-btn" aria-expanded="false" aria-controls="vm-card-${v.id}"><span class="vm-n">${n}</span><span class="vm-name">${esc(v.name)}</span><span class="vm-meta">${meta}</span></button>
          <div class="vm-card" id="vm-card-${v.id}">${venueImg(v, "vm-img", "(max-width: 760px) 100vw, 360px")}${lines}<p class="vm-links">${links}</p></div>
        </li>`;
  }).join("\n");
  const types = [...new Set(venues.map((v) => v.type))];
  const label = { venue: "Venues", artist: "Artists", supplier: "Suppliers", bar: "Bars" };
  const filters = types.length > 1
    ? `<div class="vm-filters" role="group" aria-label="Show"><button type="button" class="vm-filter" aria-pressed="true" data-type="all">All</button>${types.map((t) => `<button type="button" class="vm-filter" aria-pressed="false" data-type="${esc(t)}">${esc(label[t] || t)}</button>`).join("")}</div>`
    : "";
  const data = venues.map((v, i) => ({ id: v.id, n: i + 1, name: v.name, area: v.area, type: v.type, lat: v.lat, lng: v.lng }));
  return fill(VENUEMAP, {
    VM_ROWS: rows,
    VM_FILTERS: filters,
    VM_OWN_MAILTO: esc(mailto("Otoro Club — Venue inquiry", "Venue:\nDate:\nGuests:\nOccasion:\n")),
    VM_DATA: JSON.stringify(data).replace(/</g, "\\u003c"),
  });
}
function renderActVenues() {
  return venues.filter((v) => v.builder).sort((a, b) => a.builder - b.builder).map((v, i) => {
    const title = venueTitle(v);
    const media = v.photo ? venueImg(v, "act-img", "(max-width: 640px) 100vw, 360px") : `<span class="act-ph" aria-hidden="true"><span>${esc(v.name)}</span></span>`;
    return `              <label class="bld-opt"><input type="radio" name="venue" value="${v.id}" data-cap="${v.capacity}" data-name="${esc(title)}"${i === 0 ? " checked" : ""}><span class="bld-card bld-card--chef act-card--media">${media}${v.logo ? `<span class="act-logo"><img src="${v.logo}" alt="" loading="lazy" /></span>` : ""}<span class="bld-t">${esc(title)}</span><span class="bld-d">${esc(v.area)} &middot; up to ${v.capacity} guests</span></span></label>`;
  }).join("\n");
}

// ---------- Club Caviar flight (data/club-caviar-flight.js -> /club-caviar) ----------
// A null name or note is drawn as a solid bar; nothing about it is written into the page.
const FLIGHT = (await import(pathToFileURL(join(ROOT, "data", "club-caviar-flight.js")).href)).default;
const ccCell = (text, width, what) => text
  ? `<span>${esc(text)}</span>`
  : `<span><i class="cc-bar" style="--w:${width}" aria-hidden="true"></i><span class="cc-sr">${what} not announced yet</span></span>`;
const renderFlight = () => `<ol class="cc-tins">
${FLIGHT.map((t, i) => `        <li tabindex="0"><span>0${i + 1}</span>${ccCell(t.name, t.bar, "Name")}<span>${esc(t.type)}</span>${ccCell(t.note, t.noteBar, "Note")}</li>`).join("\n")}
      </ol>`;
const expand = (body) => body
  .replace(/<!--@ccflight-->/g, () => renderFlight())
  .replace(/<!--@venuemap-->/g, () => renderVenueMap())
  .replace(/[ \t]*<!--@actvenues-->/g, () => renderActVenues());

const SITE = "https://otoroclub.com";
const DEFAULT_OG = "/assets/og-image-green.jpg";

function parseMeta(raw, file) {
  const m = raw.match(/<!--META\s*([\s\S]*?)\s*META-->/);
  if (!m) throw new Error(`Missing <!--META … META--> block in ${file}`);
  let meta;
  try {
    meta = JSON.parse(m[1]);
  } catch (e) {
    throw new Error(`Bad JSON in META of ${file}: ${e.message}`);
  }
  const body = raw.slice(m.index + m[0].length).trim();
  return { meta, body };
}

const files = walk(PAGES);
const routes = [];

for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const parsed = parseMeta(raw, file);
  const meta = parsed.meta, body = expand(parsed.body);
  const path = meta.path ?? relative(PAGES, file).replace(/\.html$/, "");
  const outRel = path === "index" || path === "" ? "index.html" : `${path}.html`;
  const canonical = path === "index" ? `${SITE}/` : `${SITE}/${path}`;
  const jsonld = (meta.jsonld || [])
    .map((obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`)
    .join("\n");

  // "chrome": "none" in META = a page with its own look: bare head, no shared header,
  // footer, popups or scripts. Only the cookie notice stays.
  const bare = meta.chrome === "none";
  const head = fill(bare ? HEAD_BARE : HEAD, {
    TITLE: meta.title,
    DESCRIPTION: meta.description,
    CANONICAL: canonical,
    OG_TITLE: meta.ogTitle || meta.title,
    OG_DESCRIPTION: meta.ogDescription || meta.description,
    OG_IMAGE: `${SITE}${meta.ogImage || DEFAULT_OG}`,
    OG_URL: canonical,
    EXTRA_HEAD: (meta.extraHead || "") + jsonld,
  });

  const doc = bare ? `<!doctype html>
<html lang="en">
<head>
${head}
</head>
<body${meta.bodyClass ? ` class="${meta.bodyClass}"` : ""} id="top">
${body}
${COOKIE}
</body>
</html>
` : `<!doctype html>
<html lang="en">
<head>
${head}
</head>
<body${meta.bodyClass ? ` class="${meta.bodyClass}"` : ""} id="top">
${UTILITY}
${NAV}
${body}
${meta.hideNotices ? "" : NOTICES}
${CLIENTS}
${GLOSSARY}
${FOOTER}
${COOKIE}
${meta.hideBuildPop ? "" : BUILDPOP}
${SCRIPTS}
</body>
</html>
`;

  const outPath = join(ROOT, outRel);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, doc, "utf8");
  routes.push({
    path,
    outRel,
    canonical,
    lastmod: meta.lastmod || "2026-07-24",
    // Pre-launch / gated pages set "excludeFromSitemap": true in their META so
    // they build and deploy but stay out of sitemap.xml. Pair it with a
    // robots noindex in extraHead and a Disallow in robots.txt.
    excludeFromSitemap: meta.excludeFromSitemap === true,
  });
}

// Sitemap
const urls = routes
  .filter((r) => !r.excludeFromSitemap)
  .map(
    (r) =>
      `  <url><loc>${r.canonical}</loc><lastmod>${r.lastmod}</lastmod></url>`
  )
  .join("\n");
writeFileSync(
  join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  "utf8"
);

console.log(`Built ${routes.length} routes + sitemap.xml`);
for (const r of routes.sort((a, b) => a.outRel.localeCompare(b.outRel)))
  console.log(`  /${r.path}  ->  ${r.outRel}`);
