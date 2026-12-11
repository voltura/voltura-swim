import { sourceChecks } from "./source-response.mjs";

const pageUrl = "https://www.solleftea.se/uppleva--gora/fritid/bad";
const canonical = "https://www.solleftea.se/Uppleva--gora/fritid/bad";
const aquaticHours = "https://www.solleftea.se/solleftea-aquarena/oppettider";
const aquaticFacts = "https://www.solleftea.se/solleftea-aquarena/bad";
const aquaticPrices = "https://www.solleftea.se/solleftea-aquarena/priser";
const allowed = new Set([pageUrl, aquaticHours, aquaticFacts, aquaticPrices]);

// The importer strips fragments and shares the result of each GET.
export function sollefteaBrowserSource(url, format, method, error, read = readPoolPage) {
  if (!allowed.has(url) || format !== "text" || method && method !== "GET" ||
      error.message !== "Official source redirect loop at " + url) return;
  return read(url);
}

export function matchesPoolPage(url, expected = pageUrl) {
  return allowed.has(expected) && (url === expected || url.startsWith(expected + "?") &&
    /^TSPD_101_R0=[a-f0-9]{32,1024}$/iu.test(url.slice(expected.length + 1)));
}

async function readPoolPage(target) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15000 });
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block" });
    await page.route("**/*", route => {
      const req = route.request();
      return req.method() === "GET" && req.isNavigationRequest() && req.frame() === page.mainFrame() &&
        matchesPoolPage(req.url(),target) ? route.continue() : route.abort();
    });
    const response = await page.goto(target, { waitUntil: "domcontentloaded", timeout: 16000 });
    if (response?.status() !== 200 || !matchesPoolPage(response.url(),target) || !matchesPoolPage(page.url(),target) ||
        !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "") || response.headers().refresh !== undefined ||
        Number(response.headers()["content-length"]) > 12000000) throw Error("Unexpected municipal response");
    for (let request = response.request(); request; request = request.redirectedFrom()) {
      if (!matchesPoolPage(request.url(),target)) throw Error("Unexpected municipal redirect");
    }
    const identity = await page.evaluate(() => ({
      links: [...document.querySelectorAll('head link[rel="canonical"]')].map(node => node.getAttribute("href")),
      headings: [...document.querySelectorAll("main h1")].map(node => node.textContent.trim()),
      refresh: Boolean(document.querySelector('meta[http-equiv="refresh" i]')),
    }));
    const title = target === aquaticHours ? "Öppettider" : target === aquaticPrices ? "Priser" : "Bad";
    if (identity.refresh || identity.links.length !== 1 || identity.links[0] !== (target === pageUrl ? canonical : target) ||
        (target === pageUrl ? identity.headings.length !== 1 || identity.headings[0] !== title :
          await page.title() !== title + " - Sollefteå kommun")) throw Error("Unexpected municipal identity");
    const html = await page.content();
    if (Buffer.byteLength(html) > 12000000) throw Error("Municipal document exceeds size limit");
    sourceChecks.publish({ key: target, status: 200, ok: true });
    return html;
  } catch {
    // Do not log temporary navigation queries.
    throw new Error("Unable to verify Sollefteå pool page at " + target);
  } finally { await browser.close(); }
}
