// Club Caviar email list (Vercel Function). Each signup becomes one task in an Asana project.
//   ASANA_TOKEN                    Asana personal access token
//   ASANA_CLUB_CAVIAR_PROJECT_ID   the project the names go into
// Both are set in Vercel. If either is missing the visitor sees the failure message.
// To take someone off the list, complete or delete their task; they can sign up again later.
// Names and emails are never logged.

const API = "https://app.asana.com/api/1.0";
const EMAIL = /^[^\s@<>"',;:\\()[\]]+@[^\s@<>"',;:\\()[\]]+\.[^\s@<>"',;:\\()[\]]{2,}$/;
const TEXT = {
  ok: ["You are on the list.", "We will write when there is something to taste."],
  email: ["Check the email address."],
  fail: ["That did not go through.", "Try again, or write to reservations@otoroclub.com."],
};

async function asana(path, init = {}) {
  const res = await fetch(API + path, {
    ...init,
    signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${process.env.ASANA_TOKEN.trim()}`, "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`Asana ${res.status}`);
  return res.json();
}

// Task names read "email · name". An open task with this email means they are already on the list.
async function onList(project, email) {
  let path = `/projects/${project}/tasks?opt_fields=name&limit=100&completed_since=now`;
  for (let page = 0; path && page < 50; page++) {
    const { data, next_page } = await asana(path);
    if (data.some((t) => t.name.split(" · ")[0].toLowerCase() === email)) return true;
    path = next_page && next_page.path;
  }
  return false;
}

function reply(request, kind) {
  const status = { ok: 200, email: 400, fail: 502 }[kind];
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if ((request.headers.get("accept") || "").includes("application/json")) {
    return Response.json({ ok: kind === "ok", error: kind === "ok" ? undefined : kind }, { status, headers });
  }
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Club Caviar by Otoro Club</title><link rel="stylesheet" href="/club-caviar.css" /></head>
<body class="cc"><main class="cc-reply"><div class="cc-panel"><h1 class="cc-big">${TEXT[kind].join(" <br />")}</h1>
<p class="cc-body"><a href="/club-caviar${kind === "ok" ? "" : "#list"}">Back to Club Caviar</a></p></div></main></body></html>`,
    { status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}

export async function POST(request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== "null" && new URL(origin).host !== request.headers.get("host")) return reply(request, "fail");

    const raw = await request.text();
    if (raw.length > 4000) return reply(request, "fail");
    const form = new URLSearchParams(raw);
    const clean = (key) => (form.get(key) || "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
    const name = clean("name"), email = clean("email").toLowerCase();

    // Bots fill the hidden field or answer instantly. No timing value (no JavaScript) is fine.
    const took = form.get("took");
    if (clean("website") || (took && Number(took) < 1500)) return reply(request, "ok");

    if (!email || email.length > 254 || !EMAIL.test(email)) return reply(request, "email");
    if (!name || name.length > 80) return reply(request, "fail");

    const project = (process.env.ASANA_CLUB_CAVIAR_PROJECT_ID || "").trim();
    if (!process.env.ASANA_TOKEN || !/^\d+$/.test(project)) {
      console.error("club-caviar: Asana is not configured");
      return reply(request, "fail");
    }
    if (!(await onList(project, email))) {
      const when = new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles", dateStyle: "medium", timeStyle: "short" });
      await asana("/tasks", {
        method: "POST",
        body: JSON.stringify({ data: { name: `${email} · ${name}`, notes: `Name: ${name}\nEmail: ${email}\nJoined: ${when} PT\nFrom: otoroclub.com/club-caviar`, projects: [project] } }),
      });
    }
    return reply(request, "ok");
  } catch (e) {
    console.error("club-caviar:", /^Asana \d+$/.test(e.message) ? e.message : e.name);
    return reply(request, "fail");
  }
}
