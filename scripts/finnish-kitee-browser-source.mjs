// Kitee VesPeli browser source (Playwright fallback, same pattern as
// scripts/karlskrona-browser-source.mjs and scripts/aminne-browser-source.mjs).
//
// UNVALIDATED — DRAFT, NOT wired into the importer. kitee.fi/vespeli is a
// Liferay page: a plain fetch returns the shell with no pool hours
// ("Aukioloajat" is a tab link; the hours load via JS/portlets). The raw
// HTML fetched 2026-12-09 confirms the shell has no hours, so the adapter
// in finnish-pool-hours-r2.mjs cannot run on a plain download. This module
// renders the page in headless Chromium and returns the rendered HTML so
// the parser can run on it — but the rendered shapes the parser expects
// come from an earlier rendering and have NOT been re-confirmed. Validate
// on Lenovo before wiring: run the parser against the rendered HTML and
// confirm the week lines, cutoffs and Christmas closures match.
//
// Wiring (only after Lenovo validation): add kiteeBrowserSource to the
// fallback chain in scripts/import.mjs next to salaBrowserSource /
// karlskronaBrowserSource / aminneBrowserSource, and add the URL to the
// registry's browser-source note. Do not wire it before then.

const kitee = "https://www.kitee.fi";
const vesPeli = kitee + "/vespeli";

export function kiteeBrowserSource(url, format, method, error, read = readKiteePage) {
  // NOTE: the importer's fallback chain only runs on a fetch error, but a
  // plain fetch of kitee.fi/vespeli SUCCEEDS (200) with a shell that has no
  // hours — so this cannot trigger from that chain as-is. Wiring requires
  // the importer to call it when the fetched HTML lacks the VesPeli hours
  // (a content check), not only on a fetch error. The error argument is
  // accepted for signature compatibility and ignored.
  if (url !== vesPeli || format !== "text" || (method && method !== "GET")) return;
  return read(url);
}

async function readKiteePage(url) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 12_000 });
  try {
    const page = await browser.newPage({ locale: "fi-FI", timezoneId: "Europe/Helsinki", serviceWorkers: "block" });
    await page.route("**/*", route => {
      const request = route.request();
      const type = request.resourceType();
      const allowed = type === "document"
        ? request.frame() === page.mainFrame() && request.url() === url && request.method() === "GET"
        : request.url().startsWith(kitee + "/") && ["script", "xhr", "fetch"].includes(type);
      return allowed ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 14_000 });
    if (!response?.ok() || response.url() !== url || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unexpected Kitee browser response for " + url + " (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    // The pool hours load via JS into the page body; wait until the VesPeli
    // hours text is present, then return the rendered document.
    await page.locator("body").waitFor({ state: "attached", timeout: 7_000 });
    await page.waitForFunction(
      () => document.body?.innerText?.includes("VesPeli") && /aukioloajat|uimahalli/iu.test(document.body.innerText),
      { timeout: 10_000 },
    );
    const html = await page.content();
    if (page.url() !== url || Buffer.byteLength(html) > 2_000_000) {
      throw new Error("Unexpected Kitee browser document for " + url);
    }
    return html;
  } finally {
    await browser.close();
  }
}
