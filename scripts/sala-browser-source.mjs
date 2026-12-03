const salaPages = new Set([
  "https://www.sala.se/info/14135",
  "https://www.sala.se/contact/1866",
  "https://www.sala.se/contactother/15459/",
]);

export function salaBrowserSource(url, format, method, error, read = readSalaPage) {
  // Chromium can retrieve Sala's missing intermediate and verify the full chain.
  if (format !== "text" || method && method !== "GET" || !salaPages.has(url)
    || !["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY"].includes(error.cause?.code)) return;
  return read(url);
}

async function readSalaPage(url) {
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
      throw new Error("Unexpected Sala browser response for " + url + " (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    const limit = 12_000_000;
    if (Number(response.headers()["content-length"]) > limit) throw new Error("Sala browser page exceeds its size limit");
    const html = await page.content();
    if (Buffer.byteLength(html) > limit) throw new Error("Sala browser page exceeds its size limit");
    return html;
  } finally {
    await browser.close();
  }
}
