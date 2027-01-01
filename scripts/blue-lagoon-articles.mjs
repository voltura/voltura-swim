import { sourceChecks } from "./source-response.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

// Exact public guidance pages on the operator support site require
// the existing headless browser reader when ordinary requests return 403.
const articles = new Set([
  "https://support.bluelagoon.com/hc/en-us/articles/360005869277-Children-and-the-Blue-Lagoon",
  "https://support.bluelagoon.com/hc/en-us/articles/360006000897-What-is-the-minimum-age-for-using-the-Retreat-Spa",
  "https://support.bluelagoon.com/hc/en-us/articles/360005996957-Accessibility-at-the-Retreat",
  "https://support.bluelagoon.com/hc/en-us/articles/360005870237-Can-I-swim-laps-in-the-Blue-Lagoon-and-do-I-need-goggles",
]);

export function blueLagoonFallback(url, error, read = readArticle) {
  if (error.status === 403 && articles.has(url)) return read(url);
}

export async function fetchIcelandicArticle(url, { fetchImpl = globalThis.fetch } = {}) {
  try {
    return await fetchNordicSource(url, { fetchImpl, retries: 0 });
  } catch (error) {
    if (fetchImpl === globalThis.fetch) {
      const fallback = blueLagoonFallback(url, error);
      if (fallback) return fallback;
    }
    throw error;
  }
}

async function readArticle(url) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: true, timeout: 16000 });
  try {
    const page = await browser.newPage({
      locale: "en-GB", acceptDownloads: false, serviceWorkers: "block",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      extraHTTPHeaders: { "Accept-Language": "en-GB,en;q=0.9,is;q=0.8" },
    });
    await page.route("**/*", route => {
      const request = route.request();
      return request.method() === "GET" && request.isNavigationRequest() &&
        request.frame() === page.mainFrame() && request.url() === url ? route.continue() : route.abort();
    });
    const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 16000 });
    if (res?.status() !== 200 || res.url() !== url || page.url() !== url || res.request().redirectedFrom() ||
        !/^text\/html\b/iu.test(res.headers()["content-type"] ?? "") || res.headers().refresh !== undefined ||
        Number(res.headers()["content-length"]) > 12000000) {
      throw new Error("Unexpected Blue Lagoon response (HTTP " + res?.status() + ")");
    }
    const html = await page.content();
    if (Buffer.byteLength(html) > 12000000) throw new Error("Oversized Blue Lagoon article");
    sourceChecks.publish({ key: url, status: 200, ok: true });
    return html;
  } finally {
    await browser.close();
  }
}
