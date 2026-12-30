import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { sourceChecks } from "./source-response.mjs";

export const puikkari = "https://www.pudasjarvi.fi/puikkari/";
export const puikkariHoliday = "https://www.pudasjarvi.fi/puikkarin-aukioloajat-jouluna-ja-vuodenvaihteessa/";
export const puikkariCity = "https://www.pudasjarvi.fi/kaupungin-toimipisteiden-aukioloaikojen-poikkeukset-jouluna-ja-vuoden-vaihteessa/";
export const puikkariPools = puikkari + "puikkarin-tilat/";
export const puikkariTariff = puikkari + "puikkarin-hinnasto/";
const puikkariRules = puikkari + "puikkarin-ohjeita-ja-saantoja/";
const reviewed = new Set([puikkari, puikkariHoliday, puikkariCity, puikkariPools, puikkariTariff, puikkariRules]);

// The municipal server returned HTTP 200 on Lenovo for these six URLs
// on 30 December, but the normal response contained only a browser check.
export function puikkariBrowserCheck(url, html) {
  if (!reviewed.has(url) || typeof html !== "string" || html.length > 32_000) return false;
  const $ = load(html);
  return $("title").length === 1 && $("title").text().trim() === "Making sure you're not a bot!" &&
    $("script#anubis_challenge").length === 1 && !$(".site-content").length;
}

// Let the municipal site load normally with its own scripts. A browser
// session is shared only within this group. Read the actual final HTML,
// before any rotating accessibility or cookie widgets are inserted.
async function municipalDocuments(urls, canStartSource, documents) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15000 });
  try {
    const context = await browser.newContext({ locale: "fi-FI", serviceWorkers: "block", acceptDownloads: false });
    for (const url of urls) {
      if (!reviewed.has(url) || !canStartSource()) break;
      const page = await context.newPage();
      try {
        await page.route("**/*", route => {
          const request = route.request();
          if (request.method() !== "GET" || new URL(request.url()).origin !== "https://www.pudasjarvi.fi" ||
              (request.isNavigationRequest() && request.frame() !== page.mainFrame()) ||
              ["media", "image", "font"].includes(request.resourceType())) return route.abort();
          return route.continue();
        });
        let final;
        page.on("response", response => {
          if (response.request().isNavigationRequest() && response.frame() === page.mainFrame()) final = response;
        });
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 16000 });
        await page.locator(".site-content").first().waitFor({ state: "attached", timeout: 14000 });
        if (page.url() !== url || final?.url() !== url || final.status() !== 200 ||
            !/^text\/html\b/iu.test(final.headers()["content-type"] ?? "") || final.headers().refresh !== undefined ||
            Number(final.headers()["content-length"]) > 12_000_000) throw Error("Unexpected municipal response");
        const body = await final.body();
        if (body.length > 12_000_000 || page.url() !== url) throw Error("Unexpected municipal document");
        sourceChecks.publish({ key: url, status: 200, ok: true });
        documents.set(url, body.toString("utf8"));
      } catch {
        documents.set(url, Error("No verified Puikkari document for " + url));
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

// Keep the last good data for each individual failed document. A price
// page failure should not stop the public hours or facility checks.
async function collect(urls, { fetchImpl, canStartSource = () => true, priorPage }) {
  const documents = new Map(), missing = [];
  for (const url of new Set(urls)) {
    if (!reviewed.has(url) || !canStartSource()) break;
    try {
      const previous = await priorPage?.(url);
      const html = typeof previous === "string" ? previous : await fetchNordicSource(url, { fetchImpl, retries: 0 });
      if (fetchImpl === globalThis.fetch && puikkariBrowserCheck(url, html)) missing.push(url);
      else documents.set(url, html);
    } catch (error) {
      documents.set(url, error);
    }
  }
  if (missing.length) {
    try {
      await municipalDocuments(missing, canStartSource, documents);
    } catch (error) {
      for (const url of missing) if (!documents.has(url)) documents.set(url, error);
    }
  }
  return url => {
    const value = documents.get(url);
    if (value instanceof Error) throw value;
    if (typeof value !== "string") throw Error("Unexpected or deferred Puikkari source " + url);
    return value;
  };
}

export async function readPuikkariPages(urls, options) {
  const get = await collect(urls, options);
  return urls.map(get);
}

// One browser context for the approved amenities and tariff pages in this
// refresh only. Timetables can reuse the resulting HTML via priorPage.
export function puikkariFilterReader(sources, options, ordinary) {
  const urls = sources.map(page => page.url).filter(url => reviewed.has(url));
  if (!urls.length) return ordinary;
  let attempt;
  return async (url, settings) => {
    if (!urls.includes(url)) return ordinary(url, settings);
    const get = await (attempt ??= collect(urls, options));
    return get(url);
  };
}
