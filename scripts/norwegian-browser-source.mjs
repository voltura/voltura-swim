// Norwegian JS-rendered pool pages — Playwright browser source.
//
// Five Norwegian venues publish their hours only after JavaScript runs, so
// a plain fetch returns a shell with no timetable (verified against live
// raw HTML 2026-12-09: Jessheimbadet, Nes, Orklandbadet, Ringeriksbadet
// and Høyangerbadet — no timetable block in the raw HTML, parsers in
// scripts/norwegian-municipal-pool-hours.mjs throw on it). This module
// follows the Sweden pattern exactly (scripts/sala-browser-source.mjs,
// scripts/karlskrona-browser-source.mjs, scripts/aminne-browser-source.mjs
// and scripts/finnish-kitee-browser-source.mjs):
//
// - Ordinary plain fetch stays the default. The browser is a fallback only
//   for the five verified public pages below, and only when the plain
//   fetch fails or the plain HTML cannot yield a timetable (see
//   isBrowserFallbackError: edition-expiry errors never fall back — the
//   next edition needs a review, not a re-render).
// - The browser returns the rendered HTML and the venue's existing parser
//   runs on it. No new selectors are invented here: the parser is still
//   the strict guard — rendered hours that differ from the reviewed week
//   throw, and the venue fails closed.
// - Strict fail-closed content checks: final URL must equal the requested
//   URL, response must be OK HTML, the rendered body must contain the
//   venue name and a Norwegian weekday name before the document is
//   returned. The browser closes in `finally`.
//
// VALIDATION STATUS (2026-12-09): the module is written and unit-tested
// with injected readers, but NO rendered DOM has been validated on this
// VM: headless Chromium cannot reach these hosts from here
// (net::ERR_TUNNEL_CONNECTION_FAILED through the VM egress proxy, while
// curl returns HTTP 200 for the same URLs). The five venues are wired
// with this fallback, but Lenovo live validation is required before
// relying on them in production: run the refresh on Lenovo and confirm
// each venue's rendered page parses to its reviewed week.

// Verified public pages, with the venue name the rendered body must
// contain. Nothing else is ever rendered by this module.
const norwegianBrowserPages = new Map([
  ["https://www.jessheimbadet.no/apningstider/", "Jessheimbadet"],
  ["https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/", "Nes svømmehall"],
  ["https://www.orklandbadet.no/", "Orklandbadet"],
  ["https://ringeriksbadet.no/", "Ringeriksbadet"],
  ["https://www.hoyanger.kommune.no/hoyangerbadet/", "Høyangerbadet"],
]);

export const norwegianBrowserUrls = [...norwegianBrowserPages.keys()];

const norwegianWeekday = /(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)/iu;

// Whether a plain-fetch/parse failure may fall back to the browser.
// Edition-expiry errors must never fall back: the parser refuses the
// edition because its reviewed hours have expired, and re-rendering the
// same page cannot fix that — it needs a human review of the next
// edition. Every other failure (fetch error, or a parse that throws
// because the raw HTML carries no timetable) may use the browser once.
export function isBrowserFallbackError(error) {
  return !/needs review for the next edition/u.test(error?.message ?? "");
}

export function norwegianBrowserSource(url, format, method, read = readNorwegianPage) {
  if (!norwegianBrowserPages.has(url) || format !== "text" || (method && method !== "GET")) return;
  return read(url);
}

async function readNorwegianPage(url) {
  const anchor = norwegianBrowserPages.get(url);
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15_000 });
  try {
    const page = await browser.newPage({ locale: "nb-NO", timezoneId: "Europe/Oslo", serviceWorkers: "block" });
    await page.route("**/*", route => {
      const request = route.request();
      const type = request.resourceType();
      // The document plus the scripts/XHR it needs to render the hours.
      // Scripts come from operator CDNs as well as the page origin
      // (Orklandbadet is a Wix site), so the origin is not restricted —
      // the URL and the content checks below are the guard, not the
      // origin. Images, fonts, stylesheets and media are never needed
      // for the timetable text.
      const allowed = type === "document"
        ? request.frame() === page.mainFrame() && request.url() === url && request.method() === "GET"
        : ["script", "xhr", "fetch"].includes(type);
      return allowed ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 16_000 });
    if (!response?.ok() || response.url() !== url || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unexpected Norwegian browser response for " + url + " (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    // The pool hours load via JavaScript; wait until the rendered body
    // carries the venue name and a weekday name, then return the
    // rendered document for the venue's parser.
    await page.waitForFunction(
      ({ name, weekday }) => {
        const text = document.body?.innerText ?? "";
        return text.includes(name) && new RegExp(weekday, "iu").test(text);
      },
      { anchor, weekday: norwegianWeekday.source },
      { timeout: 15_000 },
    );
    const html = await page.content();
    const limit = 4_000_000;
    if (page.url() !== url || Buffer.byteLength(html) > limit) {
      throw new Error("Unexpected Norwegian browser document for " + url);
    }
    return html;
  } finally {
    await browser.close();
  }
}
