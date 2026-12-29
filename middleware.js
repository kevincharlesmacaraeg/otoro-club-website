// Password gate for the caviar calculator (Vercel Routing Middleware, runs before the CDN).
// The password lives in the Vercel env var CALCULATOR_PASSWORD, never in this public repo.
// With no env var set, the page stays locked.
export const config = {
  matcher: [
    "/caviar/calculator",
    "/caviar/calculator.html",
    "/caviar-calculator.js",
    "/caviar-pricing.js",
    "/src/pages/caviar/:path*",
    "/assets/photos/caviar-calc-display.jpg",
  ],
};

const PAGE = "/caviar/calculator";
const COOKIE = "oc_calculator";
const clean = (s) => String(s ?? "").trim().toUpperCase();

async function tokenFor(password) {
  const bytes = new TextEncoder().encode("otoro-calculator:" + clean(password));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const page = (wrong) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" /><meta name="theme-color" content="#1C3E28" />
<title>Otoro Club Caviar</title>
<link rel="icon" href="/assets/favicon-fish-32.png" sizes="32x32" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@400;500&display=swap" />
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:32px 24px;background:#1C3E28;color:#F3F3EF;font:400 16px/1.5 Inter,Arial,sans-serif;text-align:center}
main{width:100%;max-width:320px}img{width:170px;height:auto}h1{font:400 34px/1.15 "Instrument Serif",Georgia,serif;margin:36px 0 28px}
label{display:block;font-size:13px;margin-bottom:10px}input,button{width:100%;height:48px;border-radius:0;font:400 16px/1 Inter,Arial,sans-serif;text-align:center}
input{border:1px solid #F3F3EF;background:transparent;color:#F3F3EF}button{margin-top:12px;border:0;background:#F3F3EF;color:#1C3E28;cursor:pointer}
:focus-visible{outline:2px solid #CFAA71;outline-offset:3px}p{margin:16px 0 0;font-size:14px}
</style></head><body><main>
<a href="/"><img src="/assets/brand-2027/logo-on-green.png" alt="Otoro Club" /></a>
<h1>Plan your caviar service.</h1>
<form method="post" action="${PAGE}">
<label for="pw">Password</label>
<input id="pw" name="password" type="password" autocomplete="current-password" autocapitalize="characters" required autofocus${wrong ? ' aria-describedby="err" aria-invalid="true"' : ""} />
<button type="submit">Enter</button>
${wrong ? '<p id="err" role="alert">That password didn\'t match. Please try again.</p>' : ""}
</form></main></body></html>`;

const locked = (wrong) => new Response(page(wrong), {
  status: 401,
  headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
});

export default async function middleware(request) {
  const url = new URL(request.url);
  const password = process.env.CALCULATOR_PASSWORD;
  const isPage = url.pathname === PAGE || url.pathname === PAGE + ".html";
  if (!password) return locked(false);
  const token = await tokenFor(password);

  if (request.method === "POST" && isPage) {
    let given = "";
    try { given = (await request.formData()).get("password"); } catch {}
    if ((await tokenFor(given)) !== token) return locked(true);
    return new Response(null, {
      status: 303,
      headers: {
        Location: PAGE, "Cache-Control": "no-store",
        "Set-Cookie": `${COOKIE}=${token}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }

  const cookies = (request.headers.get("cookie") || "").split(/;\s*/);
  if (cookies.includes(`${COOKIE}=${token}`)) return; // carry on to the static file
  return isPage ? locked(false) : new Response("Locked", { status: 401, headers: { "Cache-Control": "no-store" } });
}
