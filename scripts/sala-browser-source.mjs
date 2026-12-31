const salaPages = new Set([
  "https://www.sala.se/info/14135",
  "https://www.sala.se/contact/1866",
  "https://www.sala.se/contactother/15459/",
]);

const gnosjoPages = new Set([
  "https://gnosjo.se/uppleva-och-gora/tillganglighetsguide",
  "https://www.gnosjo.se/uppleva-och-gora/tollstorpshallen",
  "https://www.gnosjo.se/uppleva-och-gora/pluspolare/ansok-om-pluspolarekort",
  "https://www.gnosjo.se/uppleva-och-gora/pluspolare/anslutna-verksamheter",
  "https://www.gnosjo.se/uppleva-och-gora/tollstorpshallen/simhall",
  "https://www.gnosjo.se/uppleva-och-gora/tollstorpshallen/simhall/simkurser",
]);

const vandhallaPages = new Set([
  "https://www.vandhalla.dk/priser",
  "https://www.vandhalla.dk/aabningstider",
  "https://www.vandhalla.dk/aktivitetsmuligheder",
]);

function verifiedPublicFallback(pages, url, format, method, error, read) {
  // The browser can complete validation of the issuer chain. It must still
  // reject expired certificates, other transport errors and redirects.
  if (format !== "text" || method && method !== "GET" || !pages.has(url)
    || !["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY"].includes(error.cause?.code)) return;
  return read(url);
}

export function salaBrowserSource(url, format, method, error, read = readPublicPage) {
  return verifiedPublicFallback(salaPages, url, format, method, error, read);
}

export function gnosjoBrowserSource(url, format, method, error, read = readPublicPage) {
  return verifiedPublicFallback(gnosjoPages, url, format, method, error, read);
}

// Only the named public Vandhalla pages have an independently observed
// issuer-chain failure. Chromium still validates the server certificate.
export function vandhallaBrowserSource(url, error, read = readPublicPage) {
  return verifiedPublicFallback(vandhallaPages, url, "text", "GET", error, read);
}

async function readPublicPage(url) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15_000 });
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block" });
    await page.route("**/*", route => {
      const request = route.request();
      return request.isNavigationRequest() && request.frame() === page.mainFrame() && request.url() === url
        ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 16_000 });
    if (!response?.ok() || response.url() !== url || response.request().redirectedFrom()
      || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unexpected municipal browser response for " + url + " (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    const limit = 12_000_000;
    if (Number(response.headers()["content-length"]) > limit) throw new Error("municipal browser page exceeds its size limit");
    const html = await page.content();
    if (Buffer.byteLength(html) > limit) throw new Error("municipal browser page exceeds its size limit");
    return html;
  } finally {
    await browser.close();
  }
}
