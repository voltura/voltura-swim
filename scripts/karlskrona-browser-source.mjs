const karlskrona = "https://www.karlskrona.se";
const poolDirectory = karlskrona + "/kultur-fritid-och-turism/idrott-och-motion/simhallar-och-utebad/";
const poolHours = poolDirectory + "oppettider/";
const poolPrices = poolDirectory + "priser/";
const companionAdmission = karlskrona + "/omsorg-och-stod/funktionsnedsattning/aktiviteter/kompiskortet/";
const headings = new Map([
  [poolDirectory, "Simhallar och utebad"],
  [poolHours, "Öppettider"],
  [poolPrices, "Priser"],
  [companionAdmission, "Kompiskortet Karlskrona"],
]);

export function karlskronaBrowserSource(url, format, method, status, read = readKarlskronaPage) {
  const heading = headings.get(url);
  if (!heading || status !== 403 || format !== "text" || method && method !== "GET") return;
  return read(url, heading);
}

async function readKarlskronaPage(url, heading) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 12_000 });
  try {
    const page = await browser.newPage({ locale: "sv-SE", timezoneId: "Europe/Stockholm", serviceWorkers: "block" });
    await page.route("**/*", route => {
      const request = route.request();
      const type = request.resourceType();
      const allowed = type === "document"
        ? request.frame() === page.mainFrame() && request.url() === url && request.method() === "GET"
        : request.url().startsWith(karlskrona + "/") && ["script", "xhr", "fetch"].includes(type);
      return allowed ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 14_000 });
    if (!response?.ok() || response.url() !== url || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unexpected Karlskrona browser response for " + url + " (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    const main = page.locator("main");
    await main.getByRole("heading", { name: heading, exact: true, level: 1 }).waitFor({ timeout: 7_000 });
    if (url === poolHours) await main.locator("table").first().waitFor({ state: "attached", timeout: 4_000 });
    const html = await page.content();
    if (page.url() !== url || Buffer.byteLength(html) > 2_000_000) {
      throw new Error("Unexpected Karlskrona browser document for " + url);
    }
    return html;
  } finally {
    await browser.close();
  }
}
