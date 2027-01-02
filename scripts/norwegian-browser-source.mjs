import {vestkant160,readVestkant160} from "./norwegian-vestkant160.mjs";
import {sagene160,readSagene160} from "./norwegian-sagene160.mjs";
import {periode159Urls,readPeriode159} from "./norwegian-periode159.mjs";
import {oppkokShared158Urls,readOppkokShared158} from "./oppkok-shared-slots158.mjs";
import {readSkuret158} from "./norwegian-skuret-hours158.mjs";
import {bookvisit158Urls,readBookvisit158} from "./norwegian-bookvisit-browser158.mjs";
// Norwegian JS-rendered pool pages — Playwright browser source.
//
// The original five Norwegian venues publish their hours only after JavaScript runs, so
// a plain fetch returns a shell with no timetable (verified against live
// raw HTML 2026-12-09: Jessheimbadet, Nes, Orklandbadet, Ringeriksbadet
// and Høyangerbadet — no timetable block in the raw HTML, parsers in
// scripts/norwegian-municipal-pool-hours.mjs throw on it). This module
// follows the Sweden pattern exactly (scripts/sala-browser-source.mjs,
// scripts/karlskrona-browser-source.mjs and scripts/aminne-browser-source.mjs):
//
// - Ordinary plain fetch stays the default. The browser is a fallback only
//   for the verified public pages below, and only when the plain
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
// VALIDATION STATUS (2026-12-09): rendered-DOM validation on the build
// VM (local forward proxy + Playwright Chromium, see
// tests/norwegian-municipal-pool-hours.test.mjs fixtures in
// tests/fixtures/js-venues/) confirmed 4 of the 5 venues parse their live
// rendered pages to their reviewed weeks: Jessheimbadet (table),
// Orklandbadet (/apningstider sub-page), Ringeriksbadet and
// Høyangerbadet (/opningstider/ sub-page, Nynorsk). Nes svømmehall is
// still unvalidated — the site refuses the build VM entirely
// (ERR_EMPTY_RESPONSE / empty reply after TLS handshake, bot protection
// or egress-IP rejection), so Lenovo live validation is still required
// for it before relying on it in production.

// Verified public pages, with the venue name the rendered body must
// contain. Nothing else is ever rendered by this module.
// Rjukanbadet returned a blank root in plain HTML on 11 December 2026.
// Chromium on the publisher served the timetable on this exact URL.
export const rjukanUrl = "https://rjukanbadet.no/besok-oss";
export const rjukanShell = "Rjukanbadet returned the reviewed empty application shell";
// An ordinary GET on the publisher timed out on 30 December. Chromium
// returned the three public swim tables in the initial document.
export const langevagUrl = "https://www.rodekors.no/lokalforeninger/more-og-romsdal/langevag/";
const norwegianBrowserPages = new Map([
  [langevagUrl, "Langevåg Røde Kors"],
  [rjukanUrl, "Rjukanbadet"],
  ["https://www.jessheimbadet.no/apningstider/", "Jessheimbadet"],
  ["https://www.orklandbadet.no/apningstider", "Orklandbadet"],
  ["https://ringeriksbadet.no/", "Ringeriksbadet"],
  ["https://www.hoyanger.kommune.no/hoyangerbadet/opningstider/", "Høyangerbadet"],
]);

export const norwegianBrowserUrls = [...norwegianBrowserPages.keys()];

const norwegianWeekday = /(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)/iu;

// Whether a plain-fetch/parse failure may fall back to the browser.
// Edition-expiry errors must never fall back: the parser refuses the
// edition because its reviewed hours have expired, and re-rendering the
// same page cannot fix that — it needs a human review of the next
// edition. Every other failure (fetch error, or a parse that throws
// because the raw HTML carries no timetable) may use the browser once.
export function isBrowserFallbackError(error, url) {
  if (url === langevagUrl) return error?.name === "TimeoutError" && error.code === 23 &&
    error.message === "The operation was aborted due to timeout" && !error.cause;
  if (url === rjukanUrl) return error?.message === rjukanShell;
  return !/needs review for the next edition/u.test(error?.message ?? "");
}

export function norwegianBrowserSource(url, format, method, read = readNorwegianPage) {
  if(format==="vestkant-calendar"&&method==="GET"&&url===vestkant160.product)return readVestkant160(url,read);
  if(format==="sagene-date"&&method==="GET"&&url===sagene160.product)return readSagene160(url,read);
  if(format==="bookvisit"&&method==="GET"&&bookvisit158Urls.includes(url))return readBookvisit158(url,read);
  if(format==="periode-date"&&method==="GET"&&periode159Urls.includes(url))return readPeriode159(url,read);
  if(format==="oppkok-shared"&&method==="GET"&&oppkokShared158Urls.includes(url))return readOppkokShared158(url,read);
  if(format==="skuret"&&method==="GET"&&url==="https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/skuret-sauna-felles-booking/")return readSkuret158(read.entries,read);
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
        : url !== langevagUrl && ["script", "xhr", "fetch"].includes(type) &&
          (url !== rjukanUrl || (request.method() === "GET" && new URL(request.url()).origin === new URL(rjukanUrl).origin));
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
      ({ name, weekday, accordion }) => {
        if (accordion) {
          const titles = document.querySelectorAll("main .expander__inner .expander__head");
          return document.body.innerText.includes(name) && Array.from(titles).some(control =>
            control.textContent.trim() === "Bading i bassenget" && control.nextElementSibling?.querySelectorAll("table caption").length === 4);
        }
        const text = document.body?.innerText ?? "";
        return text.includes(name) && new RegExp(weekday, "iu").test(text);
      },
      { name: anchor, weekday: norwegianWeekday.source, accordion: url === langevagUrl },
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
