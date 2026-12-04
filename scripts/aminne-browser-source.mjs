const activities = "https://www.aminnefritid.se/aktiviteter.html";
// The Sectigo certificate that expired on 3 December 2026 has this public key.
const operatorKey = "ghVCUApestQsSpTygGCquCSqWK7l+hqQAwfVsvyujVQ=";

export function aminneBrowserSource(url, format, method, error, read = readAminneActivities) {
  if (url !== activities || format !== "text" || method && method !== "GET"
    || error.cause?.code !== "CERT_HAS_EXPIRED") return;
  return read(url);
}

async function readAminneActivities(url) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15_000,
    args: ["--ignore-certificate-errors-spki-list=" + operatorKey] });
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block", acceptDownloads: false });
    await page.route("**/*", route => {
      const request = route.request();
      return request.isNavigationRequest() && request.frame() === page.mainFrame() && !request.redirectedFrom()
        && request.url() === url && request.method() === "GET" ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15_000 });
    if (!response?.ok() || response.url() !== url || response.request().redirectedFrom()
      || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unexpected Åminne browser response for " + url + " (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    const limit = 1_000_000;
    if (Number(response.headers()["content-length"]) > limit) throw new Error("Åminne activities page exceeds its size limit");
    const html = await page.content();
    if (page.url() !== url || Buffer.byteLength(html) > limit || !/poolen ligger vid/iu.test(html)) {
      throw new Error("Unexpected Åminne activities document for " + url);
    }
    return html;
  } finally {
    await browser.close();
  }
}
