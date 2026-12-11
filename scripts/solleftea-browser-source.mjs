import { sourceChecks } from "./source-response.mjs";

const pageUrl = "https://www.solleftea.se/uppleva--gora/fritid/bad";
const canonical = "https://www.solleftea.se/Uppleva--gora/fritid/bad";
const loop = "Official source redirect loop at " + pageUrl;

// A single municipal document serves three venue anchors. The importer
// strips fragments and shares the result of this GET for the current run.
export function sollefteaBrowserSource(url, format, method, error, read = readPoolPage) {
  if (url !== pageUrl || format !== "text" || method && method !== "GET" || error.message !== loop) return;
  return read();
}

export function matchesPoolPage(url) {
  return url === pageUrl || url.startsWith(pageUrl + "?") &&
    /^TSPD_101_R0=[a-f0-9]{32,1024}$/iu.test(url.slice(pageUrl.length + 1));
}

async function readPoolPage() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15000 });
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block" });
    await page.route("**/*", route => {
      const req = route.request();
      return req.method() === "GET" && req.isNavigationRequest() && req.frame() === page.mainFrame() &&
        matchesPoolPage(req.url()) ? route.continue() : route.abort();
    });
    const response = await page.goto(pageUrl, { waitUntil: "domcontentloaded", timeout: 16000 });
    if (response?.status() !== 200 || !matchesPoolPage(response.url()) || !matchesPoolPage(page.url()) ||
        !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "") || response.headers().refresh !== undefined ||
        Number(response.headers()["content-length"]) > 12000000) throw Error("Unexpected municipal response");
    for (let request = response.request(); request; request = request.redirectedFrom()) {
      if (!matchesPoolPage(request.url())) throw Error("Unexpected municipal redirect");
    }
    const identity = await page.evaluate(() => ({
      links: [...document.querySelectorAll('head link[rel="canonical"]')].map(node => node.getAttribute("href")),
      headings: [...document.querySelectorAll("main h1")].map(node => node.textContent.trim()),
      refresh: Boolean(document.querySelector('meta[http-equiv="refresh" i]')),
    }));
    if (identity.refresh || identity.links.length !== 1 || identity.links[0] !== canonical ||
        identity.headings.length !== 1 || identity.headings[0] !== "Bad") throw Error("Unexpected municipal identity");
    const html = await page.content();
    if (Buffer.byteLength(html) > 12000000) throw Error("Municipal document exceeds size limit");
    sourceChecks.publish({ key: pageUrl, status: 200, ok: true });
    return html;
  } catch {
    // Do not log temporary navigation queries.
    throw new Error("Unable to verify Sollefteå pool page at " + pageUrl);
  } finally { await browser.close(); }
}
