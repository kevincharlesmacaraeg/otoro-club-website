// Dumps every word of site copy from src/ into markdown, page by page.
// Output feeds HANDOFF.md (Part 3). Run: node tools/build-copy-dump.mjs > /tmp/copy.md
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const decode = (s) => s
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
  .replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&rarr;/g, "→").replace(/&larr;/g, "←")
  .replace(/&middot;/g, "·").replace(/&times;/g, "×").replace(/&aacute;/g, "á").replace(/&nearr;/g, "↗").replace(/&icirc;/g, "î").replace(/&egrave;/g, "è").replace(/&uacute;/g, "ú").replace(/&shy;/g, "").replace(/&darr;/g, "↓").replace(/&copy;/g, "©")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));

function toText(html) {
  let h = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|svg|noscript|template)[\s\S]*?<\/\1>/gi, "")
    .replace(/<img[^>]*alt="([^"]*)"[^>]*>/gi, (_, a) => (a ? `\n[photo: ${a}]\n` : ""))
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, t) => {
      const label = t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      return label ? `${label} [→ ${href}]` : "";
    })
    .replace(/<h1[^>]*>/gi, "\n\n# ").replace(/<h2[^>]*>/gi, "\n\n## ").replace(/<h3[^>]*>/gi, "\n\n### ").replace(/<h4[^>]*>/gi, "\n\n#### ")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<(p|div|section|figure|figcaption|summary|details|tr|br|hr|header|footer|nav|aside|ol|ul|label|fieldset|legend|blockquote|dt|dd)\b[^>]*>/gi, "\n")
    .replace(/<\/(p|div|section|figure|figcaption|summary|li|tr|blockquote|label|dt|dd)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  h = decode(h);
  return h.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter((l, i, a) => l && l !== "-" && !(l.startsWith("[photo:") && a[i - 1] === l))
    .join("\n").replace(/\n(#+ )/g, "\n\n$1").replace(/(#+ [^\n]*)\n/g, "$1\n\n");
}

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(join(ROOT, "src/pages")).filter((f) => f.endsWith(".html")).map((f) => {
  const src = readFileSync(f, "utf8");
  const m = src.match(/<!--META([\s\S]*?)META-->/);
  const meta = m ? JSON.parse(m[1]) : {};
  return { file: relative(ROOT, f), meta, body: src.replace(/<!--META[\s\S]*?META-->/, "") };
}).sort((a, b) => {
  const order = (p) => (p.meta.path === "index" ? "0" : p.meta.path.startsWith("legal") ? "9" + p.meta.path : "5" + p.meta.path);
  return order(a) < order(b) ? -1 : 1;
});

let out = "";
out += "### Shared chrome (every page)\n\n";
for (const name of ["_utility", "_nav", "_buildpop", "_venuemap", "_clients", "_glossary", "_footer", "_cookie"]) {
  try { out += `#### ${name}  \`src/partials/${name}.html\`\n\n${toText(readFileSync(join(ROOT, "src/partials", name + ".html"), "utf8"))}\n\n`; } catch {}
}
// Venue facts (data/venues.js) feed the venue map list and the activation builder's venue cards.
{
  const venues = (await import(new URL("../data/venues.js", import.meta.url).href)).default;
  out += "#### Venues  `data/venues.js` (rendered into <!--@venuemap--> and <!--@actvenues-->)\n\n";
  venues.filter((v) => v.published).forEach((v, i) => {
    out += `${i + 1}. ${v.name}${v.room ? ", " + v.room : ""} · ${v.area} · up to ${v.capacity} guests${v.note ? " · " + v.note : ""}${v.showAddress ? "" : " · Address on request"}\n`;
  });
  out += "\n";
}
for (const p of pages) {
  const route = p.meta.path === "index" ? "/" : "/" + p.meta.path;
  out += `---\n\n### ${route}  —  \`${p.file}\`\n\n`;
  out += `**Title:** ${p.meta.title || ""}  \n**Description:** ${p.meta.description || ""}\n\n`;
  out += toText(p.body).replace(/^(#+) /gm, (_, h) => "#".repeat(Math.min(h.length + 3, 6)) + " ") + "\n\n";
}
process.stdout.write(out);
