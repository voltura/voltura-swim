import { load } from "cheerio";

export const kallanRelaxUrl = "https://kallanhotel.com/relax";

const vidaContent = "https://c--aa9a80bc-45c7-4f47-a288-fd834462352f-prod.lovable.cloud/rest/v1/site_content";
export const vidaSpaUrl = "https://www.sodraberget.se/spa/";
export const havsbadenSpaUrl = "https://hotellhavsbaden.se/spa";
const havsbadenPublicApi = "https://ppmfzxvvolobufdehxoz.supabase.co/rest/v1/";

const sources = new Map([
  ["https://www.hotellostersund.se/spa", { marker: "h1", title: "Cloud Spa" }],
  ["https://www.sodraberget.se/", {
    marker: "main section a[href='/spa']", title: "VIDA Spa",
    contentApi: vidaContent,
  }],
  [vidaSpaUrl, {
    marker: "main section h2", title: "Våra slottider på spa", contentApi: vidaContent,
    shellTitle: "Hotell Södra Berget | Spa & Konferens i Sundsvall",
  }],
  ["https://www.sodraberget.se/spa/spa-lounge", {
    marker: "h1", title: "Spa Lounge", contentApi: vidaContent,
    shellTitle: "Hotell Södra Berget | Spa & Konferens i Sundsvall",
  }],
  [havsbadenSpaUrl, {
    marker: "article h3", title: "Dagspa Sand",
    shellTitle: "Hotell Havsbaden | Spahotell nära Stockholm i Roslagen",
    contentApis: ["page_visibility", "theme_settings", "seo_metadata", "site_content", "spa_packages"]
      .map(path => havsbadenPublicApi + path),
  }],
  ["https://hotellhavsbaden.se/spa/spabaren", {
    marker: "h1", title: "Spabaren",
    shellTitle: "Hotell Havsbaden | Spahotell nära Stockholm i Roslagen",
    contentApis: ["page_visibility", "theme_settings", "seo_metadata", "site_content"]
      .map(path => havsbadenPublicApi + path),
  }],
  ["https://sensespa.se/en", {
    marker: "h1", title: "Sense Spa",
    shellTitle: "Sense Spa Luleå | Day spa with relaxation pool, saunas and lounge",
  }],
  [kallanRelaxUrl, { marker: "section p", title: "Daggäster är välkomna" }],
]);

export function hotelSpaBrowserSource(url, html, read = readHotelSpaPage) {
  const source = sources.get(url);
  if (!source) return;
  const $ = load(html);
  // These operators serve an empty application root and a same-origin module.
  if (source.shellTitle && ($("title").length !== 1 || $("title").text() !== source.shellTitle)) return;
  const body = $("body").clone();
  body.children("noscript").remove();
  const root = body.children("#root");
  if (root.length !== 1 || root.children().length || root.text().trim()
    || body.children().length !== 1 || body.text().trim()
    || !$("head script[type='module'][src^='/assets/']").length) return;
  return read(url, source);
}

async function readHotelSpaPage(url, { marker, title, contentApi, contentApis = contentApi ? [contentApi] : [] }) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15_000 });
  try {
    const origin = new URL(url).origin;
    const page = await browser.newPage({ locale: "sv-SE", timezoneId: "Europe/Stockholm", serviceWorkers: "block" });
    const isContentRequest = request => {
      if (!contentApis.length || !["fetch", "xhr"].includes(request.resourceType())) return false;
      const { origin, pathname } = new URL(request.url());
      return contentApis.includes(origin + pathname);
    };
    let contentFailed = false;
    page.on("requestfailed", request => { if (isContentRequest(request)) contentFailed = true; });
    page.on("response", response => { if (isContentRequest(response.request()) && !response.ok()) contentFailed = true; });
    await page.route("**/*", route => {
      const request = route.request();
      const target = new URL(request.url());
      if (request.method() !== "GET" || target.protocol !== "https:" || target.username || target.password) return route.abort();
      if (request.isNavigationRequest()) {
        return request.frame() === page.mainFrame() && !request.redirectedFrom() && target.href === url
          ? route.continue() : route.abort();
      }
      const asset = target.origin === origin && target.pathname.startsWith("/assets/")
        && ["script", "stylesheet"].includes(request.resourceType());
      return asset || isContentRequest(request) ? route.continue() : route.abort();
    });
    // Let the known public content request settle before reading the rendered page.
    const response = await page.goto(url, { waitUntil: "networkidle", timeout: 16_000 });
    if (!response?.ok() || response.url() !== url || response.request().redirectedFrom()
      || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unexpected spa browser response for " + url + " (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    if (contentFailed) throw new Error("Could not load the spa's public page content for " + url);
    await page.locator(marker).filter({ hasText: title }).first().waitFor({ timeout: 5_000 });
    const html = await page.content();
    if (page.url() !== url || Buffer.byteLength(html) > 2_000_000) {
      throw new Error("Unexpected spa browser document for " + url);
    }
    return html;
  } finally {
    await browser.close();
  }
}
