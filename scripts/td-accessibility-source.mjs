import { load } from "cheerio";

const origin = "https://www.t-d.se";
const inventoryOrigin = "https://td.azure-api.net";
const facilities = new Map([
  ["/sv/TD4/Avtal/Lidkopings-kommun/Framnas-utomhusbad/", { record: "2026/3086", name: "Framnäs utomhusbad", address: "Framnäsvägen 2", issuer: "Lidköpings kommun", published: "22 juni 2026" }],
  // The issuer's displayed spelling in this inventory is "Vänerborgs".
  ["/sv/TD4/Avtal/Vanersborgs-kommun/Bralandabadet/", { record: "2011/3299", name: "Brålandabadet", address: "Skolgatan 1", issuer: "Vänerborgs kommun", published: "18 december 2026" }],
  ["/sv/TD3/Avtal/Goteborgs-stad/Lundbybadet/Lundby-utomhusbad/", { record: "1003/8912", name: "Lundby utomhusbad", address: "Lantmannagatan 5", issuer: "Göteborgs stad", published: "12 oktober 2021" }],
  ["/sv/TD4/Avtal/Ale-kommun/Skepplanda-Simhall/", { record: "2041/3724", name: "Skepplanda Simhall", address: "Albotorget 9", issuer: "Ale kommun", detailed: true }],
  ["/sv/TD3/Avtal/Boras-Stad/Boras-Simarena/", { record: "1014/8057", name: "Borås Simarena", address: "Alidelundsgatan 12", issuer: "Borås Stad" }],
  ["/sv/TD3/Avtal/Boras-Stad/Sandaredsbadet-Boras-Stad/", { record: "1014/14091", name: "Sandaredsbadet Borås Stad", address: "Alingsåsvägen 9", issuer: "Borås Stad" }],
  ["/sv/TD3/Avtal/Boras-Stad/Stadsparksbadet-Boras-Stad/", { record: "1014/7868", name: "Stadsparksbadet Borås Stad", address: "Sven Eriksonsgatan 29", issuer: "Borås Stad" }],
  ["/sv/TD3/Avtal/Goteborgs-stad/Valhallabadet/", { record: "1003/10276", name: "Valhallabadet", address: "Valhallagatan 3", issuer: "Göteborgs stad" }],
  ["/sv/TD3/Avtal/Goteborgs-stad/Valhallabadet/Valhallabadet-Varmbadet/", { record: "1003/10280", name: "Valhallabadet, Varmbadet", address: "Valhallagatan 3", issuer: "Göteborgs stad" }],
  ["/sv/TD4/Avtal/Tidaholms-kommun/Badhuset-Forshallen/", { record: "2058/5064", name: "Badhuset Forshallen", address: "Forsgatan 7", issuer: "Tidaholms kommun", detailed: true }],
  ["/sv/TD4/Avtal/Klippans-kommun/Klippans-badhus/", { record: "2056/4620", name: "Klippans badhus", address: "Södra Skolgatan 2", issuer: "Klippans kommun", toiletOnly: true }],
  ["/sv/TD3/Avtal/Skovde-kommun/Billingens-fritidsomrade-Billingebadet/", { record: "1058/15155", name: "Billingens fritidsområde Billingebadet", address: "Arne Sandbergs väg", issuer: "Skövde kommun" }],
  ["/sv/TD3/Avtal/Boras-Stad/Boras-Simarena/Alidebergsbadet-Boras-Stad/", { record: "1014/14440", name: "Alidebergsbadet Borås Stad", address: "Alidelundsgatan 12", issuer: "Borås Stad" }],
  ["/sv/TD4/Avtal/Melleruds-kommun/Radahallen-Simhall/", { record: "2012/1628", name: "Rådahallen Simhall", address: "Bergsgatan 28", issuer: "Melleruds kommun" }],
  ["/sv/TD3/Avtal/Goteborgs-stad/Styrso-simhall/", { record: "1003/721", name: "Styrsö simhall", address: "Svante Orells väg 14", issuer: "Göteborgs stad" }],
  ["/sv/TD3/Avtal/Falkopings-kommun/Falkoping-stenstorpbadet/", { record: "1029/4483", name: "Falköping-stenstorpbadet", address: "Falköping-Stenstorp -Badet", issuer: "Falköpings kommun" }],
]);
let browserSession;
let activeInventories = 0;

export function tdAccessibilitySummary(toilet, pool) {
  const width = Number(toilet.match(/Fri dörrbredd:\s*(\d{2,3}) cm/u)?.[1]);
  if (!width || !/Armstöd:\s*(?:vänster|höger)/u.test(toilet)) {
    throw new Error("Missing measured wheelchair toilet details");
  }
  const limits = [];
  if (/Trappa för att komma i och ur bassäng:\s*nej/u.test(pool)) limits.push("trappa ner i bassängen");
  if (/Personlyft:\s*saknas/u.test(pool)) limits.push("personlyft");
  const limitation = limits.length ? " Inventeringen anger att " + limits.join(" och ") + " saknas." : "";
  return { description: "Rullstolstoaletten har " + width + " cm fri dörrbredd och armstöd." + limitation };
}

async function inventoryPanel(scope, name) {
  const button = scope.getByRole("button", { name, exact: true }).first();
  await button.waitFor({ timeout: 4_000 });
  if (await button.getAttribute("aria-expanded") !== "true") await button.click({ timeout: 4_000 });
  const panel = await button.getAttribute("aria-controls");
  if (!panel) throw new Error("Missing inventory panel for " + name);
  return scope.locator("#" + panel);
}

async function inventoryText(page, path) {
  let scope = page;
  for (const name of path) scope = await inventoryPanel(scope, name);
  return scope.innerText({ timeout: 4_000 });
}

async function defaultInventoryGuide(page, facility) {
  if (facility.detailed || facility.toiletOnly) {
    const toilet = await inventoryText(page, ["Rullstolstoalett (RWC)"]);
    const pool = facility.toiletOnly ? "" : await inventoryText(page, ["Bassängrum"]);
    return tdAccessibilitySummary(toilet, pool);
  }
  const general = await inventoryText(page, ["Allmän information"]);
  const confirmed = /Stor toalett:\s*finns/iu.test(general) && /Tillgång till enskild omklädning:\s*ja/iu.test(general);
  return { description: confirmed
    ? "Kommunens tillgänglighetsinventering anger att det finns en stor toalett och möjlighet till enskild omklädning." : "" };
}

async function renderInventory(url, facility, read = defaultInventoryGuide) {
  const browser = browserSession ??= import("playwright")
    .then(({ chromium }) => chromium.launch({ timeout: 15_000 }));
  activeInventories++;
  const record = facility.record;
  const routes = new Set([
    "/search/v1/public-issuers", "/search/v1/metadata", "/public/v1/facility/" + record,
    "/search/v1/inventory/" + record, "/public/v1/related/" + record, "/search/v1/summary/" + record,
  ]);
  let page;
  try {
    page = await (await browser).newPage({ serviceWorkers: "block", locale: "sv-SE" });
    await page.route("**/*", route => {
      const request = route.request();
      const target = new URL(request.url());
      if (request.method() !== "GET") return route.abort();
      if (request.isNavigationRequest()) {
        return request.frame() === page.mainFrame() && !request.redirectedFrom() && url === target.href
          ? route.continue() : route.abort();
      }
      const asset = target.origin === origin && (target.pathname === "/config.js" || target.pathname.startsWith("/assets/"))
        && ["script", "stylesheet"].includes(request.resourceType());
      const publicInventory = target.origin === inventoryOrigin && routes.has(target.pathname) &&
        ["fetch", "xhr"].includes(request.resourceType());
      return asset || publicInventory ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15_000 });
    if (!response?.ok() || response.url() !== url || response.request().redirectedFrom() ||
        !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unexpected inventory page response (HTTP " + (response?.status() ?? "unknown") + ")");
    }
    await page.getByRole("heading", { name: facility.name, exact: true }).first().waitFor({ timeout: 8_000 });
    const issuer = new RegExp("^Publicerad " + (facility.published ?? ".+") + " av " + facility.issuer + "$", "iu");
    if (!await page.getByText(facility.address, { exact: true }).first().isVisible() ||
        !await page.getByText(issuer).first().isVisible()) {
      throw new Error("Unexpected facility or authority in the inventory");
    }
    return await read(page, facility);
  } finally {
    try { await page?.close(); } finally {
      activeInventories--;
      if (!activeInventories) {
        browserSession = undefined;
        await browser.then(instance => instance.close(), () => {});
      }
    }
  }
}

export function tdAccessibilitySource(url, html, render = renderInventory) {
  const target = new URL(url);
  const facility = target.origin === origin && !target.username && !target.password && !target.search && !target.hash
    && facilities.get(target.pathname);
  if (!facility) throw new Error("Unreviewed accessibility inventory URL");
  const $ = load(html);
  if (!$("script[type='module'][src^='/assets/']").length || $("body").text().includes(facility.name)) {
    throw new Error("Unexpected accessibility inventory HTML");
  }
  return render(url, facility);
}

export function readTdAccessibilityPanels(url, html, paths) {
  return tdAccessibilitySource(url, html, (target, facility) => renderInventory(target, facility, async page => {
    const texts = [];
    for (const path of paths) texts.push(await inventoryText(page, path));
    return texts;
  }));
}
