import { sourceChecks } from "./source-response.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { vesihiisiUrl, vesihiisiEventUrl } from "./rovaniemi-vesihiisi-pool-hours.mjs";

export const petrelius = "https://www.turku.fi/petreliuksen-uimahalli";

const turkuPages = new Set([
  "https://www.turku.fi/en/samppalinna-outdoor-swimming-stadium/pools-facilities-and-services-samppalinna",
  "https://www.turku.fi/impivaaran-uimahalli",
  "https://www.turku.fi/impivaaran-uimahalli/impivaaran-uimahallin-muut-palvelut",
  "https://www.turku.fi/impivaaran-uimahalli/uimakoulut-ja-vauvauinti-impivaarassa",
  "https://www.turku.fi/impivaaran-uimahalli/vesijumppa-ja-vesijuoksu-impivaaran-uimahallissa",
  "https://www.turku.fi/kupittaan-maauimala",
  "https://www.turku.fi/kupittaan-maauimala/kupittaan-maauimalan-altaat-tilat-ja-palvelut",
  petrelius,
  "https://www.turku.fi/samppalinnan-maauimala",
  "https://www.turku.fi/toimipaikat/impivaaran-uimahallin-kuntosali",
  "https://www.turku.fi/vesijumpat-turun-maauimaloissa",
]);

// Lenovo, 12 Dec 2026. These Turku pages time out. Both Vesihiisi documents
// need Chromium's certificate chain handling and a Swedish browser profile.
export function finnishBrowserFallback(url, error, read = readPoolPage) {
  if (turkuPages.has(url) && error.name === "TimeoutError") return read(url);
  if ((url === vesihiisiUrl || url === vesihiisiEventUrl) &&
      (error.status === 403 || error.cause?.code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE")) return read(url);
}

export async function fetchFinnishPage(url, options) {
  try {
    const timeoutMs = turkuPages.has(url) ? 3000 : undefined;
    return await fetchNordicSource(url, { timeoutMs, ...options });
  } catch (error) {
    if (options.fetchImpl === globalThis.fetch) {
      const fallback = finnishBrowserFallback(url, error);
      if (fallback) return fallback;
    }
    throw error;
  }
}

async function readPoolPage(url) {
  const {chromium} = await import("playwright");
  const browser = await chromium.launch({timeout:15000});
  try {
    const page = await browser.newPage({
      serviceWorkers: "block", locale: "sv-SE",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      extraHTTPHeaders: { "Accept-Language": "sv-SE,sv;q=0.9,en;q=0.8" },
    });
    await page.route("**/*",route => {
      const req = route.request();
      return req.method() === "GET" && req.isNavigationRequest() && req.frame() === page.mainFrame() &&
        req.url() === url ? route.continue() : route.abort();
    });
    const res = await page.goto(url,{waitUntil:"domcontentloaded",timeout:16000});
    if (res?.status() !== 200 || res.url() !== url || page.url() !== url ||
        res.request().redirectedFrom() || !/^text\/html\b/iu.test(res.headers()["content-type"] ?? "") ||
        res.headers().refresh !== undefined || Number(res.headers()["content-length"]) > 12000000)
      throw Error("Unexpected Finnish pool page response");
    const html = await page.content();
    if (Buffer.byteLength(html) > 12000000) throw Error("Unexpected Finnish pool document size");
    sourceChecks.publish({key:url,status:200,ok:true});
    return html;
  } finally { await browser.close(); }
}
