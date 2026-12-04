const activities = "https://www.aminnefritid.se/aktiviteter.html";
// The Sectigo certificate that expired on 3 December 2026 has this public key.
const operatorKey = "ghVCUApestQsSpTygGCquCSqWK7l+hqQAwfVsvyujVQ=";

export function aminneBrowserSource(url, format, method, error, read = readAminneActivities) {
  if (url !== activities || format !== "text" || method && method !== "GET"
    || error.cause?.code !== "CERT_HAS_EXPIRED") return;
  return read(url);
}

export async function navigateWithoutRedirects(page, url) {
  const session = await page.context().newCDPSession(page);
  const { frameTree: { frame } } = await session.send("Page.getFrameTree");
  let started = false;
  // Playwright routes only the initial request in a redirect chain.
  // Pause the response so Chromium cannot follow its Location header.
  const interceptionFailure = new Promise((_, reject) => {
    session.on("Fetch.requestPaused", ({ requestId, request, resourceType, frameId, responseStatusCode, responseErrorReason }) => {
      const requestStage = responseStatusCode === undefined && responseErrorReason === undefined;
      const initialRequest = requestStage && !started && frameId === frame.id && resourceType === "Document"
        && request.url === url && request.method === "GET";
      if (initialRequest) started = true;
      const redirect = responseStatusCode >= 300 && responseStatusCode < 400;
      const blocked = requestStage ? !initialRequest : redirect || responseErrorReason;
      const params = blocked ? { requestId, errorReason: "BlockedByClient" }
        : initialRequest ? { requestId, interceptResponse: true } : { requestId };
      const command = blocked ? "Fetch.failRequest" : initialRequest ? "Fetch.continueRequest" : "Fetch.continueResponse";
      session.send(command, params).then(() => {
        if (redirect) reject(new Error("Unexpected Åminne redirect from " + url));
      }, reject);
    });
  });
  await session.send("Fetch.enable", { patterns: [{ requestStage: "Request" }] });
  return Promise.race([interceptionFailure, page.goto(url, { waitUntil: "domcontentloaded", timeout: 15_000 })]);
}

async function readAminneActivities(url) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15_000,
    args: ["--ignore-certificate-errors-spki-list=" + operatorKey] });
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block", acceptDownloads: false });
    const response = await navigateWithoutRedirects(page, url);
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
