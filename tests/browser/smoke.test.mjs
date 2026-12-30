import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";
import { preview } from "vite";

const root = new URL("../../", import.meta.url);
const catalogueFile = new URL("public/data/catalog.v1.json", root);
const dataHost = "https://voltura.se/swim/";
const ratingsUrl = dataHost + "swim-ratings.php";
const reportUrl = dataHost + "swim-report.php";
const poolId = "eriksdalsbadet";
const poolName = "Eriksdalsbadet";
const transparent = "rgba(0, 0, 0, 0)";

let server, browser, origin, catalogue, serveUpdateFixture;

before(async () => {
  await access(new URL("dist/sw.js", root)).catch(() => {
    throw new Error("Run npm run build before npm run test:browser.");
  });
  const { generatedAt } = JSON.parse(await readFile(catalogueFile, "utf8"));
  catalogue = { version: 1, release: generatedAt.replace(/[-:.]/gu, ""), generatedAt, publishedAt: generatedAt };
  server = await preview({
    root: fileURLToPath(root), configFile: false, appType: "mpa", logLevel: "error",
    preview: { host: "127.0.0.1", port: 0, open: false },
    plugins: [{
      name: "browser-update-fixture",
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          if (serveUpdateFixture) serveUpdateFixture(request, response, next);
          else next();
        });
      },
    }],
  });
  origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  try { await browser?.close(); }
  finally { await server?.close(); }
});

function reply(route, json, status = 200) {
  return route.fulfill({ json, status, headers: { "access-control-allow-origin": origin } });
}

async function openPage(t, options = {}) {
  const context = await browser.newContext({
    locale: "en-US", timezoneId: "Europe/Stockholm", viewport: { width: 1440, height: 900 },
    serviceWorkers: "block", ...options,
  });
  t.after(() => context.close());
  await context.addInitScript(() => localStorage.setItem("voltura-swim-welcome-seen", "1"));
  // Serve fixtures for the public contracts and keep every browser request local.
  await context.route("**/*", route => {
    const url = route.request().url();
    if (new URL(url).origin === origin) return route.continue();
    if (url === dataHost + "data/current.v1.json") return reply(route, catalogue);
    if (url === `${dataHost}data/releases/${catalogue.release}/catalog.v1.json`) {
      return route.fulfill({ path: fileURLToPath(catalogueFile), headers: { "access-control-allow-origin": origin } });
    }
    if (url === ratingsUrl && route.request().method() === "GET") return reply(route, { ratings: {} });
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.setDefaultNavigationTimeout(10000);
  return page;
}

async function openDirectory(page) {
  await page.goto(process.env.SWIM_HOSTED_SWEDEN === "1" ? origin + "/se/" : origin, { waitUntil: "domcontentloaded" });
  await page.locator("#filtered-cards .card").first().waitFor();
}

async function serveSearchFixture(page, updateSection) {
  const checkedAt = await page.evaluate(() => new Date().toISOString());
  const data = JSON.parse(await readFile(catalogueFile, "utf8"));
  const venue = data.facilities.find(facility => facility.id === poolId);
  const [section] = venue.sections;
  section.sources.hours.checkedAt = checkedAt;
  section.holidays = [];
  section.exceptions = [];
  section.schedules = [];
  delete section.closure;
  delete section.statusRequired;
  delete section.outdoorStatusRequired;
  section.hours = [{
    label: "Public swimming", kind: "swim", notes: [], source: section.sources.hours,
    week: Array.from({ length: 7 }, () => [{ start: 677, end: 1000 }]),
  }];
  updateSection?.(section);
  venue.sections = [section];
  await page.route(`${dataHost}data/releases/${catalogue.release}/catalog.v1.json`,
    route => reply(route, { ...data, facilities: [venue] }));
  return section;
}

test("approximate pool ranges use the selected language and remain distinct from guaranteed temperatures", async t => {
  for (const [language, decimal] of [["sv", ","], ["en", "."]]) await t.test(language, async t => {
    const page = await openPage(t);
    await page.addInitScript(language => {
      localStorage.setItem("voltura-swim-settings", JSON.stringify({ language, tabsOnDemand: true, units: "metric" }));
    }, language);
    await serveSearchFixture(page, section => {
      section.pools = [
        { name: "Sommarpool", temperatureRangeApproximate: [22.5, 24] },
        { name: "Motionsbassäng", temperature: [27.5, 28] },
        { name: "Varmbassäng", temperatureMinimum: 30 },
      ];
    });
    await page.goto(origin + "/bad/" + poolId + "/");
    await page.locator('.detail-tabs [data-tab="pools"]').click();
    const badges = page.locator(".pool-list .feature");
    await badges.first().waitFor();
    assert.deepEqual(await badges.allTextContents(), ["≈ 22" + decimal + "5–24 °C", "27" + decimal + "5–28 °C", "≥ 30 °C"]);
  });
});

test("the country selector uses its snapshot count until a valid live index is available", async t => {
  const { facilities } = JSON.parse(await readFile(catalogueFile, "utf8"));
  // Hosted builds generate the chooser from the published release. Count its
  // distinct English facility pages without refetching a later live pointer.
  const snapshotCount = process.env.SWIM_HOSTED_SWEDEN === "1"
    ? new Set((await readFile(new URL("dist/sitemap.xml", root), "utf8")).match(/<loc>https?:\/\/[^/]+\/bad\/[a-z0-9-]+\/<\/loc>/gu)).size
    : new Set(facilities.map(({ id }) => id)).size;
  assert.ok(snapshotCount > 0);
  const indexUrl = `${dataHost}data/releases/${catalogue.release}/facility-ids.v1.json`;
  const page = await openPage(t, { ...devices["iPhone 13"] });
  const url = origin + "/?choose=1";
  const link = page.locator('.market-chooser .coverage-list a[data-market="se"]');
  const label = link.locator(".coverage-count");
  await page.route(indexUrl, route => reply(route, { version: 1, generatedAt: "stale", ids: [] }));
  const invalidIndex = page.waitForResponse(indexUrl);
  await page.goto(url);
  await invalidIndex;
  assert.equal(await label.textContent(), `${snapshotCount} listed pools`);

  const { promise: waitingForFocus, resolve: continueRequest } = Promise.withResolvers();
  await page.unroute(indexUrl);
  await page.route(indexUrl, async route => {
    await waitingForFocus;
    await reply(route, { version: 1, generatedAt: catalogue.generatedAt, ids: [poolId] });
  });
  try {
    await page.reload({ waitUntil: "domcontentloaded" });
    await link.focus();
  } finally {
    continueRequest();
  }
  await link.getByText("1 listed pool", { exact: true }).waitFor();
  assert.equal(await link.evaluate(element => element === document.activeElement), true);
});

test("the published document is styled before the app module runs", async t => {
  const page = await openPage(t);
  await page.route("**/assets/index-*.js", route => route.abort());
  for (const path of ["/", "/se/", "/sv/", "/bad/eriksdalsbadet/"]) {
    await page.goto(origin + path);
    await page.locator("[data-published-page] h1").waitFor();
    assert.equal(await page.locator('head link[rel="stylesheet"]').count(), 1);
    assert.equal(await page.locator("body").evaluate(body => getComputedStyle(body).margin), "0px");
    assert.match(await page.locator("body").evaluate(body => getComputedStyle(body).fontFamily), /Inter/u);
  }
});

test("a slow main module never exposes the static list before the app starts", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("voltura-swim-settings", JSON.stringify({ theme: "forest", mode: "dark" })));
  const palette = () => page.evaluate(() => {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    return [root.dataset.theme, root.dataset.mode, style.backgroundColor, style.color,
      style.getPropertyValue("--accent"), document.querySelector('meta[name="theme-color"]').content];
  });
  const held = Promise.withResolvers();
  const catalogueUrl = dataHost + "data/releases/" + catalogue.release + "/catalog.v1.json";
  const downloads = [];
  page.on("request", request => {
    if (request.url() === catalogueUrl) downloads.push(request.url());
  });
  const requested = page.waitForRequest(catalogueUrl);
  let initial;
  await page.route("**/assets/main-*.js", async route => {
    await held.promise;
    await route.continue();
  });
  try {
    await page.goto(origin + "/spas/", { waitUntil: "domcontentloaded" });
    await page.locator("[data-published-page] li").first().waitFor({ state: "attached" });
    // The old first-paint rule exposed the plain list after 250 ms.
    await page.locator("#swim-start").waitFor();
    // The data request can proceed while the UI code is still in flight.
    await requested;
    initial = await palette();
    assert.deepEqual(initial.slice(0, 2), ["forest", "dark"]);
    assert.equal(await page.locator("[data-published-page]").isVisible(), false);
  } finally { held.resolve(); }
  await page.locator("#results .card").first().waitFor();
  assert.equal(await page.locator("[data-published-page]").count(), 0);
  assert.equal(await page.locator("#swim-start").isVisible(), false);
  assert.deepEqual(await palette(), initial);
  assert.deepEqual(downloads, [catalogueUrl]);
});

test("a failed main module leaves the published spa list readable", async t => {
  const page = await openPage(t);
  await page.route("**/assets/main-*.js", route => route.abort());
  await page.goto(origin + "/spas/");
  await page.locator("[data-published-page] li a").first().waitFor();
  assert.match(await page.locator("main h1").textContent(), /Day spas in Sweden/u);
});

test("guides and facilities show the app layout throughout a pending catalogue request", async t => {
  const paths = [
    "/spas/", "/sv/spas/", "/spas/01/", "/spas/counties/", "/counties/", "/counties/01/",
    "/cities/stockholm/", "/bad/eriksdalsbadet/",
  ];
  if (process.env.VITE_SWIM_PUBLISHED_MARKETS?.split(",").includes("dk")) {
    paths.push("/dk/spas/", "/dk/regions/", "/dk/da/spas/regions/");
  }
  if (process.env.VITE_SWIM_PUBLISHED_MARKETS?.split(",").includes("is")) paths.push("/is/is/", "/is/is/municipalities/6601/");
  for (const path of paths) {
    const page = await openPage(t, { ...devices["iPhone 13"] });
    const held = Promise.withResolvers();
    await page.route(/\/data\/(?:[a-z]{2}\/)?current\.v1\.json$/u, async route => {
      await held.promise;
      await route.abort();
    });
    try {
      await page.goto(origin + path, { waitUntil: "domcontentloaded" });
      await page.locator("#main").waitFor();
      assert.equal(await page.locator("#main .empty").count(), 1, path);
      assert.equal(await page.locator("#main [data-action=retry]").count(), 0, path);
      assert.equal(await page.locator("#main h1").count(), 1, path);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, path);
      if (path === "/is/is/") assert.equal(await page.locator('.coverage-note a[href$="/spas/"]').isVisible(), true);
      if (path.startsWith("/spas/")) assert.match(await page.locator("#main .empty").textContent(), /Loading day spas/u);
      if (path === "/sv/spas/") assert.match(await page.locator("#main .empty").textContent(), /Laddar dagspa/u);
      if (path.includes("/spas/") && !/\/(counties|regions)\/$/u.test(path)) {
        assert.equal(await page.locator("#main .spa-visit-info").isVisible(), true, path);
        assert.equal(await page.locator("#main .guide-directory").isVisible(), true, path);
      }
    } finally { held.resolve(); }
    await page.close();
  }
});

test("the directory and spa guide reserve room for the count while loading", async t => {
  for (const [path, action] of [["/spas/", "coverage-location"], ["/se/", "nearest-sort"]]) {
    const page = await openPage(t, { ...devices["iPhone 13"], viewport: { width: 320, height: 680 } });
    const held = Promise.withResolvers();
    await page.route(dataHost + "data/current.v1.json", async route => {
      await held.promise;
      await reply(route, catalogue);
    });
    const button = page.locator(`[data-action="${action}"]`);
    let before;
    try {
      await page.goto(origin + path, { waitUntil: "domcontentloaded" });
      await page.locator("#results .empty").waitFor();
      await page.evaluate(() => document.fonts.ready);
      before = await button.boundingBox();
      assert.equal(await page.locator("#result-count").textContent(), "");
    } finally { held.resolve(); }
    await page.locator("#results .card").first().waitFor();
    const after = await button.boundingBox();
    // The local fixture and the published list may have slightly different totals.
    assert.ok(Math.abs(before.x - after.x) < 6 && before.y === after.y, JSON.stringify({ path, before, after }));
    await page.close();
  }
});

test("the spa fallback returns on failure and the layout recovers after retry", async t => {
  const page = await openPage(t);
  const pointer = dataHost + "data/current.v1.json";
  let failed = true;
  await page.route(pointer, route => failed ? reply(route, {}, 503) : reply(route, catalogue));
  await page.goto(origin + "/spas/");
  const retry = page.locator('[data-action="retry"]');
  await retry.waitFor();
  const link = page.locator('#main a[href*="/bad/"]').first();
  assert.equal(await link.isVisible(), true);
  failed = false;
  await retry.click();
  await page.locator("#results .card").first().waitFor();
  assert.equal(await retry.count(), 0);
  assert.equal(await page.locator("#main > ul").count(), 0);
});

test("touch gives feedback before lift and a cancelled press never opens settings", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], colorScheme: "dark" });
  await openDirectory(page);
  const control = page.locator("header button.settings");
  const shadow = () => control.evaluate(button => getComputedStyle(button).boxShadow);
  const before = await shadow();
  const { x, y, width, height } = await control.boundingBox();
  const session = await page.context().newCDPSession(page);
  const point = { x: x + width / 2, y: y + height / 2 };
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  assert.notEqual(await shadow(), before);
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await session.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  assert.equal(await shadow(), before);
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await control.tap();
  await page.locator("dialog[open] .settings-fields").waitFor();
  assert.equal(await page.locator("[data-swim-pressed]").count(), 0);
});

test("a returning visitor can use the cached directory before the live pointer responds", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  await openDirectory(page);
  const held = Promise.withResolvers();
  let requests = 0;
  await page.route(dataHost + "data/current.v1.json", async route => {
    requests++;
    await held.promise;
    await reply(route, catalogue);
  });
  try {
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("searchbox").fill(poolName);
    await page.locator("#filtered-cards").getByRole("link", { name: poolName, exact: true }).waitFor();
    assert.equal(requests, 1);
    assert.equal(await page.locator("[data-published-page]").count(), 0);
  } finally { held.resolve(); }
});

test("a cached catalogue missing the requested venue cannot flash the static page before the fresh release", async t => {
  const page = await openPage(t);
  const old = JSON.parse(await readFile(catalogueFile, "utf8"));
  old.facilities = old.facilities.filter(facility => facility.id !== poolId);
  old.generatedAt = new Date(Date.parse(old.generatedAt) - 60_000).toISOString();
  const previous = { ...catalogue, generatedAt: old.generatedAt, publishedAt: old.generatedAt,
    release: old.generatedAt.replace(/[-:.]/gu, "") };
  const pointer = dataHost + "data/current.v1.json";
  const held = Promise.withResolvers();
  let first = true;
  await page.route(pointer, async route => {
    if (first) return reply(route, previous);
    await held.promise;
    await reply(route, catalogue);
  });
  await page.route(dataHost + "data/releases/" + previous.release + "/catalog.v1.json", route => reply(route, old));
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await page.waitForFunction(() => document.getElementById("catalogue-age")?.textContent);
  // An unchanged release must still leave the article available after the check.
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.getElementById("catalogue-age")?.textContent);
  await page.locator("#main > ul").first().waitFor();
  first = false;
  // The pointer can now start before the app module. Check every intervening
  // frame, including those before the normal loading layout is mounted.
  await page.addInitScript(() => {
    window.exposedArticle = false;
    function inspect() {
      const article = document.querySelector("[data-published-page] ul, #main > ul");
      if (article?.getClientRects().length && getComputedStyle(article).visibility === "visible") window.exposedArticle = true;
      if (!document.querySelector(".detail-tabs")) requestAnimationFrame(inspect);
    }
    requestAnimationFrame(inspect);
  });
  const checking = page.waitForRequest(pointer);
  try {
    await page.reload({ waitUntil: "domcontentloaded" });
    await checking;
    await page.locator("#main").waitFor();
    assert.equal(await page.locator("#main .empty").count(), 1);
    assert.equal(await page.locator("#main h1").textContent(), poolName);
    assert.equal(await page.locator("#main > ul").count(), 0);
  } finally { held.resolve(); }
  await page.locator(".detail-tabs").waitFor();
  assert.equal(await page.evaluate(() => window.exposedArticle), false);
});

test("published Swedish facility details survive an unavailable catalogue and recover on retry", async t => {
  const page = await openPage(t);
  const pointer = dataHost + "data/current.v1.json";
  let unavailable = true;
  await page.route(pointer, route => unavailable ? reply(route, {}, 503) : reply(route, catalogue));
  const path = "/sv/bad/eriksdalsbadet/";
  const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
  assert.equal(response.status(), 200);
  const retry = page.locator('[data-action="retry"]');
  await retry.waitFor();
  assert.equal(await page.getByRole("heading", { name: poolName, exact: true, level: 1 }).count(), 1);
  assert.match(await page.locator("main").textContent(), /Angivna bassänglängder/u);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://swim.voltura.se" + path);
  unavailable = false;
  await retry.click();
  await page.locator(".detail-tabs").waitFor();
  await page.getByRole("heading", { name: poolName, exact: true, level: 1 }).waitFor();
  await retry.waitFor({ state: "hidden" });
});

test("language preference keeps the original venue readable when live data fails", async t => {
  const page = await openPage(t, { locale: "sv-SE" });
  await page.route(dataHost + "data/current.v1.json", route => reply(route, {}, 503));
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await page.locator('[data-action="retry"]').waitFor();
  assert.equal(new URL(page.url()).pathname, "/sv/bad/eriksdalsbadet/");
  await page.locator('#main article[lang="en"]').getByRole("heading", { name: poolName, exact: true, level: 1 }).waitFor();
});

test("a published venue survives a catalogue that predates its addition", async t => {
  const page = await openPage(t);
  const old = JSON.parse(await readFile(catalogueFile, "utf8"));
  old.facilities = old.facilities.filter(facility => facility.id !== poolId);
  const url = `${dataHost}data/releases/${catalogue.release}/catalog.v1.json`;
  await page.route(url, route => reply(route, old));
  const loaded = page.waitForResponse(url);
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await loaded;
  await page.waitForLoadState("networkidle");
  await page.locator("#main").getByRole("heading", { name: poolName, exact: true, level: 1 }).waitFor();
  assert.ok(await page.locator("#main a[href^='https://']").count());
});

test("Swedish municipality and facility pages are crawlable and an unknown facility is a real 404", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], javaScriptEnabled: false });
  const guide = "/sv/cities/stockholm/";
  const response = await page.goto(origin + guide);
  assert.equal(response.status(), 200);
  assert.match(await page.getByRole("heading", { level: 1 }).textContent(), /Stockholm/u);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://swim.voltura.se" + guide);
  assert.equal(await page.locator('a[href="/sv/bad/eriksdalsbadet/"]').count(), 1);
  const facility = await Promise.all([
    page.waitForResponse(response => response.request().isNavigationRequest() && response.url().endsWith("/sv/bad/eriksdalsbadet/")),
    page.getByRole("link", { name: poolName, exact: true }).click(),
  ]).then(([response]) => response);
  assert.equal(facility.status(), 200);
  assert.equal(await page.locator("html").getAttribute("lang"), "sv");
  assert.equal(await page.getByRole("heading", { name: poolName, level: 1, exact: true }).count(), 1);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://swim.voltura.se/sv/bad/eriksdalsbadet/");
  assert.equal(await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute("href"), "https://swim.voltura.se/bad/eriksdalsbadet/");
  const metadata = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.equal(metadata.name, poolName);
  assert.equal(metadata.address.addressCountry, "SE");
  assert.equal(metadata.openingHoursSpecification, undefined);
  assert.match(await page.locator("[data-published-page]").textContent(), /Angivna bassänglängder/u);
  const missing = await page.goto(origin + "/sv/bad/nonexistent-venue-test-2178/");
  assert.equal(missing.status(), 404);
  assert.equal(await page.locator("[data-published-page]").count(), 0);
});

test("the desktop empty search applies a confirmed time and preserves search and filters", async t => {
  const page = await openPage(t);
  await page.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  await serveSearchFixture(page);
  await page.goto(origin + "/?municipality=0180", { waitUntil: "domcontentloaded" });
  await page.locator("#filtered-cards .card").first().waitFor();
  await page.locator("#query").fill(poolName);
  await page.locator('[data-action="filters"]').click();
  await page.locator('[name="environment"]').selectOption("indoor");
  await page.locator('[data-action="open-filter"]').click();
  const action = page.getByRole("button", { name: /Try .*11:17/u });
  await action.waitFor();
  assert.equal(await page.locator("#result-count").textContent(), "0 results");
  assert.equal(await page.locator('[data-action="open-filter"]').getAttribute("aria-pressed"), "true");
  await action.press("Enter");
  assert.equal(await page.locator("#result-count").textContent(), "1 result");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "result-count");
  assert.equal(await page.locator("#query").inputValue(), poolName);
  assert.equal(await page.locator('[name="environment"]').inputValue(), "indoor");
  assert.equal(new URL(page.url()).searchParams.get("municipality"), "0180");
  assert.equal(await page.locator('[name="plan-date"]').inputValue(), "2026-12-07");
  assert.equal(await page.locator('[name="plan-hour"]').inputValue(), "11");
  assert.equal(await page.locator('[name="plan-minute"]').inputValue(), "17");
  assert.equal(await page.locator(".search-empty").count(), 0);

  await page.locator('[name="environment"]').selectOption("outdoor");
  await page.getByRole("button", { name: /Remove Outdoor.*1 result/iu }).click();
  assert.equal(await page.locator("#result-count").textContent(), "1 result");
  assert.equal(await page.locator('[name="environment"]').inputValue(), "");
  assert.equal(await page.locator("#query").inputValue(), poolName);
  assert.equal(await page.locator('[name="plan-hour"]').inputValue(), "11");
});

test("the phone empty search widens the radius by one choice and shows the matching count", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], viewport: { width: 320, height: 700 },
    permissions: ["geolocation"], geolocation: { latitude: 59.48, longitude: 18.08 } });
  await serveSearchFixture(page);
  await openDirectory(page);
  await page.locator("#query").fill(poolName);
  await page.locator('[data-action="filters"]').tap();
  await page.locator('[data-action="near-me"]').tap();
  const radius = page.locator('[name="radius"]');
  await radius.selectOption("10");
  const action = page.getByRole("button", { name: /Search within 25 km.*1 result/u });
  await action.waitFor();
  const bounds = await action.boundingBox();
  assert.ok(bounds.height >= 44 && bounds.x >= 0 && bounds.x + bounds.width <= 320);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  assert.equal(await radius.inputValue(), "10");
  await action.tap();
  assert.equal(await radius.inputValue(), "25");
  assert.equal(await page.locator("#query").inputValue(), poolName);
  assert.equal(await page.locator("#result-count").textContent(), "1 result");
});

test("the Swedish phone empty search exposes official hours and preselects a known missing municipality", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], viewport: { width: 320, height: 700 }, colorScheme: "dark" });
  await page.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  const section = await serveSearchFixture(page, section => { section.sources.hours.checkedAt = "2026-12-06T08:00:00Z"; });
  await page.goto(origin + "/sv/", { waitUntil: "domcontentloaded" });
  await page.locator("#filtered-cards .card").first().waitFor();
  await page.locator("#query").fill(poolName);
  await page.locator('[data-action="open-filter"]').tap();
  const official = page.getByRole("link", { name: /Officiella öppettider.*Eriksdalsbadet/u });
  assert.equal(await official.isVisible(), false);
  await page.getByText("Kontrollera öppettider hos baden").tap();
  await official.waitFor();
  assert.equal(await official.getAttribute("href"), section.sources.hours.url);
  const recoveryBadge = page.locator(".recovery-pools .badge.unconfirmed");
  assert.equal(await recoveryBadge.count(), 1);
  assert.equal((await recoveryBadge.textContent()).trim(), "Inga öppettider för det här urvalet");
  assert.equal(await page.locator('[data-action="open-filter"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

  await page.locator("#query").fill("Danderyd");
  assert.equal(await page.locator(".search-empty a").getAttribute("href"), "/sv/counties/01/");
  const report = page.locator('.search-empty [data-action="report"]');
  await report.tap();
  await page.locator("#pool-report").waitFor();
  assert.equal(await page.locator('#pool-report [name="municipality"]').inputValue(), "Danderyd");
  await page.locator('dialog [data-action="close"]').tap();
  assert.equal(await report.evaluate(button => button === document.activeElement), true);
});

test("empty-search recovery with no timetable says hours are not verified", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], viewport: { width: 320, height: 700 } });
  await page.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  await serveSearchFixture(page, section => { section.hours = []; section.exceptions = []; section.holidays = []; });
  await page.goto(origin + "/sv/", { waitUntil: "domcontentloaded" });
  await page.locator("#filtered-cards .card").first().waitFor();
  await page.locator("#query").fill(poolName);
  await page.locator('[data-action="open-filter"]').tap();
  await page.getByText("Kontrollera öppettider hos baden").tap();
  const badge = page.locator(".recovery-pools .badge.unconfirmed");
  await badge.waitFor();
  assert.equal((await badge.textContent()).trim(), "Öppettiderna är inte verifierade");
});

test("the mobile planner carries a localized swim duration and the exact programme through a shared link", async t => {
  const phone = { ...devices["iPhone 13"], viewport: { width: 320, height: 700 } };
  const addProgrammes = section => {
    const week = (...intervals) => Array.from({ length: 7 }, () => intervals);
    section.hours = [
      { ...section.hours[0], label: "50 m lap swim", poolLength: 50, week: week({ start: 600, end: 660 }, { start: 720, end: 840 }) },
      { ...section.hours[0], label: "Family swim", poolKind: "leisure", week: week({ start: 540, end: 840 }) },
      { ...section.hours[0], label: "Reception", kind: "entry", week: week({ start: 540, end: 780 }) },
    ];
    section.pools = [{ name: "50 m", kind: "lap", length: 50 }, { name: "Family pool", kind: "leisure" }];
  };
  const page = await openPage(t, phone);
  await page.addInitScript(() => Object.defineProperty(navigator, "share", {
    value: async data => sessionStorage.setItem("sharedSwimPlan", data.url),
  }));
  await page.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  await serveSearchFixture(page, addProgrammes);
  await openDirectory(page);
  await page.locator('#filtered-cards [data-action="favorite"]').tap();
  await page.locator('[data-action="language"]').tap();
  await page.getByRole("button", { name: "Deutsch", exact: true }).tap();
  assert.equal(await page.locator("html").getAttribute("lang"), "de");
  await page.locator("#query").fill(poolName);
  await page.locator('[data-action="filters"]').tap();
  await page.locator('[name="length"]').selectOption("50");
  await page.locator('[data-action="plan"]').tap();
  await page.locator('[name="plan-hour"]').selectOption("10");
  await page.locator('[name="plan-minute"]').selectOption("45");
  await page.getByLabel("Schwimmdauer").selectOption("60");
  await page.getByRole("button", { name: /um 12:00 versuchen/u }).waitFor();
  assert.match(await page.locator("#result-count").textContent(), /^0 /u);
  await page.getByRole("button", { name: /um 12:00 versuchen/u }).tap();
  assert.equal(await page.locator('[name="plan-duration"]').inputValue(), "60");
  await page.locator('[name="plan-minute"]').selectOption("45");
  const favorite = page.locator(`.favorite-cards [data-facility="${poolId}"]`);
  assert.equal(await favorite.locator(".badge.open").count(), 0);
  assert.match(await favorite.innerText(), /50 m lap swim\s*12:00–14:00/u);
  await page.locator('[data-action="density"]').tap();
  await favorite.and(page.locator(".compact-card")).waitFor();
  assert.equal(await favorite.locator(".badge.open").count(), 0);
  assert.match(await favorite.innerText(), /50 m lap swim\s*12:00–14:00/u);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

  await page.locator('[data-view="map"]').tap();
  await page.locator(".leaflet-marker-icon").first().tap();
  const mapLink = page.locator(".leaflet-popup a[data-nav='detail']");
  await mapLink.waitFor();
  const mapPlan = new URL(await mapLink.getAttribute("href"), origin);
  assert.match(mapPlan.searchParams.get("programme"), /50 m lap swim/u);
  await page.locator('[data-view="list"]').tap();
  await page.locator(".favorite-cards").getByRole("link", { name: poolName, exact: true }).tap();
  const summary = page.locator(".planned-summary");
  await summary.getByRole("heading", { name: "Dein Schwimmplan" }).waitFor();
  assert.equal((await summary.locator(".badge.open").textContent()).trim(), "Geplanter Einlass");
  assert.match(await summary.innerText(), /50 m lap swim.*12:00–14:00/u);
  assert.match(await summary.innerText(), /12:45/u);
  assert.match(await summary.innerText(), /13:00/u);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.locator('[data-action="share"]').tap();
  const url = new URL(await page.evaluate(() => sessionStorage.getItem("sharedSwimPlan")));
  assert.equal(url.searchParams.get("duration"), "60");
  assert.equal(url.searchParams.get("length"), "50");
  assert.equal(url.searchParams.get("programme"), mapPlan.searchParams.get("programme"));

  const recipient = await openPage(t);
  await recipient.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  await serveSearchFixture(recipient, addProgrammes);
  await recipient.goto(url.href);
  await recipient.getByRole("heading", { name: "Your swim plan" }).waitFor();
  assert.match(await recipient.locator(".planned-summary").innerText(), /50 m lap swim.*12:00–14:00/u);

  url.searchParams.set("when", "2026-12-07T10:45");
  await recipient.goto(url.href);
  await recipient.getByText("This swim plan does not fit the published schedule.").waitFor();
  assert.equal(await recipient.locator(".planned-summary").getByText("Family swim").count(), 0);
});

test("spa guides keep their county and spa scope in both languages", async t => {
  const page = await openPage(t, { locale: "sv-SE" });
  await page.goto(origin + "/sv/spas/");
  await page.getByRole("heading", { name: "Spa och dagspa i Sverige" }).waitFor();
  await page.locator('[data-facility="arken-art-garden-spa"]').waitFor({ state: "attached" });
  await page.getByRole("link", { name: "Dagspa per län", exact: true }).click();
  await page.getByRole("link", { name: /^Stockholms län/u }).click();
  await page.getByRole("heading", { name: "Spa och dagspa i Stockholms län" }).waitFor();
  await page.locator('[data-facility="centralbadet-stockholm"]').waitFor();
  assert.equal(await page.locator('[data-facility="arken-art-garden-spa"]').count(), 0);
  assert.equal(await page.locator(`[data-facility="${poolId}"]`).count(), 0);
  await page.locator('footer a[hreflang="en"]').click();
  await page.getByRole("heading", { name: "Day spas in Stockholm County" }).waitFor();
  assert.equal(new URL(page.url()).pathname, "/spas/01/");
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://swim.voltura.se/spas/01/");
  await page.locator('[data-facility="centralbadet-stockholm"]').waitFor();
});

test("the day spas by county page uses the county rows, sorting and map", async t => {
  const data = JSON.parse(await readFile(catalogueFile, "utf8"));
  // A deliberately empty county keeps the listed-only controls testable even after every county gets a spa.
  const facilities = data.facilities.filter(facility => !facility.municipalityCode?.startsWith("09"));
  const stockholmSpaCount = facilities.filter(facility => facility.municipalityCode?.startsWith("01") &&
    facility.sections.some(section => section.spaSource)).length;
  const page = await openPage(t, { locale: "sv-SE", viewport: { width: 390, height: 844 } });
  await page.route(`${dataHost}data/releases/${catalogue.release}/catalog.v1.json`,
    route => reply(route, { ...data, facilities }));
  await page.goto(origin + "/sv/spas/");
  await page.getByRole("link", { name: "Dagspa per län", exact: true }).click();
  await page.getByRole("heading", { name: "Dagspa per län", exact: true }).waitFor();
  assert.equal(new URL(page.url()).pathname, "/sv/spas/counties/");
  const rows = page.locator(".coverage-list a");
  await rows.first().waitFor();
  assert.match(await rows.first().innerText(), /Blekinge län/u);
  const sort = page.locator('select[name="coverage-sort"]');
  await sort.selectOption("count");
  assert.match(await rows.first().innerText(), new RegExp(`Stockholms län\\s+${stockholmSpaCount} span`, "u"));
  assert.equal(await rows.first().locator("img").getAttribute("src"), "/arms/01.png");
  await page.getByRole("link", { name: "Karta", exact: true }).click();
  const map = page.locator(".county-map");
  const stockholm = map.getByRole("link", { name: "Stockholms län", exact: true });
  await stockholm.waitFor({ state: "attached" });
  assert.equal(await stockholm.getAttribute("href"), "/sv/spas/01/?view=map");
  assert.match(await stockholm.getAttribute("data-tooltip"), new RegExp(`\\b${stockholmSpaCount} span`, "u"));
  const gotland = map.getByRole("link", { name: "Gotlands län", exact: true });
  assert.match(await gotland.getAttribute("data-tooltip"), /0 span/u);
  const listed = page.getByRole("button", { name: "Visa bara områden med listade bad" });
  await listed.click();
  assert.equal(await gotland.count(), 0);
  assert.equal(await listed.getAttribute("aria-pressed"), "true");
  assert.equal(await listed.evaluate(button => button === document.activeElement), true);
  await stockholm.locator("text").click();
  await page.getByRole("heading", { name: "Spa och dagspa i Stockholms län" }).waitFor();
  await page.locator(".leaflet-container").waitFor();
  await page.getByRole("link", { name: "Dagspa per län", exact: true }).click();
  await map.waitFor();
  await page.getByRole("link", { name: "Lista", exact: true }).click();
  assert.equal(await listed.getAttribute("aria-pressed"), "true");
  assert.equal(await rows.filter({ hasText: "Gotlands län" }).count(), 0);
  await listed.click();
  assert.match(await rows.filter({ hasText: "Gotlands län" }).innerText(), /0 span/u);
  assert.equal(await sort.inputValue(), "count");
  await rows.first().click();
  await page.getByRole("heading", { name: "Spa och dagspa i Stockholms län" }).waitFor();
  assert.equal(new URL(page.url()).searchParams.has("view"), false);
});

test("zero-listing Swedish municipalities can be shown, hidden and selected in reports", async t => {
  const page = await openPage(t, { locale: "en-US" });
  await page.goto(origin + "/counties/01/?sort=count");
  const vaxholm = page.locator('.coverage-list a[href$="/municipalities/0187/"]');
  await vaxholm.waitFor();
  assert.match(await vaxholm.innerText(), /0 (?:listed )?pools/u);
  const listed = page.getByRole("button", { name: "Show only areas with listings" });
  await listed.click();
  assert.equal(await vaxholm.count(), 0);
  assert.equal(new URL(page.url()).searchParams.get("sort"), "count");
  await page.reload();
  assert.equal(await listed.getAttribute("aria-pressed"), "true");
  await listed.click();
  await vaxholm.click();
  await page.locator("footer").getByRole("button", { name: "Report a missing pool" }).click();
  assert.equal(await page.locator('#pool-report select[name="municipality"]').inputValue(), "Vaxholm");
});

test("the national spa guide carries its active view into the county directory", async t => {
  const page = await openPage(t, { locale: "sv-SE" });
  await page.goto(origin + "/sv/spas/");
  await page.locator('[data-view="map"]').click();
  await page.getByRole("link", { name: "Dagspa per län", exact: true }).click();
  await page.locator(".county-map").waitFor();
  assert.equal(new URL(page.url()).searchParams.get("view"), "map");
  await page.getByRole("link", { name: "Spa och dagspa i Sverige", exact: true }).click();
  await page.locator(".leaflet-container").waitFor();
  await page.locator('[data-view="list"]').click();
  await page.getByRole("link", { name: "Dagspa per län", exact: true }).click();
  await page.locator(".coverage-list a").first().waitFor();
  assert.equal(new URL(page.url()).searchParams.has("view"), false);
});

test("the pool directory defaults to Nearest with granted location and keeps explicit sorts", async t => {
  const { facilities } = JSON.parse(await readFile(catalogueFile, "utf8"));
  const [latitude, longitude] = facilities.find(facility => facility.id === poolId).sections[0].location;
  const page = await openPage(t, { permissions: ["geolocation"], geolocation: { latitude, longitude } });
  const sort = page.locator("#sort");
  const closest = page.locator("#filtered-cards .card").first().and(page.locator(`[data-facility="${poolId}"]`));
  await openDirectory(page);
  await closest.waitFor();
  assert.equal(await sort.inputValue(), "nearest");
  await sort.selectOption("availability");
  await page.reload();
  await page.locator("#filtered-cards .card").first().waitFor();
  assert.equal(await sort.inputValue(), "availability");
});

test("reopening the pool directory restores Nearest when iOS still reports prompt", async t => {
  const { facilities } = JSON.parse(await readFile(catalogueFile, "utf8"));
  const point = facilities.find(facility => facility.id === poolId).sections[0].location;
  const page = await openPage(t, { ...devices["iPhone 13"] });
  const context = page.context();
  await context.addInitScript(([latitude, longitude]) => {
    Geolocation.prototype.getCurrentPosition = success => {
      queueMicrotask(() => success({ coords: { latitude, longitude, accuracy: 5 }, timestamp: Date.now() }));
    };
  }, point);
  await openDirectory(page);
  assert.equal(await page.evaluate(async () => (await navigator.permissions.query({ name: "geolocation" })).state), "prompt");
  assert.equal(await page.locator("#sort").inputValue(), "availability");
  assert.equal(await page.evaluate(() => localStorage.getItem("voltura-swim-location-use")), null);
  await page.getByRole("button", { name: "Nearest", exact: true }).click();
  await page.locator("#filtered-cards .card").first().and(page.locator(`[data-facility="${poolId}"]`)).waitFor();
  await page.close();

  const reopened = await context.newPage();
  await openDirectory(reopened);
  await reopened.locator("#filtered-cards .card").first().and(reopened.locator(`[data-facility="${poolId}"]`)).waitFor({ timeout: 5000 });
  assert.equal(await reopened.locator("#sort").inputValue(), "nearest");
});

test("the national spa guide uses granted location by default and respects an explicit sort", async t => {
  const { facilities } = JSON.parse(await readFile(catalogueFile, "utf8"));
  const [latitude, longitude] = facilities.find(facility => facility.id === "arken-art-garden-spa").sections[0].location;
  const page = await openPage(t, { permissions: ["geolocation"], geolocation: { latitude, longitude }, locale: "sv-SE" });
  await page.route(ratingsUrl, route => reply(route, { ratings: { "centralbadet-stockholm": { count: 3, average: 5 } } }));
  await page.goto(origin + "/sv/spas/");
  const sort = page.locator('select[name="guide-sort"]');
  const first = page.locator("#filtered-cards .card").first();
  await first.and(page.locator('[data-facility="arken-art-garden-spa"]')).waitFor();
  assert.equal(await sort.inputValue(), "nearest");
  assert.equal(await page.locator('[data-action="coverage-location"]').isVisible(), false);
  assert.deepEqual(await sort.locator("option").evaluateAll(options => options.map(option => option.value)),
    ["name", "count", "popular", "nearest"]);
  await sort.selectOption("name");
  await page.reload();
  await first.and(page.locator('[data-facility="villa-foresta-acqua-di-foresta"]')).waitFor();
  assert.equal(await sort.inputValue(), "name");
  assert.equal(new URL(page.url()).searchParams.get("sort"), "name");
  await sort.selectOption("count");
  const listed = await page.locator("#filtered-cards .card").evaluateAll(cards => cards.map(card => card.dataset.facility));
  const stockholmSpas = new Set(facilities.filter(facility => facility.municipalityCode.startsWith("01") &&
    facility.sections.some(section => section.spaSource)).map(facility => facility.id));
  assert(stockholmSpas.size > 1);
  assert.deepEqual(new Set(listed.slice(0, stockholmSpas.size)), stockholmSpas);
  assert.equal(stockholmSpas.has(listed[stockholmSpas.size]), false);
  await sort.selectOption("popular");
  await first.and(page.locator('[data-facility="centralbadet-stockholm"]')).waitFor();
  assert.equal(await sort.inputValue(), "popular");
});

test("the spa location button and Nearest option share the same location flow", async t => {
  const { facilities } = JSON.parse(await readFile(catalogueFile, "utf8"));
  const point = facilities.find(facility => facility.id === "arken-art-garden-spa").sections[0].location;
  for (const control of ["button", "dropdown"]) await t.test(control, async actionTest => {
    const page = await openPage(actionTest);
    await page.addInitScript(([latitude, longitude]) => {
      let locationRequests = 0;
      Geolocation.prototype.getCurrentPosition = success => {
        locationRequests++;
        queueMicrotask(() => success({ coords: { latitude, longitude, accuracy: 5 }, timestamp: Date.now() }));
      };
      Object.defineProperty(window, "locationRequests", { get: () => locationRequests });
    }, point);
    await page.goto(origin + "/spas/");
    const button = page.locator('[data-action="coverage-location"]');
    const sort = page.locator('select[name="guide-sort"]');
    const first = page.locator("#filtered-cards .card").first();
    await button.waitFor();
    await first.waitFor();
    assert.equal(await sort.inputValue(), "name");
    assert.equal(await page.evaluate(() => window.locationRequests), 0);
    await sort.selectOption("count");
    if (control === "button") await button.click();
    else await sort.selectOption("nearest");
    await first.and(page.locator('[data-facility="arken-art-garden-spa"]')).waitFor();
    assert.equal(await sort.inputValue(), "nearest");
    assert.equal(new URL(page.url()).searchParams.get("sort"), "nearest");
    assert.equal(await page.evaluate(() => window.locationRequests), 1);
    assert.equal(await button.isVisible(), false);
  });
});

test("spa guides restore location when iOS still reports prompt", async t => {
  const { facilities } = JSON.parse(await readFile(catalogueFile, "utf8"));
  const id = "hagabadet-drottningtorget";
  const point = facilities.find(facility => facility.id === id).sections[0].location;
  for (const mode of ["installed", "previously used", "declined"]) await t.test(mode, async locationTest => {
    const page = await openPage(locationTest, { ...devices["iPhone 13"], locale: "sv-SE" });
    await page.addInitScript(({ mode, point: [latitude, longitude] }) => {
      if (mode !== "previously used") Object.defineProperty(navigator, "standalone", { value: true });
      if (mode === "previously used") localStorage.setItem("voltura-swim-location-use", "used");
      const readsKey = "test-location-reads";
      Geolocation.prototype.getCurrentPosition = (success, failure) => {
        sessionStorage.setItem(readsKey, String(Number(sessionStorage.getItem(readsKey)) + 1));
        queueMicrotask(() => {
          if (mode === "declined") failure({ code: 1 });
          else success({ coords: { latitude, longitude, accuracy: 5 }, timestamp: Date.now() });
        });
      };
    }, { mode, point });
    await page.goto(origin + "/sv/spas/14/");
    assert.equal(await page.evaluate(async () => (await navigator.permissions.query({ name: "geolocation" })).state), "prompt");
    const sort = page.locator('select[name="guide-sort"]');
    const button = page.locator('[data-action="coverage-location"]');
    const first = page.locator("#filtered-cards .card").first();
    const reads = () => page.evaluate(() => Number(sessionStorage.getItem("test-location-reads")));
    if (mode === "declined") {
      await button.waitFor();
      assert.equal(await sort.inputValue(), "name");
      assert.equal(await reads(), 1);
      await page.reload();
      await button.waitFor();
      assert.equal(await reads(), 1);
      return;
    }
    await first.and(page.locator(`[data-facility="${id}"]`)).waitFor();
    assert.equal(await sort.inputValue(), "nearest");
    assert.equal(await button.isVisible(), false);
    assert.equal(await reads(), 1);
    assert.equal(await page.evaluate(() => localStorage.getItem("voltura-swim-location-use")), "used");
    await page.goto(origin + "/sv/spas/");
    await first.and(page.locator(`[data-facility="${id}"]`)).waitFor();
    assert.equal(await sort.inputValue(), "nearest");
    assert.equal(await button.isVisible(), false);
    assert.equal(await reads(), 2);
  });
});

test("the selected app language persists across spa and municipality guides", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/sv/spas/");
  await page.locator('button[data-action="language"]').click();
  await page.getByRole("button", { name: "Suomi", exact: true }).click();
  await page.getByRole("heading", { name: "Päiväkylpylät Ruotsissa" }).waitFor();
  await page.getByRole("link", { name: "Päiväkylpylät lääneittäin", exact: true }).click();
  await page.getByRole("heading", { name: "Päiväkylpylät lääneittäin", exact: true }).waitFor();
  await page.getByRole("link", { name: /^Stockholms län/u }).click();
  await page.getByRole("heading", { name: "Päiväkylpylät – Stockholms län" }).waitFor();
  await page.reload();
  await page.getByText("Näihin kylpylöihin voi tulla päiväkäynnille.", { exact: false }).waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "fi");
  assert.equal(await page.title(), "Päiväkylpylät – Stockholms län · Voltura Swim");

  const venue = page.locator('[data-facility="centralbadet-stockholm"]');
  await venue.waitFor();
  const density = page.locator('[data-action="density"]');
  await density.click();
  await venue.and(page.locator(".compact-card")).waitFor();
  await density.click();
  await venue.and(page.locator(".card:not(.compact-card)")).waitFor();
  await page.locator('[data-view="map"]').click();
  await page.locator(".leaflet-container").waitFor();
  assert.equal(new URL(page.url()).search, "?view=map");

  await page.goto(origin + "/municipalities/0182/");
  await page.getByRole("heading", { name: "Uimapaikat – Nacka" }).waitFor();
  await page.locator('[data-facility="medley-nacka-simhall"]').waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "fi");
});

test("county navigation opens a dedicated municipality guide with a scoped map", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/counties/01/");
  await page.locator('.coverage-list a[href="/municipalities/0182/"]').click();
  await page.getByRole("heading", { name: "Swimming pools in Nacka" }).waitFor();
  await page.locator('[data-facility="medley-nacka-simhall"]').waitFor();
  assert.equal(await page.locator(`[data-facility="${poolId}"]`).count(), 0);
  await page.getByRole("button", { name: "Map", exact: true }).click();
  await page.getByRole("button", { name: "Open fullscreen map" }).waitFor();
  assert.equal(new URL(page.url()).search, "?view=map");
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://swim.voltura.se/municipalities/0182/");
  await page.goto(origin + "/cities/stockholm/");
  await page.getByRole("heading", { name: "Swimming pools in Stockholm" }).waitFor();
  await page.locator(`[data-facility="${poolId}"]`).waitFor();
});

test("facility photos expand, support touch swipes, and restore the current photo", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], locale: "sv-SE" });
  const pixel = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
  await page.route("https://cdn.medley.se/**", route => route.fulfill({ contentType: "image/gif", body: pixel }));
  await page.goto(origin + "/sv/bad/medley-nackenbadet/");
  await page.locator('[data-tab="photos"]').tap();
  await page.locator('[data-photo="2"]').tap();
  const viewer = page.getByRole("dialog", { name: "Bilder" });
  const image = viewer.locator(".photo-stage img");
  const count = viewer.locator(".photo-nav [role=status]");
  const original = await image.getAttribute("src");
  assert.equal(await count.textContent(), "3 / 4");
  await viewer.getByRole("button", { name: "Visa bilden i helskärm" }).tap();
  const collapse = viewer.getByRole("button", { name: "Avsluta helskärmsvisning" });
  assert.equal(await collapse.getAttribute("aria-expanded"), "true");
  assert.deepEqual(await viewer.boundingBox(), { x: 0, y: 0, ...page.viewportSize() });

  const session = await page.context().newCDPSession(page);
  async function swipe(from, to) {
    await session.send("Input.synthesizeScrollGesture", {
      ...from, xDistance: to.x - from.x, yDistance: to.y - from.y, gestureSourceType: "touch", preventFling: true,
    });
  }
  await swipe({ x: 200, y: 320 }, { x: 195, y: 450 });
  assert.equal(await count.textContent(), "3 / 4");
  await swipe({ x: 300, y: 350 }, { x: 90, y: 350 });
  assert.equal(await count.textContent(), "4 / 4");
  assert.notEqual(await image.getAttribute("src"), original);
  await swipe({ x: 300, y: 350 }, { x: 90, y: 350 });
  assert.equal(await count.textContent(), "1 / 4");
  await swipe({ x: 90, y: 350 }, { x: 300, y: 350 });
  assert.equal(await count.textContent(), "4 / 4");
  const restoredPhoto = await image.getAttribute("src");
  await collapse.tap();
  assert.equal(await viewer.getByRole("button", { name: "Visa bilden i helskärm" }).getAttribute("aria-expanded"), "false");
  assert.equal(await image.getAttribute("src"), restoredPhoto);
  assert.equal(await count.textContent(), "4 / 4");
  await viewer.getByRole("link", { name: "Öppna original" }).waitFor();
});


test("venue tabs warm after paint on mobile and the on-demand setting survives reload", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  await page.addInitScript(() => {
    // Let the test open the idle gate separately from the normal page lifecycle.
    const queued = new Map();
    let next = 0, released = false;
    window.requestIdleCallback = run => {
      if (released) return window.setTimeout(run, 0);
      queued.set(++next, run);
      return next;
    };
    window.cancelIdleCallback = id => { queued.delete(id); if (released) window.clearTimeout(id); };
    window.releaseIdle = () => {
      released = true;
      for (const run of queued.values()) window.setTimeout(run, 0);
      queued.clear();
    };
  });
  const imageUrls = ["https://example.com/swim-tab-1.png", "https://example.com/swim-tab-2.png"];
  await serveSearchFixture(page, section => {
    section.photos = imageUrls.map(url => ({ url, caption: "Exact venue", source: "https://example.com/gallery" }));
  });
  const requested = [];
  const mapChunk = /\/assets\/map-[^/]+\.js$/u;
  let firstMapRequest = true;
  await page.route(mapChunk, route => {
    if (!firstMapRequest) return route.continue();
    firstMapRequest = false;
    return route.abort("connectionreset");
  });
  page.on("request", request => {
    const url = request.url();
    if (imageUrls.includes(url) || /\/assets\/map-[^/]+\.(?:js|css)$|https:\/\/tile\.openstreetmap\.org\//u.test(url)) requested.push(url);
  });
  await page.route(/https:\/\/example\.com\/swim-tab-[12]\.png$/u, route => route.fulfill({
    contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR42mNgAAAAAgAB4iG8MwAAAABJRU5ErkJggg==", "base64"),
  }));
  const detail = origin + "/bad/" + poolId + "/";
  await page.goto(detail);
  await page.locator('[data-tab="hours"][aria-pressed="true"]').waitFor();
  assert.deepEqual(requested, []);
  const prefetched = page.waitForEvent("requestfailed", { predicate: request => mapChunk.test(request.url()) });
  const warmed = Promise.all(imageUrls.map(url => page.waitForRequest(url)));
  await page.evaluate(() => window.releaseIdle());
  const photos = await warmed;
  await prefetched;
  assert.ok(photos.every(request => !request.headers().referer));
  assert.equal(requested.filter(url => /\/assets\/map-[^/]+\.js$/u.test(url)).length, 1);
  assert.equal(requested.some(url => url.includes("tile.openstreetmap.org")), false);
  assert.equal(await page.locator(".leaflet-container,.photo-grid").count(), 0);
  await page.locator('[data-tab="map"]').tap();
  await page.locator(".leaflet-container").waitFor();
  assert.equal(requested.filter(url => mapChunk.test(url)).length, 2, "foreground map loads even after a failed hint");
  await page.locator('[data-tab="hours"]').tap();

  await page.locator('[data-action="settings"]').tap();
  const optOut = page.getByLabel("Load tabs on demand");
  await optOut.check();
  assert.equal(await optOut.isChecked(), true);
  requested.length = 0;
  await page.reload();
  await page.locator('[data-tab="hours"][aria-pressed="true"]').waitFor();
  await page.evaluate(() => window.releaseIdle());
  await page.locator('[data-action="settings"]').tap();
  assert.equal(await optOut.isChecked(), true);
  await page.locator('#dialog [data-action="close"]').tap();
  assert.deepEqual(requested, []);
  const mapLoaded = page.waitForRequest(url => /\/assets\/map-[^/]+\.js$/u.test(url.url()));
  await page.locator('[data-tab="map"]').tap();
  await mapLoaded;
  await page.locator(".leaflet-container").waitFor();
  assert.equal(requested.some(url => imageUrls.includes(url)), false);
  const photoLoaded = page.waitForRequest(request => imageUrls.includes(request.url()));
  await page.locator('[data-tab="photos"]').tap();
  await photoLoaded;
  assert.equal(await page.locator(".photo-grid img").count(), 2);
});


test("venue warmup resumes after a restored page but stops the gallery queue on navigation", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  await page.addInitScript(() => {
    window.venueIdle = new Map();
    let next = 0;
    window.requestIdleCallback = run => { window.venueIdle.set(++next, run); return next; };
    window.cancelIdleCallback = id => window.venueIdle.delete(id);
  });
  const firstUrl = "https://example.com/swim-held-1.gif";
  const secondUrl = "https://example.com/swim-held-2.gif";
  await serveSearchFixture(page, section => {
    // No map task so the first work after restoring the page is observable directly.
    delete section.location;
    section.photos = [firstUrl, secondUrl].map(url => ({
      url, caption: "Exact venue", source: "https://example.com/gallery", cover: false,
    }));
  });
  const pending = Promise.withResolvers();
  let secondRequests = 0;
  page.on("request", request => { if (request.url() === secondUrl) secondRequests++; });
  await page.route(firstUrl, async route => {
    await pending.promise;
    await route.abort().catch(() => undefined);
  });

  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-tab="hours"]').waitFor();
  await page.waitForFunction(() => window.venueIdle.size > 0);
  assert.equal(await page.evaluate(() => {
    dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    return window.venueIdle.size;
  }), 0);
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await page.waitForFunction(() => window.venueIdle.size > 0);
  const started = page.waitForRequest(firstUrl);
  await page.evaluate(() => {
    const [id, run] = window.venueIdle.entries().next().value;
    window.venueIdle.delete(id);
    run();
  });
  await started;
  try {
    await page.locator('a.back[data-nav="home"]').tap();
    await page.locator('#filtered-cards').waitFor();
    assert.equal(await page.evaluate(() => window.venueIdle.size), 0);
  } finally { pending.resolve(); }
  assert.equal(secondRequests, 0);
});


test("a live catalogue update replaces queued photos for the current venue", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  const heldUrl = "https://example.com/swim-live-held.gif";
  const removedUrl = "https://example.com/swim-live-removed.gif";
  const replacementUrl = "https://example.com/swim-live-replacement.gif";
  const photos = urls => urls.map(url => ({ url, caption: "Exact venue", source: "https://example.com/gallery", cover: false }));
  const oldSection = await serveSearchFixture(page, section => {
    delete section.location;
    section.photos = photos([heldUrl, removedUrl]);
  });
  const fresh = JSON.parse(await readFile(catalogueFile, "utf8"));
  const venue = fresh.facilities.find(facility => facility.id === poolId);
  fresh.facilities = [{ ...venue, sections: [{ ...oldSection, photos: photos([replacementUrl]) }] }];
  fresh.generatedAt = new Date(Date.parse(catalogue.generatedAt) + 60_000).toISOString();
  const next = { ...catalogue, release: fresh.generatedAt.replace(/[-:.]/gu, ""), generatedAt: fresh.generatedAt, publishedAt: fresh.generatedAt };
  let refresh = false;
  await page.route(dataHost + "data/current.v1.json", route => reply(route, refresh ? next : catalogue));
  await page.route(dataHost + "data/releases/" + next.release + "/catalog.v1.json", route => reply(route, fresh));
  const pending = Promise.withResolvers();
  await page.route(heldUrl, async route => {
    await pending.promise;
    await route.abort().catch(() => undefined);
  });
  let removed = 0;
  page.on("request", request => { if (request.url() === removedUrl) removed++; });
  const started = page.waitForRequest(heldUrl);
  await page.goto(origin + "/bad/" + poolId + "/");
  await started;
  try {
    refresh = true;
    const updated = page.waitForRequest(replacementUrl);
    await page.evaluate(() => dispatchEvent(new Event("online")));
    await updated;
    assert.equal(removed, 0);
  } finally { pending.resolve(); }
});


test("slow map hints stop when leaving, hiding, opting out or opening Map", async t => {
  const hints = 'link[rel="prefetch"][href*="/assets/map-"]';
  const mapChunk = /\/assets\/map-[^/]+\.(?:js|css)$/u;
  const mapScript = /\/assets\/map-[^/]+\.js$/u;
  for (const action of ["opt-out", "navigate", "pagehide", "open-map"]) await t.test(action, async t => {
    const page = await openPage(t, { ...devices["iPhone 13"] });
    await serveSearchFixture(page);
    const held = Promise.withResolvers();
    let foreground = false;
    await page.route(mapChunk, async route => {
      if (foreground) return route.continue();
      await held.promise;
      await route.abort().catch(() => undefined);
    });
    try {
      await page.goto(origin + "/bad/" + poolId + "/");
      await page.locator(hints + '[href$=".js"]').waitFor({ state: "attached" });
      await page.locator(hints + '[href$=".css"]').waitFor({ state: "attached" });
      if (action === "opt-out") {
        await page.locator('[data-action="settings"]').tap();
        const optOut = page.getByLabel("Load tabs on demand");
        await optOut.check();
        assert.equal(await page.locator(hints).count(), 0);
        await optOut.uncheck();
        await page.locator(hints + '[href$=".js"]').waitFor({ state: "attached" });
      } else if (action === "navigate") {
        await page.locator('a.back[data-nav="home"]').tap();
        await page.locator("#filtered-cards").waitFor();
        assert.equal(await page.locator(hints).count(), 0);
      } else if (action === "pagehide") {
        await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));
        assert.equal(await page.locator(hints).count(), 0);
        await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
        await page.locator(hints + '[href$=".js"]').waitFor({ state: "attached" });
      } else {
        foreground = true;
        const script = page.waitForRequest(request => mapScript.test(request.url()));
        await page.locator('[data-tab="map"]').tap();
        await script;
        assert.equal(await page.locator(hints).count(), 0);
        await page.locator(".leaflet-container").waitFor();
      }
    } finally { held.resolve(); }
  });
});

test("licensed archive photo keeps credits visible in fullscreen without changing an ordinary photo", async t => {
  const page = await openPage(t, { locale: "en-US", viewport: { width: 390, height: 620 } });
  const license = "https://creativecommons.org/licenses/by-sa/3.0/";
  await serveSearchFixture(page, section => {
    section.photos = [
      { url: "https://example.com/archive.jpg", source: "https://example.com/archive-record", caption: "Historic pool view (2006)",
        publisher: "Archive Photographer", license: { name: "CC BY-SA 3.0", url: license }, cover: false },
      { url: "https://example.com/current.jpg", source: "https://example.com/current", caption: "Current pool view", cover: true },
    ];
  });
  await openDirectory(page);
  await page.locator(`[data-facility="${poolId}"] a[data-nav="detail"]`).first().click();
  await page.locator('[data-tab="photos"]').click();
  await page.locator('.photo-grid a[rel~="license"]').waitFor();
  await page.locator('[data-photo="0"]').click();
  const viewer = page.locator("#dialog");
  await viewer.locator('[data-action="photo-fullscreen"]').click();
  assert.ok(await viewer.getByText("Historic pool view (2006)").isVisible());
  assert.equal(await viewer.getByRole("link", { name: /Archive Photographer/u }).getAttribute("href"), "https://example.com/archive-record");
  assert.equal(await viewer.getByRole("link", { name: "CC BY-SA 3.0" }).getAttribute("href"), license);
  await viewer.locator('[data-action="photo-next"]').click();
  assert.equal(await viewer.locator(".photo-links").isVisible(), false);
  await viewer.locator('[data-action="photo-prev"]').click();
  assert.ok(await viewer.getByRole("link", { name: "CC BY-SA 3.0" }).isVisible());
});

test("mobile venue tabs stay visible and tapping them reveals the selected content", async t => {
  for (const [language, width] of [["sv", 390], ["de", 320]]) await t.test(language, async t => {
    const page = await openPage(t, { ...devices["iPhone 13"], viewport: { width, height: 620 } });
    await page.addInitScript(locale => {
      localStorage.setItem("voltura-swim-settings", JSON.stringify({ language: locale, tabsOnDemand: true }));
      const original = Element.prototype.scrollIntoView;
      window.detailTabReveals = 0;
      Element.prototype.scrollIntoView = function (...options) {
        if (this.matches(".detail-tabs")) window.detailTabReveals++;
        return original.apply(this, options);
      };
    }, language);
    await serveSearchFixture(page, section => {
      section.booking = [{ title: "Classes", url: "https://example.com/simskola/example" }];
      section.photos = [{ url: "https://example.com/current.jpg", source: "https://example.com/current",
        caption: "Current pool view", cover: true }];
    });
    const path = `/bad/${poolId}/`;
    await page.goto(origin + path);
    const tabs = page.locator(".detail-tabs");
    const photos = tabs.locator('[data-tab="photos"]');
    await photos.waitFor();
    assert.equal(await tabs.locator("button").count(), 5);
    assert.deepEqual(await tabs.evaluate(nav => {
      const area = nav.getBoundingClientRect();
      const buttons = [...nav.querySelectorAll("button")];
      return {
        allFit: buttons.every(button => {
          const box = button.getBoundingClientRect();
          return box.height >= 44 && box.width >= 44 && box.left >= area.left - 1 && box.right <= area.right + 1
            && getComputedStyle(button.querySelector("span")).display !== "none";
        }),
        horizontalOverflow: nav.scrollWidth > nav.clientWidth,
        rows: new Set(buttons.map(button => button.getBoundingClientRect().top)).size,
      };
    }), { allFit: true, horizontalOverflow: false, rows: 2 });
    assert.equal(await page.evaluate(() => window.detailTabReveals), 0);
    for (const [tab, content] of [["photos", ".photo-grid"], ["pools", ".pool-list"], ["classes", ".classes-panel"], ["hours", ".detail-tabs + .panel"]]) {
      const button = tabs.locator(`[data-tab="${tab}"]`);
      await button.tap();
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      assert.ok(await button.evaluate(element => element === document.activeElement));
      const firstContent = page.locator(content).first();
      await firstContent.waitFor();
      await page.waitForFunction(selector => {
        const nav = document.querySelector(".detail-tabs").getBoundingClientRect();
        const content = document.querySelector(selector).getBoundingClientRect();
        const stickyTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        return nav.top >= stickyTop - 1 && content.top < innerHeight;
      }, content);
    }
    assert.equal(await page.evaluate(() => window.detailTabReveals), 4);
    await photos.tap();
    await page.reload();
    await page.locator(".photo-grid").waitFor();
    assert.equal(await photos.getAttribute("aria-pressed"), "true");
    assert.equal(await page.evaluate(() => window.detailTabReveals), 0);
  });
});

test("switching to Map reveals the whole map across the app", async t => {
  const page = await openPage(t, { locale: "sv-SE", viewport: { width: 390, height: 620 }, reducedMotion: "reduce" });
  const directoryToggle = 'button[data-view="map"]';
  const countyToggle = ".county-switch a:last-child";
  for (const [path, control, surface] of [
    ["/sv/", directoryToggle, ".map-surface"],
    ["/sv/spas/", directoryToggle, ".map-surface"],
    ["/sv/spas/14/", directoryToggle, ".map-surface"],
    ["/sv/municipalities/0182/", directoryToggle, ".map-surface"],
    ["/sv/counties/01/50m/", directoryToggle, ".map-surface"],
    ["/sv/counties/", countyToggle, ".county-map"],
    ["/sv/counties/01/", countyToggle, ".municipality-map"],
    ["/sv/spas/counties/", countyToggle, ".county-map"],
    [`/sv/bad/${poolId}/`, 'button[data-tab="map"]', ".map-surface"],
  ]) {
    await page.goto(origin + path);
    await page.locator(control).click();
    if (surface === ".map-surface") await page.locator(".leaflet-container").waitFor();
    await page.waitForFunction(selector => {
      const map = document.querySelector(selector);
      if (!map) return false;
      const bounds = map.getBoundingClientRect();
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? innerHeight);
      return bounds.height > 0 && bounds.top >= top - 1 && bounds.bottom <= bottom + 1;
    }, surface, { timeout: 5000 }).catch(error => { throw new Error(`Map was clipped on ${path}`, { cause: error }); });
  }
});

test("county maps fit below the sticky header and restore scroll on reload", async t => {
  const page = await openPage(t, { viewport: { width: 1100, height: 400 } });
  await page.goto(origin + "/counties/");
  await page.locator(".county-switch a:last-child").click();
  await page.waitForFunction(() => {
    const map = document.querySelector(".county-map")?.getBoundingClientRect();
    const header = document.querySelector(".topbar")?.getBoundingClientRect();
    return map && header && map.top >= header.bottom - 1 && map.bottom <= innerHeight + 1;
  }, null, { timeout: 5000 });
  assert(await page.evaluate(() => scrollY > 0));
  await page.evaluate(() => scrollTo(0, 0));
  await page.reload();
  await page.locator(".county-map").waitFor();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await page.evaluate(() => scrollY), 0);

  await page.setViewportSize({ width: 1100, height: 1400 });
  await page.goto(origin + "/spas/");
  await page.locator('button[data-view="map"]').click();
  await page.locator(".leaflet-container").waitFor();
  assert.equal(await page.evaluate(() => scrollY), 0);
});

test("Back to pools opens the Swedish catalogue in the Nordic build", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  for (const path of [`/bad/${poolId}/`, "/spas/", "/counties/"]) {
    await page.goto(origin + path);
    const back = page.getByRole("link", { name: "Back to pools", exact: true });
    await page.locator("header.topbar").waitFor();
    assert.equal(await back.getAttribute("href"), "/se/", path);
    await back.click();
    await page.waitForURL(origin + "/se/");
    await page.getByRole("searchbox", { name: "Search by name, address or district" }).waitFor();
  }
});

test("the directory keeps a search through pool and fullscreen map navigation", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const search = page.getByRole("searchbox", { name: "Search by name, address or district" });
  await search.fill(poolName);
  const result = page.locator("#filtered-cards").getByRole("link", { name: poolName, exact: true });
  await result.click();
  await page.waitForURL(`${origin}/bad/${poolId}/`);
  await page.getByRole("heading", { name: poolName, exact: true }).waitFor();
  await page.getByRole("link", { name: "Back to pools" }).click();
  await result.waitFor();
  assert.equal(await search.inputValue(), poolName);

  await page.getByRole("button", { name: "Map", exact: true }).click();
  await page.getByRole("button", { name: "Open fullscreen map" }).click();
  assert.equal(await page.locator(".map-surface").evaluate(dialog => dialog.matches(":modal")), true);
  assert.equal(await page.evaluate(() => !!document.elementFromPoint(30, 30)?.closest(".map-surface")), true);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await result.waitFor();
  assert.equal(await search.inputValue(), poolName);
});

test("the travel-mode setting controls each Directions dialog and its provider links", async t => {
  const page = await openPage(t, { locale: "sv-SE", viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => {
    if (!localStorage.getItem("voltura-swim-settings")) {
      localStorage.setItem("voltura-swim-settings", JSON.stringify({ language: "sv", units: "metric" }));
    }
  });
  await page.goto(origin + "/sv/");
  const dialog = page.locator("#dialog");
  const directions = page.locator("#filtered-cards button[data-directions]").first();
  const settings = page.locator('button[data-action="settings"]');
  const preference = dialog.locator('select[name="preference-travel-mode"]');
  const preferenceIcon = preference.locator("selectedcontent svg");
  const mode = dialog.locator('select[name="travel-mode"]');
  const selectedModeIcon = mode.locator("selectedcontent svg");
  const close = dialog.locator('button[data-action="close"]');
  const providerMode = async (provider, key) =>
    new URL(await dialog.locator(`[data-provider="${provider}"]`).first().getAttribute("href")).searchParams.get(key);

  await directions.click();
  assert.equal(await mode.inputValue(), "");
  const providerIcons = await Promise.all(["apple", "google"].map(async provider => {
    const image = dialog.locator(`[data-provider="${provider}"] img`).first();
    return image.evaluate(async icon => {
      await icon.decode();
      return { src: icon.src, rendered: icon.clientWidth > 0 && icon.naturalWidth > 0, alt: icon.alt };
    });
  }));
  assert.ok(providerIcons.every(icon => icon.rendered && icon.alt === ""));
  assert.notEqual(providerIcons[0].src, providerIcons[1].src);
  assert.equal(await providerMode("apple", "mode"), null);
  assert.equal(await providerMode("google", "travelmode"), null);
  await close.click();

  await settings.click();
  for (const value of ["", "driving", "transit", "walking", "cycling"]) {
    if (value) await preference.selectOption(value);
    assert.equal(await preference.inputValue(), value);
    const optionIcon = preference.locator(`option[value="${value}"] svg`);
    assert.equal(await preferenceIcon.innerHTML(), await optionIcon.innerHTML());
    const { x, width } = await preferenceIcon.boundingBox();
    const label = await preference.locator("selectedcontent span").boundingBox();
    assert.ok(width > 0 && x + width < label.x);
  }
  await page.reload();
  await directions.click();
  assert.equal(await mode.inputValue(), "cycling");
  assert.ok(await selectedModeIcon.isVisible());
  assert.equal(await selectedModeIcon.innerHTML(), await mode.locator('option[value="cycling"] svg').innerHTML());
  assert.equal(await providerMode("apple", "mode"), "cycling");
  assert.equal(await providerMode("google", "travelmode"), "bicycling");
  await mode.selectOption("walking");
  assert.equal(await selectedModeIcon.innerHTML(), await mode.locator('option[value="walking"] svg').innerHTML());
  assert.equal(await providerMode("apple", "mode"), "walking");
  assert.equal(await providerMode("google", "travelmode"), "walking");
  await close.click();
  await directions.click();
  assert.equal(await mode.inputValue(), "cycling");
  await close.click();

  await settings.click();
  assert.equal(await preference.inputValue(), "cycling");
  assert.equal(await preferenceIcon.innerHTML(), await preference.locator('option[value="cycling"] svg').innerHTML());
  await preference.selectOption("");
  await close.click();
  await directions.click();
  assert.equal(await mode.inputValue(), "");
  assert.equal(await providerMode("apple", "mode"), null);
  assert.equal(await providerMode("google", "travelmode"), null);
});

test("color mode, theme and distance units show previews in the closed settings controls", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"], locale: "sv-SE", colorScheme: "light" });
  await page.goto(origin + "/sv/");
  const settings = page.locator('button[data-action="settings"]');
  const mode = page.locator('#dialog select[name="preference-mode"]');
  const theme = page.locator('#dialog select[name="preference-theme"]');
  const units = page.locator('#dialog select[name="preference-units"]');
  const modePreview = mode.locator("selectedcontent svg");
  const themePreview = theme.locator("selectedcontent .theme-swatch");
  const unitsPreview = units.locator("selectedcontent svg");
  const headerIcon = page.locator('[data-action="toggle-color-mode"] svg');

  await settings.tap();
  await modePreview.waitFor();
  const weight = page.getByRole("combobox", { name: "Gränssnittets stil", exact: true });
  assert.deepEqual(await weight.locator("option").allTextContents(), ["Standard", "Lätt"]);
  assert.equal(await modePreview.innerHTML(), await headerIcon.innerHTML());
  await mode.tap();
  await mode.locator("option[value=light] svg").waitFor();
  await mode.locator("option[value=dark]").tap();
  assert.equal(await mode.inputValue(), "dark");
  assert.equal(await modePreview.locator("circle").getAttribute("fill"), "#122c36");
  await mode.selectOption("light");
  assert.equal(await modePreview.locator("circle").getAttribute("fill"), "#f2f8f8");

  await theme.selectOption("sand");
  assert.equal(await unitsPreview.innerHTML(), await units.locator('option[value="metric"] svg').innerHTML());
  await units.tap();
  await units.locator('option[value="imperial"]').tap();
  assert.equal(await units.inputValue(), "imperial");
  assert.equal(await unitsPreview.innerHTML(), await units.locator('option[value="imperial"] svg').innerHTML());
  await page.reload();
  await settings.tap();
  assert.equal(await modePreview.locator("circle").getAttribute("fill"), "#f2f8f8");
  assert.equal(await themePreview.getAttribute("data-theme"), "sand");
  assert.ok((await themePreview.boundingBox()).width > 0);
  assert.equal(await themePreview.getAttribute("style"), await theme.locator("option[value=sand] .theme-swatch").getAttribute("style"));
  assert.match(await themePreview.evaluate(swatch => getComputedStyle(swatch).backgroundImage), /^linear-gradient/);
  assert.equal(await units.inputValue(), "imperial");
  const { x, width } = await unitsPreview.boundingBox();
  const unitsLabel = await units.locator("selectedcontent span").boundingBox();
  assert.ok(width > 0 && x + width < unitsLabel.x);
});

for (const size of ["desktop", "phone"]) {
  test(`UI weight changes and restores outlines in both color modes on ${size}`, async t => {
    const phone = size === "phone";
    const page = await openPage(t, {
      ...(phone ? devices["iPhone 13"] : {}),
      reducedMotion: "reduce",
    });
    if (phone) {
      await page.context().addInitScript(() => {
        const key = "voltura-swim-settings";
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ uiWeight: "unknown" }));
      });
    }

    const settings = page.getByRole("button", { name: "Settings", exact: true });
    const dialog = page.locator("#dialog");
    const close = dialog.getByRole("button", { name: "Close", exact: true });
    const weight = dialog.getByRole("combobox", { name: "UI weight", exact: true });
    const mode = dialog.getByRole("combobox", { name: "Color mode", exact: true });
    const theme = dialog.getByRole("combobox", { name: "Theme", exact: true });
    const card = page.locator("#filtered-cards .card").first();
    const directoryCard = page.locator(".coverage-list a").first();
    const density = page.locator(".density-toggle");
    const tabs = page.locator(".view-switch");
    const paging = page.locator(".results-paging").first();
    const sort = page.locator(".result-bar select");
    const controlWidth = () => page.locator("html").evaluate(element =>
      getComputedStyle(element).getPropertyValue("--ui-outline-width").trim());
    const visualWeight = () => card.evaluate(element => ({
      headerBorder: getComputedStyle(document.querySelector(".topbar")).borderBottomColor,
      brandWeight: getComputedStyle(document.querySelector(".brand")).fontWeight,
      titleWeight: getComputedStyle(element.querySelector("h2")).fontWeight,
      heartStroke: getComputedStyle(element.querySelector(".favorite-button svg")).strokeWidth,
    }));
    const outline = locator => locator.evaluate(async element => {
      const style = getComputedStyle(element);
      void style.borderTopColor;
      await Promise.all(element.getAnimations().filter(animation => animation.transitionProperty === "border-top-color")
        .map(animation => animation.finished));
      return { color: style.borderTopColor, width: style.borderTopWidth };
    });
    const hoverStyle = async locator => {
      await locator.hover();
      const style = await locator.evaluate(async element => {
        const computed = getComputedStyle(element);
        void computed.top;
        await Promise.all(element.getAnimations().map(animation => animation.finished));
        return { top: computed.top, shadow: computed.boxShadow, border: computed.borderTopColor };
      });
      await page.mouse.move(0, 0);
      return style;
    };
    const paletteColor = value => page.evaluate(color => {
      const sample = document.createElement("span");
      sample.style.color = color;
      document.body.append(sample);
      const result = getComputedStyle(sample).color;
      sample.remove();
      return result;
    }, value);

    await openDirectory(page);
    await settings.click();
    assert.equal(await weight.inputValue(), "default");
    assert.deepEqual(await weight.locator("option").allTextContents(), ["Default", "Light"]);
    assert.equal(await weight.evaluate(select => select.parentElement.previousElementSibling.querySelector("select").name), "preference-theme");

    for (const colorMode of ["light", "dark"]) {
      await mode.selectOption(colorMode);
      const edge = await paletteColor("var(--edge)");
      const accent = await paletteColor("var(--accent)");
      const selectedAccent = await paletteColor("var(--accent-strong)");
      const softened = await paletteColor("color-mix(in srgb, var(--edge) 65%, var(--surface) 35%)");
      const originalCard = { color: edge, width: "1px" };
      // Chromium can round a fractional border to a whole pixel in computed styles.
      const originalControl = { color: edge, width: await density.evaluate(element => getComputedStyle(element).borderTopWidth) };
      const lightOutline = { color: softened, width: "1px" };
      const lightHover = {
        top: "-1px",
        shadow: `rgba(0, 0, 0, ${colorMode === "dark" ? 0.34 : 0.14}) 0px 2px 8px 0px`,
        border: accent,
      };
      const originalVisualWeight = { headerBorder: edge, brandWeight: "600", titleWeight: "700", heartStroke: "1.8px" };
      assert.deepEqual(await outline(card), originalCard);
      assert.deepEqual(await visualWeight(), originalVisualWeight);
      assert.equal(await controlWidth(), "1.5px");
      for (const control of [density, tabs, paging]) assert.deepEqual(await outline(control), originalControl);

      await weight.selectOption("light");
      assert.deepEqual(await outline(card), lightOutline);
      assert.deepEqual(await visualWeight(), { headerBorder: softened, brandWeight: "550", titleWeight: "630", heartStroke: "1.5px" });
      assert.equal(await controlWidth(), "1px");
      for (const control of [density, tabs, paging]) assert.deepEqual(await outline(control), lightOutline);
      assert.deepEqual(await outline(sort), lightOutline);
      assert.deepEqual(await sort.evaluate(element => {
        const { color, fontWeight } = getComputedStyle(element);
        return { color, fontWeight };
      }), { color: await paletteColor("var(--subtle)"), fontWeight: "550" });
      assert.equal(await page.locator("html").getAttribute("data-mode"), colorMode);
      assert.equal(await theme.inputValue(), "modern-blue");
      await theme.selectOption("sand");
      assert.deepEqual(await outline(card), {
        color: await paletteColor("color-mix(in srgb, var(--edge) 65%, var(--surface) 35%)"),
        width: "1px",
      });
      assert.equal(await weight.inputValue(), "light");
      await theme.selectOption("modern-blue");
      await close.click();

      if (!phone) {
        assert.deepEqual(await hoverStyle(card), lightHover);
        await density.hover();
        assert.deepEqual(await outline(density), { color: accent, width: "1px" });
        await page.keyboard.press("Tab");
        await density.focus();
        assert.equal(await density.evaluate(element => getComputedStyle(element).outlineWidth), "3px");
      }
      await density.click();
      assert.equal(await density.getAttribute("aria-pressed"), "true");
      assert.deepEqual(await outline(density), { color: selectedAccent, width: "1px" });
      await page.mouse.move(0, 0);
      const compactCard = card.and(page.locator(".compact-card"));
      assert.deepEqual(await outline(compactCard), lightOutline);
      if (!phone) assert.deepEqual(await hoverStyle(compactCard), lightHover);

      await page.reload();
      assert.deepEqual(await outline(compactCard), lightOutline);
      if (!phone) {
        for (const path of ["/spas/", "/counties/01/50m/"]) {
          await page.goto(origin + path);
          assert.deepEqual(await hoverStyle(compactCard), lightHover);
          assert.deepEqual(await outline(sort), lightOutline);
        }
      }
      await page.goto(origin + "/counties/");
      assert.deepEqual(await outline(directoryCard), lightOutline);
      assert.deepEqual(await outline(sort), lightOutline);
      if (!phone) {
        assert.match(await directoryCard.evaluate(element => getComputedStyle(element).transitionProperty), /border-color/);
        assert.deepEqual(await hoverStyle(directoryCard), lightHover);
        await page.waitForFunction(color => getComputedStyle(document.querySelector(".coverage-list a")).borderTopColor === color, softened);
      }
      await settings.click();
      assert.equal(await weight.inputValue(), "light");
      await weight.selectOption("default");
      if (!phone) {
        await page.waitForFunction(color => getComputedStyle(document.querySelector(".coverage-list a")).borderTopColor === color, edge);
      }
      assert.deepEqual(await outline(directoryCard), originalCard);

      await openDirectory(page);
      assert.deepEqual(await outline(compactCard), originalCard);
      if (!phone) {
        const hover = await hoverStyle(compactCard);
        const [near, far] = colorMode === "dark" ? [0.667, 0.733] : [0.333, 0.4];
        assert.deepEqual(hover, {
          top: "-2px",
          shadow: `rgba(0, 0, 0, ${near}) 0px 4px 8px 0px, rgba(0, 0, 0, ${far}) 0px 10px 24px 0px`,
          border: accent,
        });
      }
      await density.click();
      await page.mouse.move(0, 0);
      assert.deepEqual(await outline(card), originalCard);
      assert.deepEqual(await visualWeight(), originalVisualWeight);
      assert.equal(await controlWidth(), "1.5px");
      for (const control of [density, tabs, paging]) assert.deepEqual(await outline(control), originalControl);
      await settings.click();
      assert.equal(await weight.inputValue(), "default");
    }
  });
}

test("the header is sticky on desktop and its color control works by keyboard and touch", async t => {
  const page = await openPage(t, { colorScheme: "dark" });
  await openDirectory(page);
  const header = page.getByRole("banner");
  const mode = page.getByRole("button", { name: "Dark mode", exact: true });
  const background = button => button.evaluate(element => getComputedStyle(element).backgroundColor);
  assert.equal(await header.evaluate(element => getComputedStyle(element).boxShadow), "none");
  assert.equal(await mode.getAttribute("aria-pressed"), "true");
  assert.equal(await background(mode), transparent);
  await page.evaluate(() => window.scrollTo(0, 900));
  assert.ok(await page.evaluate(() => scrollY > 0));
  assert.equal((await header.boundingBox()).y, 0);
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".topbar")).boxShadow !== "none");
  await mode.hover();
  assert.notEqual(await background(mode), transparent);
  assert.equal(await page.getByRole("tooltip").textContent(), "Dark mode");
  await page.mouse.move(10, 250);
  await page.keyboard.press("Tab");
  if (await header.locator(".market-switch").count()) await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  assert.ok(await header.locator('[data-action="language"]').evaluate(button => button === document.activeElement));
  await page.keyboard.press("Tab");
  assert.equal(await mode.evaluate(button => button.matches(":focus-visible")), true);
  assert.notEqual(await background(mode), transparent);
  await page.keyboard.press("Space");
  assert.equal(await mode.getAttribute("aria-pressed"), "false");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".topbar")).boxShadow === "none");
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal(await mode.getAttribute("aria-pressed"), "false");

  const phone = await openPage(t, { colorScheme: "dark", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await openDirectory(phone);
  const phoneMode = phone.getByRole("button", { name: "Dark mode", exact: true });
  await phoneMode.tap();
  assert.equal(await phoneMode.getAttribute("aria-pressed"), "false");
  assert.equal(await background(phoneMode), transparent);
  await phone.evaluate(() => window.scrollTo(0, 900));
  const phoneHeader = phone.getByRole("banner");
  assert.ok((await phoneHeader.boundingBox()).y < 0);
  assert.equal(await phoneHeader.evaluate(element => getComputedStyle(element).boxShadow), "none");
});

test("the language tooltip shows English once for automatic and explicit English", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const globe = page.locator('.topbar [data-action="language"]');
  const dialog = page.locator("#dialog");
  const tooltip = page.getByRole("tooltip");

  async function checkTooltip(expected) {
    await page.mouse.move(10, 250);
    await globe.hover();
    await tooltip.waitFor();
    assert.equal(await tooltip.textContent(), expected);
  }

  await checkTooltip("Language");
  await globe.click();
  await dialog.getByRole("button", { name: "English", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
  await checkTooltip("Language");

  await globe.click();
  await dialog.getByRole("button", { name: "Svenska", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
  await checkTooltip("Language · Språk");
});

test("the header picker applies and persists all 16 interface languages", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const globe = page.locator('.topbar [data-action="language"]');
  const dialog = page.locator("#dialog");
  const locales = ["en", "da", "de", "es", "fr", "is", "it", "ja", "nl", "nb", "pl", "fi", "pt-BR", "pt-PT", "sv", "zh-TW"];
  for (const locale of locales) {
    await globe.click();
    const auto = await dialog.locator('[data-language="auto"]').innerText();
    assert.match(auto, /^Auto(?: · .+)? \(EN\)$/);
    assert.equal(await dialog.locator('[data-language="en"]').innerText(), "English");
    if (await page.locator("html").getAttribute("lang") === "de") assert.equal(auto, "Auto · Automatisch (EN)");
    assert.deepEqual(await dialog.locator("button[data-language]").evaluateAll(
      buttons => buttons.map(button => button.dataset.language)), ["auto", ...locales]);
    await dialog.locator(`[data-language="${locale}"]`).click();
    await dialog.waitFor({ state: "hidden" });
    await page.waitForFunction(expected => document.documentElement.lang === expected, locale);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#directory-heading").waitFor();
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
  }
  await globe.click();
  await dialog.locator('[data-language="auto"]').click();
  await page.waitForFunction(() => document.documentElement.lang === "en");
});

test("ratings and reports handle failed responses and successful retries", async t => {
  const page = await openPage(t);
  const votes = [], reports = [];
  let rating = { count: 0, average: 0 };
  await page.context().route(ratingsUrl, route => {
    if (route.request().method() === "GET") return reply(route, { ratings: { [poolId]: rating } });
    const vote = route.request().postDataJSON();
    votes.push(vote);
    if (votes.length === 1) return reply(route, {}, 503);
    rating = vote.stars === null ? { count: 0, average: 0 } : { count: 1, average: vote.stars };
    return reply(route, rating);
  });
  await page.context().route(reportUrl, route => {
    reports.push(route.request().postDataJSON());
    return reports.length === 1 ? reply(route, { ok: false }, 503) : reply(route, { ok: true });
  });
  await page.goto(`${origin}/bad/${poolId}/`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Rate this place", exact: true }).click();
  const star = page.getByRole("button", { name: "Rate 4 out of 5" });
  await star.click();
  await page.getByText("Could not save your rating. Try again.", { exact: true }).waitFor();
  assert.equal(await star.getAttribute("aria-pressed"), "false");
  await star.click();
  await page.getByText("Rating saved", { exact: true }).waitFor();
  assert.equal(await star.getAttribute("aria-pressed"), "true");
  await page.getByRole("button", { name: "Remove my rating" }).click();
  await page.getByText("Rating removed", { exact: true }).waitFor();
  assert.deepEqual(votes.map(({ facility, stars }) => [facility, stars]), [[poolId, 4], [poolId, 4], [poolId, null]]);

  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "Suggest a correction", exact: true }).click();
  const correction = page.getByRole("dialog", { name: "Suggest a correction" });
  const details = correction.getByRole("textbox", { name: "What should change?" });
  await details.fill("Smoke test correction");
  const submit = correction.getByRole("button", { name: "Send suggestion" });
  await submit.click();
  const failure = correction.locator(".report-response[data-error]");
  await failure.waitFor();
  assert.equal(await failure.textContent(), "The report could not be sent. Please try again.");
  assert.equal(await details.inputValue(), "Smoke test correction");
  await submit.click();
  const success = correction.locator(".report-response:not([data-error]):not([hidden])");
  await success.waitFor();
  assert.equal(await success.textContent(), "Thanks! We received your suggestion.");
  assert.deepEqual(reports.map(({ type, name, details }) => [type, name, details]),
    Array.from({ length: 2 }, () => ["correction", poolName, "Smoke test correction"]));
});

test("the installed service worker can reload the directory and its catalogue offline", async t => {
  const page = await openPage(t, { serviceWorkers: "allow" });
  await openDirectory(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
  await page.context().route(`${dataHost}data/**`, route => route.abort("internetdisconnected"));
  await page.context().setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByText("Offline. Live availability is not available.", { exact: true }).waitFor();
  await page.getByRole("searchbox").fill(poolName);
  await page.locator("#filtered-cards").getByRole("link", { name: poolName, exact: true }).waitFor();
});

test("accepting an update leaves the app usable while Chrome waits for the outgoing worker",
  { timeout: 20_000 }, t => verifyAppUpdate(t, false));

test("the update prompt survives a focus change and activation in another tab",
  { timeout: 20_000 }, t => verifyAppUpdate(t, true));

async function verifyAppUpdate(t, otherTab) {
  const [shell, worker] = await Promise.all([
    readFile(new URL("dist/index.html", root), "utf8"), readFile(new URL("dist/sw.js", root), "utf8"),
  ]);
  const revision = shell.match(/name="voltura-swim-revision" content="([\da-f]+)"/u)?.[1];
  assert.ok(revision);
  const nextRevision = revision.replace(/^./u, first => first === "0" ? "1" : "0");
  const heldWorker = worker + `\nself.addEventListener("message", event => {
    if (event.data?.type === "SMOKE_HOLD") event.waitUntil(fetch("/__smoke-hold"));
  });`;
  const held = Promise.withResolvers();
  let releaseHold, published = false;
  serveUpdateFixture = (request, response, next) => {
    if (request.url === "/__smoke-hold") {
      releaseHold = () => {
        releaseHold = undefined;
        response.end("finished");
      };
      held.resolve();
    } else if (request.url === "/sw.js") {
      response.writeHead(200, { "content-type": "text/javascript", "cache-control": "no-store" });
      response.end(published ? worker.replace(`const revision = "${revision}"`, `const revision = "${nextRevision}"`) : heldWorker);
    } else if (request.url === "/" && published) {
      response.writeHead(200, { "content-type": "text/html", "cache-control": "no-store" });
      response.end(shell.replace(`content="${revision}"`, `content="${nextRevision}"`));
    } else next();
  };
  t.after(() => { releaseHold?.(); serveUpdateFixture = undefined; });

  const page = await openPage(t, { serviceWorkers: "allow", colorScheme: "light" });
  await openDirectory(page);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated");
  const second = otherTab ? await page.context().newPage() : undefined;
  if (second) await openDirectory(second);
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await page.evaluate(() => navigator.serviceWorker.controller.postMessage({ type: "SMOKE_HOLD" }));
  await held.promise;
  published = true;
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());

  const update = page.getByRole("dialog", { name: "An update is ready" });
  await update.waitFor();
  const revisionTag = page.locator('meta[name="voltura-swim-revision"]');
  if (second) {
    await page.evaluate(() => {
      navigator.serviceWorker.addEventListener("controllerchange", () => { document.body.dataset.workerChanged = ""; }, { once: true });
      window.dispatchEvent(new Event("blur"));
    });
    await second.evaluate(async () => (await navigator.serviceWorker.getRegistration()).waiting.postMessage({ type: "SKIP_WAITING" }));
    releaseHold();
    await page.waitForFunction(() => "workerChanged" in document.body.dataset && navigator.serviceWorker.controller?.state === "activated");
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    assert.equal(await revisionTag.getAttribute("content"), revision);
    await update.waitFor();
    await update.locator(".update-actions").getByRole("button", { name: "Later", exact: true }).click();
    await update.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByRole("button", { name: "Check for updates" }).click();
    await update.getByRole("button", { name: "Update now" }).click();
    await page.waitForFunction(expected => document.querySelector('meta[name="voltura-swim-revision"]')?.content === expected, nextRevision);
    return;
  }
  await page.evaluate(() => {
    window.dispatchEvent(new Event("blur"));
    window.dispatchEvent(new Event("focus"));
  });
  await page.mouse.click(5, 5);
  assert.equal(await update.isVisible(), true);
  await update.getByRole("button", { name: "Update now" }).click();
  await update.waitFor({ state: "hidden" });
  assert.equal(await revisionTag.getAttribute("content"), revision);
  await page.getByRole("searchbox").fill(poolName);

  releaseHold();
  await page.waitForFunction(expected => document.querySelector('meta[name="voltura-swim-revision"]')?.content === expected, nextRevision);
  await page.locator("#filtered-cards").getByRole("link", { name: poolName, exact: true }).waitFor();
  assert.equal(await page.getByRole("searchbox").inputValue(), poolName);
  assert.equal(await page.getByRole("button", { name: "Dark mode", exact: true }).getAttribute("aria-pressed"), "true");
}

test("mobile search stays compact and filter results return focus without duplicating the query", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  await page.addInitScript(() => localStorage.removeItem("voltura-swim-welcome-seen"));
  await openDirectory(page);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(".welcome-tour[open]").count(), 0);
  await page.locator(".directory .coverage-note a").first().waitFor();
  const search = await page.getByRole("searchbox").boundingBox();
  const firstCard = await page.locator("#filtered-cards .card").first().boundingBox();
  assert.ok(firstCard.y - search.y < 225, "Search controls should take up less than 225px before the first result");
  assert.ok(firstCard.y + Math.min(firstCard.height, 160) <= page.viewportSize().height,
    "The first result should be visible without scrolling");
  await page.locator("#query").fill(poolName);
  await page.locator('[data-action="filters"]').tap();
  const results = page.locator(".filter-results");
  assert.equal(await results.innerText(), await page.locator("#result-count").innerText());
  await results.tap();
  assert.equal(await page.locator("#extra-filters").isVisible(), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), "result-count");
  assert.equal(await page.locator('[data-remove="query"]').count(), 0);
  await page.locator("#query").fill("zzzmissingpoolzz");
  await page.locator('.search-empty [data-action="clear-search"]').tap();
  assert.equal(await page.locator("#query").inputValue(), "");
  await page.locator("#filtered-cards .card").first().waitFor();
});

test("map popups load a cover only on open and keep directions visible across sizes and image errors", async t => {
  const page = await openPage(t);
  const data = JSON.parse(await readFile(catalogueFile, "utf8"));
  const venue = data.facilities.find(item => item.id === poolId);
  const section = venue.sections[0];
  venue.sections = [section];
  const stem = dataHost + "data/thumbs/" + "a".repeat(64);
  data.cardThumbnails = Object.fromEntries(section.photos.map(photo => [photo.url, stem]));
  await page.route(dataHost + "data/releases/" + catalogue.release + "/catalog.v1.json",
    route => reply(route, { ...data, facilities: [venue] }));
  let requests = 0;
  await page.route(stem + "-400.webp", route => {
    requests++;
    return requests === 1 ? route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="teal"/></svg>' }) : route.abort();
  });
  const marker = page.locator(".pool-marker").first();
  const cover = page.locator(".pool-popup-cover");
  const button = page.locator(".pool-popup .directions");
  await page.goto(origin + "/map/");
  await marker.waitFor();
  assert.equal(requests, 0);
  await marker.click();
  await cover.waitFor();
  await cover.evaluate(img => img.decode());
  assert.equal(requests, 1);
  assert.ok((await cover.boundingBox()).width > 200);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => document.querySelector(".pool-popup-cover")?.offsetWidth === 48);
  await button.waitFor();
  await page.locator(".leaflet-popup-close-button").click();
  await page.reload();
  await marker.click();
  await page.waitForFunction(() => !document.querySelector(".pool-popup-cover") && document.querySelector(".pool-popup-title:not([data-cover])"));
  assert.equal(requests, 2);
  assert.ok(await button.isVisible());
});

test("a favourite keeps the same pool entrance as its length-filtered result", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  const data = JSON.parse(await readFile(catalogueFile, "utf8"));
  const venue = data.facilities.find(facility => facility.id === poolId);
  const [inside, outside] = venue.sections;
  inside.pools = [{ name: "Indoor", length: 25, kind: "lap" }];
  outside.pools = [{ name: "Outdoor", length: 50, kind: "lap" }];
  await page.route(dataHost + "data/releases/" + catalogue.release + "/catalog.v1.json",
    route => reply(route, { ...data, facilities: [venue] }));
  await openDirectory(page);
  await page.locator('[data-action="filters"]').tap();
  await page.locator('[name="length"]').selectOption("50");
  assert.equal(await page.locator("#filtered-cards .directions").getAttribute("data-area"), outside.id);
  await page.locator('#filtered-cards [data-action="favorite"]').tap();
  assert.equal(await page.locator(".favorite-cards .directions").getAttribute("data-area"), outside.id);
  await page.locator('[name="length"]').selectOption("25");
  assert.equal(await page.locator(".favorite-cards .directions").getAttribute("data-area"), inside.id);
});

test("nearby favourites reflect another tab saving and removing a venue", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/bad/" + poolId + "/");
  const button = page.locator('.nearby-pools [data-action="favorite"]').first();
  await button.waitFor();
  const id = await button.evaluate(element => element.closest("[data-facility]").dataset.facility);
  const other = await page.context().newPage();
  await other.goto(origin + "/manifest.webmanifest");
  const save = ids => other.evaluate(values => localStorage.setItem("voltura-swim-favorites", JSON.stringify(values)), ids);
  await save([id]);
  await page.locator('.nearby-pools [data-action="favorite"][aria-pressed="true"]').waitFor();
  assert.equal(await button.getAttribute("aria-pressed"), "true");
  await save([]);
  await page.locator('.nearby-pools [data-action="favorite"][aria-pressed="true"]').waitFor({ state: "detached" });
  assert.equal(await button.getAttribute("aria-pressed"), "false");
  await button.click();
  await save([]);
  await page.locator('.nearby-pools [data-action="favorite"][aria-pressed="true"]').waitFor({ state: "detached" });
});

test("the planner discards an impossible restored date inside the 32-day range", async t => {
  const page = await openPage(t);
  await page.clock.setFixedTime(new Date("2027-02-14T09:30:00Z"));
  await page.addInitScript(() => sessionStorage.setItem("voltura-swim-directory-filters", JSON.stringify({
    query: "Eriksdalsbadet", plan: { date: "2027-02-31", minute: 660 },
  })));
  await openDirectory(page);
  assert.equal(await page.locator("#query").inputValue(), poolName);
  assert.equal(await page.locator('[data-action="plan"]').getAttribute("aria-expanded"), "false");
});

test("Finnish alias search and recovery use the municipality's registered region", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS?.split(",").includes("fi"),
}, async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  const seed = JSON.parse(await readFile(new URL("public/pilots/fi/catalog.v1.json", root), "utf8"));
  seed.facilities = seed.facilities.filter(facility => facility.municipalityCode !== "049");
  const release = seed.generatedAt.replace(/[-:.]/gu, "");
  await page.route(dataHost + "data/fi/current.v1.json",
    route => reply(route, { version: 1, release, generatedAt: seed.generatedAt, publishedAt: seed.generatedAt }));
  await page.route(dataHost + "data/fi/releases/" + release + "/catalog.v1.json", route => reply(route, seed));
  await page.goto(origin + "/fi/");
  await page.locator("#filtered-cards .card").first().waitFor();
  await page.locator("#query").fill("Esbo");
  const report = page.locator('[data-recovery-focus="report"]');
  assert.equal(await report.getAttribute("data-municipality"), "049");
  assert.equal(await page.locator('[data-recovery-focus="coverage"]').getAttribute("href"), "/fi/regions/01/");
  await page.locator('[data-action="filters"]').tap();
  await page.locator('[data-picker="municipality"]').first().tap();
  await page.locator("#directory-picker-query").fill("Esbo");
  await page.locator('[data-picker="municipality"][data-value="049"]').tap();
  assert.equal(await report.getAttribute("data-municipality"), "049");
});

test("long controls, booking notes and dates stay inside a 320 px mobile layout", async t => {
  const page = await openPage(t, { viewport: { width: 320, height: 680 } });
  await page.addInitScript(() => {
    const language = new URLSearchParams(location.search).get("locale");
    localStorage.setItem("voltura-swim-settings", JSON.stringify({ language }));
  });
  async function check(selector) {
    await page.locator(selector).first().waitFor();
    assert.deepEqual(await page.locator(selector).evaluateAll(els =>
      els.filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1).map(el => el.innerText.slice(0, 40))), []);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  }
  await page.goto(origin + "/?locale=es");
  await page.locator('[data-action="settings"]').first().click();
  await check('dialog[open] [name="preference-ui-weight"]');
  for (const language of ["nl", "de"]) {
    await page.goto(origin + "/?locale=" + language);
    await page.locator('[data-action="filters"]').click();
    await check("#extra-filters .field-selects label, .amenity-choices");
  }
  await page.goto(origin + "/bad/" + poolId + "/?locale=da");
  await page.locator(".hours-grid").first().waitFor({ state: "attached" });
  await page.evaluate(() => document.querySelectorAll("details").forEach(element => element.open = true));
  await check(".hours-grid dt, .plain-notes li");
});

test("venue headings, city landmarks and failed photo buttons have distinct accessible labels", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/counties/");
  const cityLink = page.locator("nav.coverage-note");
  assert.notEqual(await cityLink.getAttribute("aria-label"), await page.locator(".coverage-nav").getAttribute("aria-label"));
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator(".hours-group h3").first().waitFor({ state: "attached" });
  assert.equal(await page.locator(".notice-group h3").count(), 0);
  await page.locator('[data-tab="photos"]').click();
  const button = page.locator("button.photo").first();
  const fallback = button.locator(".photo-error");
  await fallback.waitFor();
  const label = await button.getAttribute("aria-label");
  assert.ok(label.includes(await fallback.innerText()));
  assert.ok(label.includes(await button.locator("img").getAttribute("alt")));
});

test("the planner skips the missing local hour when opened, restored and moved to another day", async t => {
  const page = await openPage(t);
  await page.clock.setFixedTime(new Date("2027-03-28T00:45:00Z"));
  await page.addInitScript(() => sessionStorage.setItem("voltura-swim-directory-filters", JSON.stringify({
    length: 26, plan: { date: "2027-03-28", minute: 135 },
  })));
  await openDirectory(page);
  assert.equal(await page.locator('[name="length"]').inputValue(), "0");
  const button = page.locator('[data-action="plan"]');
  assert.equal(await button.getAttribute("aria-expanded"), "false");
  await button.click();
  const day = page.locator('[name="plan-date"]');
  const hour = page.locator('[name="plan-hour"]');
  assert.equal(await hour.inputValue(), "3");
  assert.equal(await hour.locator("option").count(), 23);
  await day.selectOption("2027-03-29");
  assert.equal(await hour.locator("option").count(), 24);
  await hour.selectOption("2");
  await day.selectOption("2027-03-28");
  assert.equal(await hour.inputValue(), "3");
});

test("venue history closes the old gallery, respects browser shortcuts and restores keyboard focus", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator("#query").fill(poolName);
  await page.locator("#filtered-cards h2 a").first().click();
  await page.locator('[data-tab="photos"]').click();
  await page.locator('[data-photo="1"]').click();
  const viewer = page.locator("dialog[open]");
  await viewer.waitFor();
  await page.keyboard.press("ArrowRight");
  const count = viewer.locator(".photo-nav [role=status]");
  assert.match(await count.innerText(), /^3 \/ /u);
  const consumed = await viewer.evaluate(dialog => !dialog.dispatchEvent(new KeyboardEvent("keydown", {
    key: "ArrowLeft", altKey: true, cancelable: true, bubbles: true,
  })));
  await page.goBack();
  await page.locator("#filtered-cards .card").first().waitFor();
  assert.equal(await viewer.count(), 0);
  assert.equal(consumed, false);
  assert.equal(await page.locator(":focus").getAttribute("href"), "/bad/" + poolId + "/");
  await page.goForward();
  await page.locator(".detail-tabs").waitFor();
  assert.equal(await page.locator(":focus").getAttribute("id"), "main");
});

test("reselecting the current tab and connectivity changes preserve venue disclosures and focus", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/bad/" + poolId + "/");
  const sources = page.locator(".sources > summary");
  await sources.click();
  const open = page.locator(".sources[open]");
  await page.locator('[data-tab="hours"]').click();
  assert.equal(await open.count(), 1);
  await sources.focus();
  for (const offline of [true, false]) {
    await page.context().setOffline(offline);
    await page.waitForFunction(value => navigator.onLine !== value, offline);
    await page.waitForFunction(value => document.querySelector(".rating-star")?.hasAttribute("aria-disabled") === value, offline);
    assert.equal(await open.count(), 1);
    assert.equal(await page.locator(".sources > summary:focus").count(), 1);
  }
});

test("a rating saved or removed in another tab refreshes stars and totals", async t => {
  const page = await openPage(t);
  let aggregate = { average: 2, count: 1 };
  await page.context().route(ratingsUrl, route => reply(route, { ratings: { [poolId]: aggregate } }));
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator(".rating-trigger.rated").click();
  const summary = page.locator(".rating-summary");
  const other = await page.context().newPage();
  await other.goto(origin + "/manifest.webmanifest");
  aggregate = { average: 3, count: 2 };
  await other.evaluate(id => {
    localStorage.setItem("voltura-swim-rating-voter", "a".repeat(64));
    localStorage.setItem("voltura-swim-rating:" + id, "4");
  }, poolId);
  const pressed = page.locator('.rating-star[aria-pressed="true"]');
  await pressed.waitFor();
  assert.equal(await pressed.getAttribute("data-rating"), "4");
  await summary.filter({ hasText: "3/5 · Votes: 2" }).waitFor();
  aggregate = { average: 2, count: 1 };
  await other.evaluate(id => localStorage.removeItem("voltura-swim-rating:" + id), poolId);
  await pressed.waitFor({ state: "detached" });
  await summary.filter({ hasText: "2/5 · Votes: 1" }).waitFor();
});

test("changing venues during an in-flight vote leaves a usable rating form for the new venue", async t => {
  const page = await openPage(t);
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  try {
    await page.context().route(ratingsUrl, async route => {
      if (route.request().method() === "GET") return reply(route, { ratings: {} });
      await gate;
      return reply(route, { average: 4, count: 1 });
    });
    await page.goto(origin + "/bad/" + poolId + "/");
    await page.locator(".rating-trigger").click();
    await page.locator('[data-rating="4"]').click();
    await page.locator(".nearby-pools h2 a").first().click();
    await page.locator(".rating-trigger").click();
    assert.equal(await page.locator('[data-rating="4"]').getAttribute("aria-disabled"), null);
  } finally { release(); }
});

test("a delayed ratings response cannot leave unrelated venues stuck loading after a vote", async t => {
  const page = await openPage(t);
  let release, reads = 0;
  const gate = new Promise(resolve => { release = resolve; });
  try {
    await page.context().route(ratingsUrl, async route => {
      if (route.request().method() !== "GET") return reply(route, { count: 1, average: 5 });
      if (++reads === 1) await gate;
      return reply(route, { ratings: reads > 1 ? { [poolId]: { count: 1, average: 5 } } : {} });
    });
    await page.goto(origin + "/bad/" + poolId + "/", { waitUntil: "domcontentloaded" });
    await page.locator(".rating-trigger").click();
    await page.locator('[data-rating="5"]').click();
    await page.getByText("Rating saved", { exact: true }).waitFor();
    await page.locator(".nearby-pools h2 a").first().click();
    await page.locator(".rating-trigger").click();
    release();
    await page.locator(".rating-summary").filter({ hasText: "No ratings yet" }).waitFor();
    assert.equal(reads, 2);
  } finally { release(); }
});

test("reports reject empty text and accept a valid uppercase URL scheme", async t => {
  const page = await openPage(t);
  const reports = [];
  await page.context().route(reportUrl, route => {
    reports.push(route.request().postDataJSON());
    return reply(route, { ok: false }, 503);
  });
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-action="suggest-correction"]').click();
  const form = page.locator("#pool-report");
  const submit = form.locator('[type="submit"]');
  await form.locator("textarea").fill("   \n  ");
  await submit.click();
  assert.equal(await form.locator("textarea").evaluate(el => el.matches(":invalid")), true);
  await form.locator("textarea").fill("Earlier closing");
  await form.locator('[name="website"]').fill("HTTPS://EXAMPLE.ORG/pool");
  await submit.click();
  await form.locator(".report-response[data-error]").waitFor();
  assert.equal(reports.length, 1);
  assert.equal(reports[0].website, "https://example.org/pool");
  await page.keyboard.press("Escape");
  await page.locator('[value="discard"]').click();
  await page.locator('[data-action="report"]').last().click();
  await form.locator('[name="name"]').fill("   ");
  assert.equal(await form.locator('[name="name"]').evaluate(el => el.matches(":invalid")), true);
});

test("a sending report cannot lose edits made while the server is replying", async t => {
  const page = await openPage(t);
  let release;
  const response = new Promise(resolve => { release = resolve; });
  try {
    await page.context().route(reportUrl, async route => {
      await response;
      return reply(route, {}, 503);
    });
    await page.goto(origin + "/bad/" + poolId + "/");
    await page.locator('[data-action="suggest-correction"]').click();
    const form = page.locator("#pool-report");
    const text = form.locator("textarea");
    await text.fill("Correction");
    await form.locator('[type="submit"]').click();
    assert.equal(await text.isEditable(), false);
    release();
    await form.locator(".report-response[data-error]").waitFor();
    assert.equal(await text.isEditable(), true);
    assert.equal(await text.inputValue(), "Correction");
  } finally { release(); }
});

test("route metadata follows nearby venues and restores structured data on Back", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/bad/eriksdalsbadet/");
  const original = await page.locator('head script[type="application/ld+json"]').first().textContent();
  assert.ok(original.includes(poolName));
  const other = page.locator(".nearby-pools h2 a").first();
  const next = (await other.innerText()).trim();
  await other.click();
  await page.locator("main h1").filter({ hasText: next }).waitFor();
  const stale = await page.locator('head script[type="application/ld+json"]').allTextContents();
  assert.equal(stale.some(value => value.includes(poolName)), false);
  await page.goBack();
  await page.locator("main h1").filter({ hasText: poolName }).waitFor();
  assert.equal(await page.locator('head script[type="application/ld+json"]').first().textContent(), original);
});

test("route metadata never describes a previous pool on the directory or its map", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await page.locator("a[data-nav=home].back").click();
  await page.locator("#query").waitFor();
  for (const view of ["list", "map"]) {
    if (view === "map") await page.locator('button[data-view="map"]').first().click();
    assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"), await page.title());
    for (const selector of ['meta[property="og:description"]', 'meta[name="description"]', 'meta[property^="og:image"]', 'meta[name^="twitter:image"]']) {
      const values = await page.locator(selector).evaluateAll(items => items.map(item => item.content));
      assert.ok(values.length, selector);
      assert.equal(values.some(value => /eriksdal/iu.test(value)), false, selector);
    }
    assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).pathname, new URL(page.url()).pathname);
  }
});

test("route metadata drops the noindex directive on leaving the Swedish home alias", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  await page.goto(origin + "/se/sv/");
  await page.locator("#filtered-cards h2 a").first().waitFor();
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 1);
  await page.locator("#filtered-cards h2 a").first().click();
  await page.locator(".detail-tabs").waitFor();
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 0);
  assert.equal(await page.locator('link[rel=alternate][hreflang="en"]').count(), 1);
  await page.goBack();
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 1);
});

test("route recovery ignores a malformed expanded-list URL at startup", async t => {
  const page = await openPage(t);
  await page.addInitScript(() => sessionStorage.setItem("voltura-swim-expanded-list", JSON.stringify({ url: "//[", top: 100 })));
  await page.goto(origin + "/sv/");
  await page.locator("#query").waitFor();
  await page.locator("#filtered-cards h2 a").first().waitFor({ state: "visible" });
});

test("route recovery ignores a stale invalid return guide and still opens the venue", async t => {
  const page = await openPage(t);
  await page.addInitScript(() => history.replaceState({ returnGuide: "invalid" }, ""));
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await page.locator(".detail-tabs").waitFor();
  const back = await page.locator("a[data-nav=home].back").getAttribute("href");
  assert.ok(["/", "/se/"].includes(back));
});

test("route recovery rejects an unsupported historical language on a saved venue", async t => {
  const page = await openPage(t);
  await page.addInitScript(() => history.replaceState({ detailLanguage: "zz-unknown-removed" }, ""));
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await page.locator(".detail-tabs").waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
});

test("route recovery ignores a saved language array instead of assigning an unsupported locale", async t => {
  const page = await openPage(t);
  await page.addInitScript(() => localStorage.setItem("voltura-swim-settings", JSON.stringify({ language: ["sv"] })));
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await page.locator(".detail-tabs").waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
});

test("installed app leaves standalone iPhone support and privacy documents readable", async t => {
  const page = await openPage(t, { serviceWorkers: "allow" });
  await page.goto(origin + "/sv/");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
  for (const path of ["/ios/privacy/", "/ios/support/", "/ios/sv/support/", "/ios/sv/privacy/"]) {
    await page.goto(origin + path);
    assert.match(await page.locator("main h1").first().innerText(), /iPhone|support|integritet|privacy/iu);
    assert.equal(await page.locator(".topbar").count(), 0);
  }
});

test("installed app uses the requested venue metadata on an unvisited offline route", async t => {
  const page = await openPage(t, { serviceWorkers: "allow" });
  await page.goto(origin + "/sv/");
  await page.locator("#filtered-cards h2 a").first().waitFor();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
  await page.context().route(dataHost + "data/**", route => route.abort("internetdisconnected"));
  await page.context().setOffline(true);
  await page.goto(origin + "/bad/eriksdalsbadet/");
  await page.locator(".detail-tabs").waitFor();
  assert.match(await page.locator('meta[property="og:title"]').getAttribute("content"), /Eriksdalsbadet/u);
  assert.match(await page.locator('link[rel="canonical"]').getAttribute("href"), /bad\/eriksdalsbadet/u);
  assert.equal(await page.locator('head link[hreflang="sv"]').count(), 1);
});

test("installed app does not pass off the directory as an unknown venue offline", async t => {
  const page = await openPage(t, { serviceWorkers: "allow" });
  await page.goto(origin + "/sv/");
  await page.locator("#filtered-cards h2 a").first().waitFor();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
  await page.context().route(dataHost + "data/**", route => route.abort("internetdisconnected"));
  await page.context().setOffline(true);
  await page.goto(origin + "/bad/unknown-offline-fixture/");
  await page.locator(".empty[role=status]").first().waitFor();
  assert.equal(await page.locator("main h1").count(), 0);
});

function holdLocation() {
  const permission = Object.assign(new EventTarget(), { state: "prompt" });
  navigator.permissions.query = async () => permission;
  Geolocation.prototype.getCurrentPosition = success => {
    window.returnPosition = () => success({ coords: { latitude: 59.33, longitude: 18.06, accuracy: 3 }, timestamp: Date.now() });
  };
  window.denyPosition = () => {
    permission.state = "denied";
    permission.dispatchEvent(new Event("change"));
  };
}

test("country location never redirects away from statistics on a late reply", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  await page.addInitScript(holdLocation);
  await page.goto(origin + "/?choose=1");
  await page.locator("#suggest-market").click();
  await page.waitForFunction(() => window.returnPosition);
  await page.locator('a[data-chooser-view][href*="statistics"]').first().click();
  await page.locator("#statistics-heading").waitFor();
  await page.evaluate(() => window.returnPosition());
  await page.waitForLoadState("networkidle");
  assert.equal(new URL(page.url()).searchParams.get("view"), "statistics");
  await page.goBack();
  assert.equal(await page.locator("#suggest-market").getAttribute("aria-disabled"), "false");
});

test("country location works when optional permission queries throw", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  await page.addInitScript(() => {
    navigator.permissions.query = () => { throw new TypeError("Permissions unsupported"); };
    Geolocation.prototype.getCurrentPosition = success => {
      success({ coords: { latitude: 59.33, longitude: 18.06, accuracy: 3 }, timestamp: Date.now() });
    };
  });
  await page.goto(origin + "/?choose=1");
  await page.locator("#suggest-market").click();
  await page.waitForURL(origin + "/se/");
});

function disableLocation() {
  Object.defineProperty(navigator, "geolocation", { get() { throw new DOMException("Unavailable", "SecurityError"); } });
}

test("country location recovers if the browser blocks geolocation access", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  await page.addInitScript(disableLocation);
  await page.goto(origin + "/?choose=1");
  await page.locator("#suggest-market").click();
  assert.equal(await page.locator("#suggest-market").getAttribute("aria-disabled"), "false");
  assert.ok(await page.locator("#market-status").textContent());
});

test("directory location restores the sort when the browser blocks geolocation access", async t => {
  const page = await openPage(t);
  await page.addInitScript(disableLocation);
  await page.goto(origin + "/se/");
  await page.locator("#filtered-cards .card").first().waitFor();
  await page.getByRole("button", { name: "Nearest", exact: true }).click();
  assert.equal(await page.locator("#sort").inputValue(), "availability");
  assert.equal(await page.locator("#location-state").isVisible(), true);
});

test("directory location leaves the spa retry control available after acquisition fails", async t => {
  const page = await openPage(t, { permissions: ["geolocation"] });
  await page.addInitScript(() => {
    Geolocation.prototype.getCurrentPosition = () => { throw new Error("GPS unavailable"); };
  });
  await page.goto(origin + "/sv/spas/");
  await page.locator("#filtered-cards .card").first().waitFor();
  assert.equal(await page.locator('[data-action="coverage-location"]').isVisible(), true);
});

test("directory location cancels a pending map request when permission changes to denied", async t => {
  const page = await openPage(t);
  await page.addInitScript(holdLocation);
  await serveSearchFixture(page);
  await page.goto(origin + "/map/");
  const button = page.locator(".map-location-toggle");
  await button.click();
  await page.waitForFunction(() => window.returnPosition);
  await page.evaluate(() => window.denyPosition());
  assert.equal(await button.isDisabled(), false);
  assert.match(await page.locator(".map-location-message").textContent(), /unavailable|could not|couldn.t|unable/i);
  await page.evaluate(() => window.returnPosition());
  assert.equal(await page.locator(".user-location-marker").count(), 0);
});

test("directory location can recenter after filtering the map away from the visitor", async t => {
  const page = await openPage(t, { permissions: ["geolocation"], geolocation: { latitude: 55.6, longitude: 13, accuracy: 5 } });
  await page.goto(origin + "/map/");
  const visitor = page.locator(".user-location-marker");
  await visitor.waitFor();
  await page.locator("#query").fill(poolName);
  await page.waitForFunction(() => {
    const marker = document.querySelector(".user-location-marker").getBoundingClientRect();
    const map = document.querySelector(".leaflet-container").getBoundingClientRect();
    return marker.top > map.bottom || marker.right < map.left;
  });
  assert.equal(await visitor.evaluate(node => node.tabIndex), -1);
  const control = page.locator(".map-location-toggle");
  await control.click();
  assert.equal(await visitor.evaluate(node => node.tabIndex), 0);
  assert.equal(await control.isVisible(), false);
});

async function keyboardMap(t) {
  const page = await openPage(t);
  await serveSearchFixture(page);
  await page.goto(origin + "/map/");
  const marker = page.locator(".pool-marker");
  await marker.waitFor();
  await page.locator(".map-fullscreen-toggle").click();
  await marker.focus();
  return { page, marker, title: page.locator(".pool-popup-title") };
}

test("keyboard map opens a single pool with Space", async t => {
  const { page, title } = await keyboardMap(t);
  await page.keyboard.press("Space");
  assert.equal(await title.isVisible(), true);
});

test("keyboard map puts a pool link within reach when pressing Enter", async t => {
  const { page, title } = await keyboardMap(t);
  await page.keyboard.press("Enter");
  await title.waitFor();
  assert.ok(await title.evaluate(node => node === document.activeElement));
});

test("keyboard map closes the pool before leaving fullscreen with Escape", async t => {
  const { page, marker, title } = await keyboardMap(t);
  await page.keyboard.press("Enter");
  await title.focus();
  await page.keyboard.press("Escape");
  assert.ok(await page.locator(".map-surface").evaluate(dialog => dialog.matches(":modal")));
  await title.waitFor({ state: "hidden" });
  assert.ok(await marker.evaluate(node => node === document.activeElement));
  // Returning focus to the marker can reveal its keyboard tooltip.
  if (await page.locator("#app-tooltip").isVisible()) await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.locator(".map-surface:modal").waitFor({ state: "detached" });
});

test("keyboard map returns focus to the pool after activating the popup close control", async t => {
  const { page, marker, title } = await keyboardMap(t);
  await page.keyboard.press("Enter");
  await title.waitFor();
  await page.locator(".leaflet-popup-close-button").press("Enter");
  await title.waitFor({ state: "hidden" });
  assert.ok(await marker.evaluate(node => node === document.activeElement));
});

test("keyboard map supports Space on the popup close button", async t => {
  const { page, marker, title } = await keyboardMap(t);
  await marker.click();
  await title.waitFor();
  await page.locator(".leaflet-popup-close-button").press("Space");
  await title.waitFor({ state: "hidden", timeout: 1500 });
  assert.ok(await marker.evaluate(node => node === document.activeElement));
});

test("keyboard map supports Space on the current location marker", async t => {
  const page = await openPage(t, { permissions: ["geolocation"], geolocation: { latitude: 59.31, longitude: 18.06, accuracy: 5 } });
  await serveSearchFixture(page);
  await page.goto(origin + "/map/");
  const marker = page.locator(".user-location-marker");
  await marker.press("Space");
  assert.ok(await page.locator(".leaflet-popup-content").isVisible());
});

test("keyboard map keeps the focused title when its cover fails after opening", async t => {
  const page = await openPage(t);
  const data = JSON.parse(await readFile(catalogueFile, "utf8"));
  const venue = data.facilities.find(item => item.id === poolId);
  const [section] = venue.sections;
  venue.sections = [section];
  const stem = dataHost + "data/thumbs/" + "f".repeat(64);
  data.cardThumbnails = Object.fromEntries(section.photos.map(photo => [photo.url, stem]));
  await page.route(dataHost + "data/releases/" + catalogue.release + "/catalog.v1.json",
    route => reply(route, { ...data, facilities: [venue] }));
  const { promise: waitForFocus, resolve: resume } = Promise.withResolvers();
  await page.route(stem + "-400.webp", async route => { await waitForFocus; await route.abort(); });
  await page.goto(origin + "/map/");
  await page.locator(".pool-marker").click();
  const cover = page.locator(".pool-popup-cover");
  const title = page.locator(".pool-popup-title");
  try {
    await cover.waitFor();
    await title.focus();
  } finally { resume(); }
  await cover.waitFor({ state: "detached" });
  assert.equal(await title.evaluate(node => node === document.activeElement), true);
});

async function favoritesPage(t) {
  const page = await openPage(t, { viewport: { width: 390, height: 592 } });
  const { facilities } = JSON.parse(await readFile(catalogueFile, "utf8"));
  const ids = facilities.slice(0, 7).map(f => f.id);
  await page.addInitScript(ids => localStorage.setItem("voltura-swim-favorites", JSON.stringify(ids)), ids);
  await openDirectory(page);
  await page.locator("#favorite-cards .favorite-grip").first().waitFor();
  return { page, ids };
}

test("pinned cards ignore modified arrow shortcuts", async t => {
  const { page, ids } = await favoritesPage(t);
  await page.locator("#favorite-cards .favorite-grip").first().press("Alt+ArrowDown");
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("voltura-swim-favorites"))), ids);
});

test("pinned cards keep the reordered keyboard grip on the screen", async t => {
  const { page, ids } = await favoritesPage(t);
  const grip = page.locator(`#favorite-cards [data-facility="${ids[0]}"] .favorite-grip`);
  await grip.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown");
  assert.equal(await grip.evaluate(el => el === document.activeElement), true);
  assert.equal(await grip.evaluate(el => el.getBoundingClientRect().bottom <= innerHeight && el.getBoundingClientRect().top >= 0), true);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("voltura-swim-favorites"))[4]), ids[0]);
});

test("pinned cards return keyboard focus to a visible heart after pinning from lower in the list", async t => {
  const { page } = await favoritesPage(t);
  const heart = page.locator("#filtered-cards .favorite-button").nth(9);
  const card = await heart.evaluate(el => el.closest("[data-facility]").dataset.facility);
  await heart.focus();
  await page.keyboard.press("Enter");
  const pinned = page.locator(`#favorite-cards [data-facility="${card}"] .favorite-button`);
  assert.equal(await pinned.evaluate(el => el === document.activeElement), true);
  assert.equal(await pinned.evaluate(el => el.getBoundingClientRect().top >= 0 && el.getBoundingClientRect().bottom <= innerHeight), true);
});

test("pinned cards keep focus when another tab removes the last favorite", async t => {
  const { page } = await favoritesPage(t);
  const other = await page.context().newPage();
  await other.goto(origin + "/?choose=1");
  await page.locator(".favorites-toggle").focus();
  await other.evaluate(() => localStorage.removeItem("voltura-swim-favorites"));
  await page.locator(".favorites").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => document.activeElement.id), "result-count");
});

test("results menu stays reachable on a narrower screen", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator("#more-results-toggle").click();
  const menu = page.locator("#more-results-menu");
  await menu.waitFor();
  await page.setViewportSize({ width: 350, height: 650 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  assert.equal(await menu.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return el.hidden ? document.activeElement.id === "more-results-toggle" :
      rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
  }), true);
});

test("results menu closes when the paging controls scroll out of sight", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator("#more-results-toggle").click();
  const menu = page.locator("#more-results-menu");
  await menu.waitFor();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(() => window.scrollY === 0);
  await menu.waitFor({ state: "hidden", timeout: 1500 });
  assert.equal(await page.locator("#more-results-toggle").getAttribute("aria-expanded"), "false");
});

test("correction dialog rejects links with user information before submission", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-action="suggest-correction"]').click();
  const url = page.locator('#pool-report [name="website"]');
  await url.fill("https://visitor@example.org/pool");
  assert.equal(await url.evaluate(el => el.checkValidity()), false);
  await url.fill("https://example.org/pools/@Stockholm");
  assert.equal(await url.evaluate(el => el.checkValidity()), true);
});

test("correction dialog announces a failed submission at the visible retry action", async t => {
  const page = await openPage(t, { viewport: { width: 350, height: 525 } });
  await page.context().route(reportUrl, route => reply(route, { ok: false }, 503));
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-action="suggest-correction"]').click();
  const form = page.locator("#pool-report");
  await form.locator("textarea").fill("Revised hours");
  await form.locator('[type="submit"]').press("Enter");
  await form.locator(".report-response[data-error]").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.matches(".report-response, #pool-report [type=submit]")), true);
  assert.equal(await form.locator("textarea").inputValue(), "Revised hours");
});

test("correction dialog returns to the trigger after a venue status refresh", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/bad/" + poolId + "/");
  const button = page.locator('[data-action="suggest-correction"]');
  await button.click();
  const original = await button.elementHandle();
  await page.context().setOffline(true);
  await page.waitForFunction(button => !button.isConnected, original);
  await page.keyboard.press("Escape");
  await page.locator("#pool-report").waitFor({ state: "hidden" });
  assert.equal(await button.evaluate(el => el === document.activeElement), true);
});

function offerInstallation() {
  const event = new Event("beforeinstallprompt", { cancelable: true });
  event.prompt = async () => { window.prompted = true; };
  window.dispatchEvent(event);
}

test("active settings refresh every radius option when distance units change", async t => {
  const page = await openPage(t, { permissions: ["geolocation"], geolocation: { latitude: 59.33, longitude: 18.06 } });
  await openDirectory(page);
  await page.locator('[data-action="filters"]').click();
  await page.locator('[data-action="near-me"]').click();
  const radius = page.locator('select[name="radius"]');
  await radius.selectOption("25");
  await page.locator('[data-action="settings"]').click();
  const units = page.locator('#dialog select[name="preference-units"]');
  await units.selectOption("imperial");
  assert.deepEqual(await radius.locator("option").allTextContents(), ["6 mi", "16 mi", "31 mi", "62 mi"]);
  assert.equal(await radius.inputValue(), "25");
  await units.selectOption("metric");
  assert.deepEqual(await radius.locator("option").allTextContents(), ["10 km", "25 km", "50 km", "100 km"]);
});

test("active settings pick up a newly available install prompt without reopening", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator('[data-action="settings"]').click();
  await page.locator("[data-install-settings] summary").click();
  await page.evaluate(offerInstallation);
  const install = page.locator('[data-action="native-install"]');
  assert.equal(await install.isVisible(), true);
  await install.click();
  assert.equal(await page.evaluate(() => window.prompted), true);
});

test("active settings discard an expired installation action after the manifest changes", async t => {
  const page = await openPage(t, { colorScheme: "light" });
  await openDirectory(page);
  await page.evaluate(offerInstallation);
  await page.locator('[data-action="settings"]').click();
  await page.locator("[data-install-settings] summary").click();
  const install = page.locator('[data-action="native-install"]');
  await install.waitFor();
  await page.locator('select[name="preference-mode"]').selectOption("dark");
  assert.equal(await install.isVisible(), false);
  assert.equal(await page.locator("[data-install-settings]").evaluate(el => el.open), true);
});

test("active settings return keyboard focus to the trigger after a network change", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const button = page.locator('[data-action="settings"]');
  await button.click();
  const original = await button.elementHandle();
  await page.context().setOffline(true);
  await page.waitForFunction(button => !button.isConnected, original);
  await page.keyboard.press("Escape");
  await page.locator("#dialog").waitFor({ state: "hidden" });
  assert.equal(await button.evaluate(el => el === document.activeElement), true);
});

test("restoring filters keeps the search when the planner date cannot be parsed", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  await page.clock.setFixedTime(new Date("2026-12-28T09:30:00Z"));
  await page.addInitScript(() => sessionStorage.setItem("voltura-swim-directory-filters", JSON.stringify({
    query: "Eriksdalsbadet", plan: { date: "2027-01-00", minute: 660 },
  })));
  await openDirectory(page);
  assert.equal(await page.locator("#query").inputValue(), poolName);
  assert.equal(await page.locator('[data-action="plan"]').getAttribute("aria-expanded"), "false");
});

test("paging options return to the opener after a favorites refresh", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const other = await page.context().newPage();
  await other.goto(origin + "/?choose=1");
  await page.locator("#more-results-toggle").click();
  await page.locator('#more-results-menu [role="menuitem"]').waitFor();
  await other.evaluate(id => localStorage.setItem("voltura-swim-favorites", JSON.stringify([id])), poolId);
  await page.locator(".favorites").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), "more-results-toggle");
});

test("paging options stay by their toggle while it is still on screen", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const toggle = page.locator("#more-results-toggle");
  await toggle.click();
  const menu = page.locator("#more-results-menu");
  await menu.waitFor();
  await page.evaluate(() => {
    const top = document.getElementById("more-results-toggle").getBoundingClientRect().top;
    scrollBy({ top: Math.max(-180, top - innerHeight + 92), behavior: "instant" });
    return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  const button = await toggle.boundingBox();
  const box = await menu.boundingBox();
  assert.ok(button && box && Math.min(Math.abs(box.y - button.y - button.height), Math.abs(button.y - box.y - box.height)) <= 10,
    JSON.stringify({ button, box }));
});

async function startPinDrag(t) {
  const { page, ids } = await favoritesPage(t);
  const grip = page.locator(`#favorite-cards [data-facility="${ids[0]}"] .favorite-grip`);
  await grip.focus();
  await grip.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
  const box = await grip.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  const row = await page.locator("#favorite-cards .card").first().boundingBox();
  return { page, ids, grip, x, y: y + row.height + 5 };
}

test("pin drag Escape restores focus as well as order", async t => {
  const { page, grip, ids, x, y } = await startPinDrag(t);
  await page.mouse.move(x, y);
  assert.ok(await page.locator(".favorite-drag-ghost").isVisible());
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.deepEqual(await page.locator("#favorite-cards > .card").evaluateAll(nodes => nodes.map(n => n.dataset.facility)), ids);
  assert.equal(await grip.evaluate(el => document.activeElement === el), true);
});

test("pin drag cannot be committed by arrow keys during a pointer gesture", async t => {
  const { page, ids } = await startPinDrag(t);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("voltura-swim-favorites"))), ids);
});

test("pin drag cancels if the release is outside after the last in-list move", async t => {
  const { page, ids, x, y } = await startPinDrag(t);
  await page.mouse.move(x, y);
  assert.ok(await page.locator(".favorite-drag-ghost").isVisible());
  await page.evaluate(() => window.dispatchEvent(new PointerEvent("pointerup", {
    pointerId: 1, pointerType: "mouse", clientX: -50, clientY: 0,
  })));
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("voltura-swim-favorites"))), ids);
});


test("pin drag takes its destination from the release and persists it", async t => {
  const { page, ids, x, y } = await startPinDrag(t);
  await page.mouse.move(x, y);
  await page.mouse.up();
  const expected = [ids[1], ids[0], ...ids.slice(2)];
  assert.deepEqual(await page.locator("#favorite-cards > .card").evaluateAll(nodes => nodes.map(n => n.dataset.facility)), expected);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("voltura-swim-favorites"))), expected);
});

async function changePinsInAnotherTab(page, key, value) {
  const other = await page.context().newPage();
  await other.goto(origin + "/?choose=1");
  await other.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, value]);
  await other.close();
}

test("refresh takes focus to the pinned toggle when a second tab collapses pinned cards", async t => {
  const { page } = await favoritesPage(t);
  await page.locator("#favorite-cards .favorite-grip").first().focus();
  await changePinsInAnotherTab(page, "voltura-swim-favorites-collapsed", true);
  await page.locator("#favorite-cards").waitFor({ state: "hidden" });
  assert.equal(await page.locator(".favorites-toggle").evaluate(n => n === document.activeElement), true);
});

async function amenityOverflowPage(t) {
  const page = await openPage(t, { viewport: { width: 350, height: 650 } });
  await openDirectory(page);
  await page.locator("#query").fill(poolName);
  const more = page.locator(`#filtered-cards [data-facility="${poolId}"] .more-features`);
  await more.waitFor();
  await more.focus();
  return { page, more };
}

test("refresh preserves the amenity overflow button when features still overflow", async t => {
  const { page, more } = await amenityOverflowPage(t);
  await changePinsInAnotherTab(page, "voltura-swim-favorites", ["abborrtrask-utebad"]);
  await page.locator(".favorites").waitFor();
  await more.waitFor();
  assert.equal(await more.evaluate(n => n === document.activeElement), true);
});

test("refresh preserves the first newly revealed feature in expanded amenities", async t => {
  const { page, more } = await amenityOverflowPage(t);
  await more.press("Enter");
  const target = page.locator("#filtered-cards [data-pill]:focus");
  const text = await target.innerText();
  await changePinsInAnotherTab(page, "voltura-swim-favorites", ["abborrtrask-utebad"]);
  await page.locator(".favorites").waitFor();
  assert.equal(await target.count(), 1);
  assert.equal(await target.innerText(), text);
});

test("paging option keys stay in the open menu instead of scrolling away", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator("#more-results-toggle").click();
  const menu = page.locator("#more-results-menu");
  await menu.waitFor();
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press("Home");
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  assert.equal(await menu.isVisible(), true);
  assert.equal(await page.evaluate(() => scrollY), y);
});

test("touch paging keeps the first result after Show all visible and focused", async t => {
  const page = await openPage(t, { ...devices["iPhone 13"] });
  await openDirectory(page);
  const cards = page.locator("#filtered-cards > .card");
  const first = await cards.count();
  await page.locator("#more-results-toggle").tap();
  await page.locator('#more-results-menu [role="menuitem"]').tap();
  const target = cards.nth(first).locator("h2 a");
  await target.waitFor();
  assert.equal(await target.evaluate(n => n === document.activeElement), true);
  assert.equal(await target.evaluate(n => n.getBoundingClientRect().top >= 0 && n.getBoundingClientRect().bottom <= innerHeight), true);
});

test("amenity overflow hands focus to the revealed feature when the row widens", async t => {
  const page = await openPage(t, { viewport: { width: 320, height: 660 } });
  await serveSearchFixture(page, section => {
    for (const key of Object.keys(section.amenities)) section.amenities[key] = { available: key === "accessible" || key === "divingTower" };
  });
  await openDirectory(page);
  const option = page.locator("#filtered-cards .card-features").first();
  const more = option.locator(".more-features");
  await more.waitFor();
  await more.focus();
  const id = await more.evaluate(n => n.closest("[data-facility]").dataset.facility);
  const firstHidden = await option.locator("[data-pill][hidden]").first().textContent();
  await page.setViewportSize({ width: 1400, height: 900 });
  const row = page.locator(`#filtered-cards [data-facility="${id}"] .card-features`);
  await row.locator(".more-features").waitFor({ state: "hidden" });
  assert.equal(await row.locator("[data-pill]:focus").count(), 1);
  assert.equal(await row.locator("[data-pill]:focus").textContent(), firstHidden);
  await page.setViewportSize({ width: 320, height: 660 });
  await more.waitFor();
  assert.equal(await more.evaluate(n => n === document.activeElement), true);
});

test("country location releases the button when permission is withdrawn before any position arrives", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  await page.addInitScript(holdLocation);
  await page.goto(origin + "/?choose=1");
  await page.locator("#suggest-market").click();
  await page.waitForFunction(() => window.returnPosition);
  await page.evaluate(() => window.denyPosition());
  await page.locator('#suggest-market[aria-disabled=false]').waitFor({ timeout: 2000 });
  assert.match(await page.locator("#market-status").textContent(), /unavailable/i);
  await page.evaluate(() => window.returnPosition());
  await page.waitForLoadState("networkidle");
  assert.equal(new URL(page.url()).searchParams.get("choose"), "1");
});

test("country location discards refinement after permission is withdrawn", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  await page.addInitScript(holdLocation);
  await page.goto(origin + "/?choose=1");
  await page.evaluate(() => {
    Geolocation.prototype.getCurrentPosition = success => {
      success({ coords: { latitude: 59.33, longitude: 18.06, accuracy: 600_000 }, timestamp: Date.now() });
    };
    Geolocation.prototype.watchPosition = success => {
      window.improve = () => success({ coords: { latitude: 59.33, longitude: 18.06, accuracy: 3 }, timestamp: Date.now() });
      return 4;
    };
    Geolocation.prototype.clearWatch = id => { window.stopped = id; };
  });
  await page.locator("#suggest-market").click();
  await page.waitForFunction(() => window.improve);
  await page.evaluate(() => { window.denyPosition(); window.improve(); });
  await page.waitForLoadState("networkidle");
  assert.equal(new URL(page.url()).searchParams.get("choose"), "1");
  assert.equal(await page.evaluate(() => window.stopped), 4);
  assert.match(await page.locator("#market-status").textContent(), /unavailable/i);
  assert.equal(await page.locator("#suggest-market").getAttribute("aria-disabled"), "false");
});


test("rating feedback distinguishes an unreadable total from no votes and recovers after a vote", async t => {
  const page = await openPage(t);
  await page.context().route(ratingsUrl, route => route.request().method() === "GET"
    ? reply(route, { ratings: { [poolId]: { count: 2, average: "missing" } } })
    : reply(route, { count: 3, average: 4 }));
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator(".rating-trigger").click();
  const summary = page.locator(".rating-summary");
  await summary.filter({ hasText: /\S/u }).waitFor();
  assert.match(await summary.textContent(), /unavailable/i);
  await page.locator('[data-rating="4"]').click();
  await summary.filter({ hasText: "4/5 · Votes: 3" }).waitFor();
});

test("rating feedback does not keep an invalidated total when the other tab's refresh fails", async t => {
  const page = await openPage(t);
  let available = true;
  await page.context().route(ratingsUrl, route => available
    ? reply(route, { ratings: { [poolId]: { count: 1, average: 1 } } })
    : reply(route, {}, 503));
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator(".rating-trigger.rated").click();
  const other = await page.context().newPage();
  await other.goto(origin + "/manifest.webmanifest");
  available = false;
  const refreshed = page.waitForResponse(r => r.url() === ratingsUrl && r.status() === 503);
  await other.evaluate(id => {
    localStorage.setItem("voltura-swim-rating-voter", "d".repeat(64));
    localStorage.setItem("voltura-swim-rating:" + id, "5");
  }, poolId);
  await refreshed;
  await page.locator('[data-rating="5"][aria-pressed=true]').waitFor();
  await page.waitForLoadState("networkidle");
  assert.match(await page.locator(".rating-summary").textContent(), /unavailable/i);
  assert.equal(await page.locator(".rating-trigger.rated").count(), 0);
});


const danishRelease = { skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS?.split(",").includes("dk") };
async function openDanishGuide(t, path, time = "2026-12-31T23:00:00Z") {
  const page = await openPage(t);
  await page.clock.setFixedTime(new Date(time));
  const seed = JSON.parse(await readFile(new URL("public/pilots/dk/catalog.v1.json", root), "utf8"));
  const release = seed.generatedAt.replace(/[-:.]/gu, "");
  await page.route(dataHost + "data/dk/current.v1.json",
    route => reply(route, { version: 1, release, generatedAt: seed.generatedAt, publishedAt: seed.generatedAt }));
  await page.route(dataHost + "data/dk/releases/" + release + "/catalog.v1.json", route => reply(route, seed));
  const response = await page.goto(origin + "/dk/" + path);
  assert.equal(response.status(), 200);
  await page.waitForLoadState("networkidle");
  return page;
}

test("Danish regions retain links to both parts of the merged region", danishRelease, async t => {
  const page = await openDanishGuide(t, "da/regions/084/?sort=count&listed=1");
  const url = new URL(page.url());
  assert.equal(url.pathname, "/dk/da/regions/086/");
  assert.equal(url.searchParams.get("sort"), "count");
  assert.equal(url.searchParams.get("listed"), "1");
  assert.match(await page.locator("main h1").textContent(), /Region Østdanmark/u);
  for (const id of ["101", "265"]) assert.equal(await page.locator('.coverage-list a[href$="/municipalities/' + id + '/"]').count(), 1);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://swim.voltura.se/dk/da/regions/086/");
});

test("Danish spa bookmarks retain their scope after the region changes", danishRelease, async t => {
  const page = await openDanishGuide(t, "spas/085/?sort=name");
  assert.equal(new URL(page.url()).pathname, "/dk/spas/086/");
  assert.match(await page.locator("main h1").textContent(), /Region Østdanmark/u);
  assert.equal(await page.locator(".guide-directory .card").count() > 0, true);
  assert.equal(await page.locator('.spa-header-nav a[href$="/regions/086/"]').count(), 1);
});

test("Danish directory filters retain regional scope across the January cutover", danishRelease, async t => {
  const page = await openDanishGuide(t, "?county=085&browseArea=1");
  assert.equal(new URL(page.url()).searchParams.get("county"), "086");
  assert.match(await page.locator("#county-value").textContent(), /Region Østdanmark/u);
  await page.clock.setFixedTime(new Date("2026-12-31T22:59:59Z"));
  await page.goto(origin + "/dk/?county=085&browseArea=1");
  await page.locator("#filtered-cards .card").first().waitFor();
  assert.equal(new URL(page.url()).searchParams.get("county"), "085");
  assert.match(await page.locator("#county-value").textContent(), /Region Sjælland/u);
});


test("Danish regions update a spa guide kept open across midnight without losing its view", danishRelease, async t => {
  const page = await openDanishGuide(t, "da/spas/084/?sort=name", "2026-12-31T22:59:59Z");
  assert.match(await page.locator("main h1").textContent(), /Region Hovedstaden/u);
  await page.clock.setFixedTime(new Date("2026-12-31T23:00:02Z"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.waitForLoadState("networkidle");
  assert.equal(new URL(page.url()).pathname, "/dk/da/spas/086/");
  assert.equal(new URL(page.url()).searchParams.get("sort"), "name");
  assert.match(await page.locator("main h1").textContent(), /Region Østdanmark/u);
  assert.equal(await page.locator('.spa-header-nav a[href$="/regions/086/"]').count(), 1);
  assert.equal(await page.locator(".guide-directory .card").count() > 0, true);
});

async function changingCoverage(t, path, reduce = data => data.facilities) {
  const page = await openPage(t, { locale: "en-US" });
  const seed = JSON.parse(await readFile(catalogueFile, "utf8"));
  let pointer = catalogue;
  const url = id => dataHost + "data/releases/" + id + "/catalog.v1.json";
  await page.route(dataHost + "data/current.v1.json", route => reply(route, pointer));
  await page.route(url(catalogue.release), route => reply(route, { ...seed, facilities: reduce(seed) }));
  await page.goto(origin + path);
  await page.waitForFunction(() => document.getElementById("catalogue-age")?.textContent);
  return { page, publish: async select => {
    const before = await page.locator("#catalogue-age").textContent();
    const generatedAt = new Date(Date.parse(pointer.generatedAt) + 60_000).toISOString();
    pointer = { ...pointer, generatedAt, publishedAt: generatedAt, release: generatedAt.replace(/[-:.]/gu, "") };
    await page.route(url(pointer.release), route => reply(route, { ...seed, generatedAt, facilities: select(seed) }));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForFunction(value => document.getElementById("catalogue-age").textContent !== value, before);
  } };
}

const withoutGotland = data => data.facilities.filter(item => !item.municipalityCode?.startsWith("09"));

test("coverage updates the set of linked counties while the map is open", async t => {
  const { page, publish } = await changingCoverage(t, "/counties/?view=map&listed=1", withoutGotland);
  const links = page.locator(".county-map [data-county-code]");
  const gotland = page.locator('.county-map [data-county-code="09"]');
  assert.equal(await gotland.count(), 0);
  await links.first().focus();
  const focusedCode = await page.evaluate(() => document.activeElement.dataset.countyCode);
  await publish(data => data.facilities);
  assert.equal(await gotland.count(), 1);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.countyCode), focusedCode);
  await gotland.focus();
  await publish(withoutGotland);
  assert.equal(await gotland.count(), 0);
  assert.equal(await page.locator('[data-action="coverage-listed"]:focus').count(), 1);
});

test("coverage updates the listed-only switch when the last unlisted county appears", async t => {
  const { page, publish } = await changingCoverage(t, "/counties/?view=map", withoutGotland);
  const button = page.locator('[data-action="coverage-listed"]');
  await button.focus();
  await publish(data => data.facilities);
  assert.equal(await button.count(), 0);
  assert.equal(await page.locator(".county-switch a[aria-current]:focus").count(), 1);
  await publish(withoutGotland);
  await button.waitFor();
});

test("coverage keeps the municipality legend focused instead of its duplicate map shape", async t => {
  const { page, publish } = await changingCoverage(t, "/counties/01/?view=map");
  const entry = page.locator('.municipality-legend [data-municipality="0180"]');
  await entry.focus();
  await publish(withoutGotland);
  assert.equal(await entry.evaluate(link => link === document.activeElement), true);
});

test("coverage keeps the heading focused across a fresh count and a keyboard return to the top", async t => {
  const { page, publish } = await changingCoverage(t, "/counties/01/");
  const heading = page.locator("#directory-heading");
  await heading.focus();
  await publish(withoutGotland);
  assert.equal(await heading.evaluate(item => item === document.activeElement), true);
});

test("a delayed tooltip respects Escape and a pointer leaving before it opens", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const control = page.locator('.topbar [data-action="language"]');
  const box = page.getByRole("tooltip");
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await control.dispatchEvent("pointerover", { pointerType: "mouse" });
  await page.keyboard.press("Escape");
  await page.clock.runFor(360);
  const afterEscape = await box.count();
  await page.keyboard.press("Escape");
  await control.dispatchEvent("pointerover", { pointerType: "mouse" });
  await page.clock.runFor(300);
  await control.dispatchEvent("pointerout", { pointerType: "mouse" });
  await page.clock.runFor(60);
  assert.deepEqual({ afterEscape, afterLeave: await box.count() }, { afterEscape: 0, afterLeave: 0 });
});

test("a delayed tooltip checks refreshed or removed text and preserves existing descriptions", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const control = page.locator('.topbar [data-action="language"]');
  const box = page.getByRole("tooltip");
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await control.evaluate(el => el.setAttribute("aria-describedby", "existing"));
  await control.dispatchEvent("pointerover", { pointerType: "mouse" });
  await control.evaluate(el => { el.title = "Updated label"; });
  await page.clock.runFor(360);
  const refreshed = await box.allTextContents();
  assert.equal(await control.getAttribute("aria-describedby"), "existing app-tooltip");
  await page.keyboard.press("Escape");
  assert.equal(await control.getAttribute("aria-describedby"), "existing");
  await control.dispatchEvent("pointerover", { pointerType: "mouse" });
  await control.evaluate(el => {
    el.removeAttribute("title");
    el.removeAttribute("data-tooltip");
  });
  await page.clock.runFor(360);
  assert.deepEqual({ refreshed, cleared: await box.allTextContents() }, { refreshed: ["Updated label"], cleared: [] });
  assert.equal(await control.getAttribute("aria-describedby"), "existing");
});

test("a catalogue coordinate correction keeps the only result in the map", async t => {
  const singleVenue = location => data => {
    const venue = data.facilities.find(item => item.id === poolId);
    return [{ ...venue, sections: [{ ...venue.sections[0], location }] }];
  };
  const { page, publish } = await changingCoverage(t, "/map/", singleVenue([59.31, 18.07]));
  const marker = page.locator(".pool-marker");
  await marker.waitFor();
  const placement = () => marker.evaluate(node => {
    const pin = node.getBoundingClientRect();
    const map = node.closest(".leaflet-container").getBoundingClientRect();
    return pin.bottom > map.top && pin.top < map.bottom && pin.right > map.left && pin.left < map.right;
  });
  assert.equal(await placement(), true);
  await publish(singleVenue([59.48, 18.26]));
  assert.equal(await placement(), true);
});

test("a late map location result leaves keyboard focus in the search box", async t => {
  const page = await openPage(t);
  await page.addInitScript(holdLocation);
  await serveSearchFixture(page);
  await page.goto(origin + "/map/");
  const button = page.locator(".map-location-toggle");
  const field = page.locator("#query");
  await button.press("Enter");
  await page.waitForFunction(() => window.returnPosition);
  await field.focus();
  await page.evaluate(() => window.returnPosition());
  await page.locator(".user-location-marker").waitFor();
  assert.ok(await field.evaluate(el => document.activeElement === el));
});

test("the first viewed language keeps corrected booking labels offline without caching every language", async t => {
  const page = await openPage(t, { serviceWorkers: "allow", locale: "de-DE" });
  await page.addInitScript(() => localStorage.setItem("voltura-swim-settings", JSON.stringify({ language: "de" })));
  await page.route("**/source-text/de.v1.json", route => reply(route, {
    version: 1, locale: "de", texts: { "Badentré och poolregler": "Badezimmer und Pool Regeln" },
  }));
  await page.goto(origin + "/bad/toftagarden-pool/", { waitUntil: "domcontentloaded" });
  const corrected = page.getByText("Eintritt und Baderegeln", { exact: true }).first();
  await corrected.waitFor({ state: "attached" });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
  await page.evaluate(async () => {
    const limit = performance.now() + 5000;
    while (performance.now() < limit) {
      for (const name of await caches.keys()) {
        if ((await (await caches.open(name)).keys()).some(r => r.url.includes("/assets/label-de-"))) return;
      }
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  });
  const assets = await page.evaluate(async () => {
    const requests = await Promise.all((await caches.keys()).map(async name => (await caches.open(name)).keys()));
    return requests.flat().filter(r => r.url.includes("/assets/label-")).map(r => r.url);
  });
  assert.equal(assets.length, 1);
  await page.context().setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await corrected.waitFor({ state: "attached" });
});

test("expanded Dutch amenity labels stay inside a phone card", async t => {
  const page = await openPage(t, { locale: "nl-NL", viewport: { width: 320, height: 660 } });
  await serveSearchFixture(page, section => {
    section.amenities.accessible = { available: true };
  });
  await openDirectory(page);
  const row = page.locator("#filtered-cards .card-features").first();
  await row.locator(".more-features").click();
  await row.getByText("Toegankelijkheidsvoorzieningen", { exact: true }).waitFor();
  assert.ok(await row.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
  assert.ok(await row.evaluate(node => [...node.children].every(child =>
    child.hidden || child.getBoundingClientRect().right <= node.getBoundingClientRect().right + 1)));
});

test("the Swedish footer follows the published alternate with the search intact", {
  skip: !process.env.VITE_SWIM_PUBLISHED_MARKETS,
}, async t => {
  const page = await openPage(t);
  await page.goto(origin + "/se/?county=01");
  await page.locator("#filtered-cards .card").first().waitFor();
  const swedish = page.locator('footer a[hreflang="sv"]');
  const alternate = await page.locator('head link[hreflang="sv"]').getAttribute("href");
  assert.equal(new URL(await swedish.getAttribute("href"), origin).pathname, new URL(alternate).pathname);
  await swedish.click();
  await page.waitForURL(url => url.pathname === "/sv/");
  assert.equal(new URL(page.url()).searchParams.get("county"), "01");
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 0);
});

test("localized Swedish maps have a different page title from the list", async t => {
  const page = await openPage(t, { locale: "de-DE" });
  await openDirectory(page);
  const before = await page.title();
  const map = page.locator('button[data-view="map"]').first();
  const label = (await map.innerText()).trim();
  assert.ok(label);
  await map.click();
  assert.notEqual(await page.title(), before);
  assert.ok((await page.title()).includes(label));
  assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"), await page.title());
});

test("the image credits page identifies itself in the shared preview", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/arms/credits.html");
  await page.locator("#arms-credits").waitFor();
  assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"), await page.title());
  assert.match(await page.locator('meta[name=description]').getAttribute("content"), /credits/iu);
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 1);
});


test("changing language from the footer follows the current map instead of the previous directory", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator('button[data-view="map"]').first().click();
  await page.waitForURL(url => url.pathname === "/map/");
  const switcher = page.locator('footer a[hreflang="sv"]');
  assert.equal(await switcher.getAttribute("href"), "/sv/map/");
  await switcher.click();
  await page.locator(".map-surface").waitFor();
  assert.equal(new URL(page.url()).pathname, "/sv/map/");
});

test("spa footer preserves the latest sort and map choice when switching to Swedish", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/spas/");
  await page.locator('select[name="guide-sort"]').selectOption("popular");
  await page.locator('button[data-view="map"]').first().click();
  await page.waitForURL(url => url.searchParams.get("view") === "map");
  const target = new URL(await page.locator('footer a[hreflang="sv"]').getAttribute("href"), origin);
  assert.equal(target.searchParams.get("sort"), "popular");
  assert.equal(target.searchParams.get("view"), "map");
});

test("coverage footer retains the updated list of municipalities with pools", async t => {
  const page = await openPage(t);
  await page.goto(origin + "/counties/01/");
  await page.locator('[data-action="coverage-listed"]').click();
  assert.equal(new URL(page.url()).searchParams.get("listed"), "1");
  const target = new URL(await page.locator('footer a[hreflang="sv"]').getAttribute("href"), origin);
  assert.equal(target.searchParams.get("listed"), "1");
});

async function startReplay(page) {
  await page.locator('[data-action="settings"]').click();
  await page.locator('[data-action="replay-tour"]').click();
  await page.locator(".welcome-tour[open] [data-tour=next]").waitFor();
}

test("replay tour leaves highlighted controls visible in portrait and landscape", async t => {
  const page = await openPage(t, { locale: "de-DE", viewport: { width: 320, height: 568 } });
  await openDirectory(page);
  await startReplay(page);
  const next = page.locator("[data-tour=next]");
  for (let step = 0; step < 6; step++) {
    if (step === 4) await page.setViewportSize({ width: 568, height: 320 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const { visible, overlap, fits } = await page.locator(".welcome-tour").evaluate(dialog => {
      const spot = dialog.querySelector(".tour-spotlight").getBoundingClientRect();
      const panel = dialog.getBoundingClientRect();
      return {
        visible: spot.width > 0 && spot.height > 0 && spot.top >= 0 && spot.bottom <= innerHeight,
        overlap: Math.min(panel.bottom, spot.bottom) - Math.max(panel.top, spot.top),
        fits: panel.top >= 0 && panel.bottom <= innerHeight,
      };
    });
    assert.ok(visible && fits && overlap <= 0, "Tour obscures step " + (step + 1));
    await next.click();
  }
  await page.locator(".tour-demo-row").first().waitFor();
  await next.click();
  assert.equal(await page.locator('[data-action="settings"]:focus').count(), 1);
});

test("replay tour becomes available if the directory finishes loading inside settings", async t => {
  const page = await openPage(t);
  const ready = Promise.withResolvers();
  await page.route(dataHost + "data/current.v1.json", async route => {
    await ready.promise;
    await reply(route, catalogue);
  });
  await page.goto(process.env.SWIM_HOSTED_SWEDEN === "1" ? origin + "/se/" : origin, { waitUntil: "domcontentloaded" });
  await page.locator('[data-action="settings"]').click();
  const control = page.locator('[name="preference-units"]');
  await control.focus();
  const replay = page.locator('[data-action="replay-tour"]');
  assert.equal(await replay.isVisible(), false);
  ready.resolve();
  await page.locator("#filtered-cards .card").first().waitFor();
  assert.equal(await replay.isVisible(), true);
  assert.equal(await control.evaluate(node => node === document.activeElement), true);
});

test("browser Back during the tour restores the directory card and its keyboard focus", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const first = page.locator("#filtered-cards .card h2 a").first();
  const name = await first.innerText();
  await first.click();
  await page.locator(".detail-tabs").waitFor();
  await startReplay(page);
  await page.goBack();
  await page.locator(".welcome-tour").waitFor({ state: "detached" });
  await first.waitFor();
  assert.equal(await first.innerText(), name);
  assert.equal(await first.evaluate(el => el === document.activeElement), true);
});

test("closing and reopening settings cancels a delayed tour replay", async t => {
  const page = await openPage(t);
  const started = Promise.withResolvers(), proceed = Promise.withResolvers();
  await page.route("**/assets/welcome-tour-*.js", async route => {
    started.resolve();
    await proceed.promise;
    await route.continue();
  });
  await openDirectory(page);
  const settings = page.locator('[data-action="settings"]');
  await settings.click();
  const script = page.waitForResponse(/\/assets\/welcome-tour-.*\.js$/u);
  await page.locator('[data-action="replay-tour"]').click();
  await started.promise;
  await page.keyboard.press("Escape");
  await page.locator("#dialog").waitFor({ state: "hidden" });
  await settings.click();
  proceed.resolve();
  await (await script).finished();
  await page.waitForLoadState("networkidle");
  assert.equal(await page.locator(".welcome-tour[open]").count(), 0);
  assert.equal(await page.locator("#dialog[open]").count(), 1);
  await page.locator('[data-action="replay-tour"]').click();
  await page.locator(".welcome-tour[open]").waitFor();
});

function galleryPhoto(name, overrides = {}) {
  return { url: "https://gallery.example/" + name + ".gif", caption: name,
    source: "https://gallery.example/source", cover: false, ...overrides };
}

async function openChangingGallery(page, first, next) {
  const section = await serveSearchFixture(page, section => { section.photos = first; });
  const image = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
  await page.route("https://gallery.example/**", route => route.fulfill({ contentType: "image/gif", body: image }));
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-tab="photos"]').click();
  await page.locator('[data-photo="0"]').waitFor();
  return async () => {
    const data = JSON.parse(await readFile(catalogueFile, "utf8"));
    const venue = data.facilities.find(facility => facility.id === poolId);
    data.facilities = [{ ...venue, name: "Updated gallery", sections: [{ ...section, photos: next }] }];
    data.generatedAt = new Date(Date.parse(catalogue.generatedAt) + 60_000).toISOString();
    const pointer = { ...catalogue, release: data.generatedAt.replace(/[-:.]/gu, ""),
      generatedAt: data.generatedAt, publishedAt: data.generatedAt };
    await page.route(dataHost + "data/current.v1.json", route => reply(route, pointer));
    await page.route(dataHost + "data/releases/" + pointer.release + "/catalog.v1.json", route => reply(route, data));
    await page.evaluate(() => dispatchEvent(new Event("online")));
    await page.locator(".detail h1").filter({ hasText: "Updated gallery" }).waitFor();
  };
}

test("photo credits and licence in the open viewer follow a corrected image record", async t => {
  const page = await openPage(t);
  const old = galleryPhoto("pool"), licence = "https://creativecommons.org/licenses/by-sa/3.0/";
  const newPhoto = { ...old, publisher: "Archive", credit: "Artist & Co", caption: "New caption",
    source: "https://gallery.example/archive", license: { url: licence, name: "CC BY-SA 3.0" } };
  const refresh = await openChangingGallery(page, [old], [newPhoto]);
  await page.locator('[data-photo="0"]').click();
  await page.locator('[data-action="photo-fullscreen"]').click();
  await refresh();
  assert.equal(await page.locator(".photo-license").getAttribute("href"), licence);
  assert.equal(await page.locator(".photo-credit").getAttribute("href"), newPhoto.source);
  assert.match(await page.locator(".photo-credit").textContent(), /Artist & Co · Archive/u);
  assert.match(await page.locator(".photo-grid figcaption").first().textContent(), /Artist & Co · Archive/u);
  assert.equal(await page.locator(".photo-credit").isVisible(), true);
  assert.equal(await page.locator(".photo-stage img").getAttribute("alt"), newPhoto.caption);
});

test("photo viewer navigation includes additions and follows a moved image after gallery refresh", async t => {
  const page = await openPage(t);
  const first = galleryPhoto("first"), last = galleryPhoto("last");
  const refresh = await openChangingGallery(page, [first], [last, first]);
  await page.locator('[data-photo="0"]').click();
  await refresh();
  const status = page.locator(".photo-nav [role=status]");
  assert.equal(await status.isVisible(), true);
  assert.equal(await status.textContent(), "2 / 2");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator(".photo-stage img").getAttribute("src"), last.url);
});

test("gallery refresh removes withdrawn images from navigation and leaves one-photo controls usable", async t => {
  const page = await openPage(t);
  const item = galleryPhoto("kept");
  const refresh = await openChangingGallery(page, [galleryPhoto("removed"), item], [item]);
  await page.locator('[data-photo="0"]').click();
  await page.locator('[data-action="photo-next"]').click();
  await refresh();
  assert.equal(await page.locator(".photo-nav").isVisible(), false);
  assert.equal(await page.locator('#dialog [data-action="photo-fullscreen"]:focus').count(), 1);
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator(".photo-stage img").getAttribute("src"), item.url);
});

test("withdrawing an open image closes the photo viewer and returns to a remaining photo", async t => {
  const page = await openPage(t);
  const kept = galleryPhoto("kept");
  const refresh = await openChangingGallery(page, [kept, galleryPhoto("withdrawn")], [kept]);
  await page.locator('[data-photo="1"]').click();
  await refresh();
  assert.equal(await page.locator("#dialog[open]").count(), 0);
  await page.locator('[data-photo="0"]:focus').waitFor();
});

test("photo grid keeps the same image focused after the operator reorders photos", async t => {
  const page = await openPage(t);
  const old = galleryPhoto("old"), added = galleryPhoto("added");
  const refresh = await openChangingGallery(page, [old], [added, old]);
  await page.locator('[data-photo="0"]').focus();
  await refresh();
  assert.equal(await page.locator("button.photo:focus img").getAttribute("src"), old.url);
});

test("closing the photo viewer after gallery refresh returns to the original image button", async t => {
  const page = await openPage(t);
  const old = galleryPhoto("old");
  const refresh = await openChangingGallery(page, [old, galleryPhoto("last")], [galleryPhoto("added"), old]);
  await page.locator('[data-photo="0"]').click();
  await refresh();
  await page.keyboard.press("Escape");
  await page.locator("#dialog").waitFor({ state: "hidden" });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  assert.equal(await page.locator('[data-photo="1"]:focus').count(), 1);
});

test("missing-pool report restores its footer button after an offline refresh", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const trigger = page.locator('footer [data-action="report"]');
  await trigger.click();
  const original = await trigger.elementHandle();
  await page.context().setOffline(true);
  await page.waitForFunction(button => !button.isConnected, original);
  await page.keyboard.press("Escape");
  await page.locator("#pool-report").waitFor({ state: "hidden" });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await trigger.evaluate(button => button === document.activeElement), true);
});

test("report websites reject invalid host labels before a failed delivery attempt", async t => {
  const page = await openPage(t);
  const reports = [];
  await page.context().route(reportUrl, route => {
    reports.push(route.request().postDataJSON());
    return reply(route, { ok: true });
  });
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-action="suggest-correction"]').click();
  const form = page.locator("#pool-report");
  const field = form.locator('[name="website"]');
  await form.locator("textarea").fill("Revised hours");
  for (const value of ["https://bad..example.org/", "https://pool_bad.example.org/", "https://-pool.example.org/"]) {
    await field.fill(value);
    assert.equal(await field.evaluate(node => node.checkValidity()), false, value);
  }
  for (const value of ["", "http://example.org:9000/", "https://pool.example.org./", "https://[::1]/", "https://bad-hus.example.org/@pool",
    "HTTPS://ÖREBRO.example.org/Örebro"]) {
    await field.fill(value);
    assert.equal(await field.evaluate(node => node.checkValidity()), true, value);
  }
  await form.locator('[type="submit"]').click();
  await form.locator(".report-response:not([hidden])").waitFor();
  assert.equal(reports.length, 1);
  assert.equal(reports[0].website, new URL("https://örebro.example.org/Örebro").href);
});

test("report websites never silently reinterpret a missing host as the first path segment", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator('footer [data-action="report"]').click();
  const field = page.locator('#pool-report [name="website"]');
  await field.fill("https:///pool");
  assert.equal(await field.evaluate(node => node.checkValidity()), false);
  await field.fill("https://example.org/pool");
  assert.equal(await field.evaluate(node => node.checkValidity()), true);
});

test("a retired entrance cannot hide another swim when the visitor opens a saved plan", async t => {
  const page = await openPage(t);
  await page.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  await serveSearchFixture(page);
  await page.goto(origin + "/bad/" + poolId + "/?area=old-entrance&when=2026-12-07T12%3A15&duration=60");
  const plan = page.locator(".planned-summary");
  await plan.waitFor();
  assert.match(await plan.innerText(), /Public swimming.*11:17–16:40/u);
});

test("sharing a saved plan drops a withdrawn area but preserves working entrances and visit details", async t => {
  const page = await openPage(t);
  await page.addInitScript(() => Object.defineProperty(navigator, "share", {
    value: async data => sessionStorage.setItem("shared", data.url),
  }));
  await page.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  const section = await serveSearchFixture(page);
  for (const area of [section.id, "old-entrance"]) {
    const url = new URL("/bad/" + poolId + "/?when=2026-12-07T12%3A15&duration=60#notices", origin);
    url.searchParams.set("area", area);
    await page.goto(url.href);
    await page.locator(".planned-summary").waitFor();
    await page.locator('[data-action="share"]').click();
    const shared = new URL(await page.evaluate(() => sessionStorage.getItem("shared")));
    assert.equal(shared.searchParams.get("area"), area === section.id ? area : null);
    assert.equal(shared.searchParams.get("when"), "2026-12-07T12:15");
    assert.equal(shared.searchParams.get("duration"), "60");
    assert.equal(shared.hash, "#notices");
  }
});

async function nearClosing(t) {
  const page = await openPage(t);
  await page.clock.setFixedTime(new Date("2026-12-07T15:35:00Z"));
  await serveSearchFixture(page);
  await openDirectory(page);
  await page.locator("#filtered-cards .badge.open").first().waitFor();
  return page;
}

test("a foreground directory rechecks closing times even when the pointer stays unchanged", async t => {
  const page = await nearClosing(t);
  const search = page.locator("#query");
  await search.fill(poolName);
  await page.clock.setFixedTime(new Date("2026-12-07T15:41:00Z"));
  const current = page.waitForResponse(dataHost + "data/current.v1.json");
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await current;
  assert.equal(await page.locator("#filtered-cards .badge.open").count(), 0);
  assert.equal(await page.locator("#filtered-cards .card").count(), 1);
  assert.equal(await search.inputValue(), poolName);
  assert.equal(await search.evaluate(element => element === document.activeElement), true);
});

test("a page restored from browser history cannot show an expired open-now match", async t => {
  const page = await nearClosing(t);
  await page.locator('[data-action="open-filter"]').click();
  assert.equal(await page.locator("#filtered-cards .card").count(), 1);
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));
  await page.clock.setFixedTime(new Date("2026-12-07T15:41:00Z"));
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  assert.equal(await page.locator("#filtered-cards .card").count(), 0);
  assert.equal(await page.locator('[data-action="open-filter"]').getAttribute("aria-pressed"), "true");
});

test("a foreground planner rolls over at Stockholm midnight even without a new catalogue", async t => {
  const page = await openPage(t);
  await page.clock.setFixedTime(new Date("2026-12-07T22:10:00Z"));
  await serveSearchFixture(page);
  await openDirectory(page);
  const plan = page.locator('[data-action="plan"]');
  await plan.click();
  const day = page.locator('[name="plan-date"]');
  assert.equal(await day.inputValue(), "2026-12-07");
  await page.clock.setFixedTime(new Date("2026-12-07T23:10:00Z"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  assert.equal(await plan.getAttribute("aria-expanded"), "false");
  await plan.click();
  assert.equal(await day.inputValue(), "2026-12-08");
  assert.equal(await day.locator("option").first().getAttribute("value"), "2026-12-08");
});

test("an inline facility map updates the header when the swimming session ends", async t => {
  const page = await openPage(t);
  await page.clock.install({ time: new Date("2026-12-07T15:39:20Z") });
  await serveSearchFixture(page);
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-tab="map"]').click();
  await page.locator("#detail-map .leaflet-container").waitFor();
  const badge = page.locator(".detail-action .badge.open");
  assert.equal(await badge.count(), 1);
  await page.clock.fastForward(61_000);
  assert.equal(await badge.count(), 0);
  await page.locator("#detail-map .leaflet-container").waitFor();
});

test("a fullscreen facility map keeps focus and shows the latest opening on exit", async t => {
  const page = await openPage(t);
  await page.clock.install({ time: new Date("2026-12-07T15:39:20Z") });
  await serveSearchFixture(page);
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-tab="map"]').click();
  const toggle = page.locator(".map-fullscreen-toggle");
  await toggle.click();
  const frame = page.locator("#map-surface");
  await frame.evaluate(dialog => { window.initialDialog = dialog; });
  assert.equal(await frame.evaluate(dialog => dialog.matches(":modal")), true);
  await page.clock.fastForward(61_000);
  assert.equal(await frame.evaluate(dialog => dialog === window.initialDialog && dialog.matches(":modal")), true);
  await page.keyboard.press("Escape");
  assert.equal(await toggle.evaluate(node => node === document.activeElement), true);
  assert.equal(await page.locator(".detail-action .badge.open").count(), 0);
});

test("a facility map keeps its active control while a new catalogue changes an address", async t => {
  const page = await openPage(t);
  const old = await serveSearchFixture(page);
  const fresh = JSON.parse(await readFile(catalogueFile, "utf8"));
  const venue = fresh.facilities.find(entry => entry.id === poolId);
  fresh.facilities = [{ ...venue, sections: [{ ...old, address: "East gate, number 18" }] }];
  fresh.generatedAt = new Date(Date.parse(catalogue.generatedAt) + 60_000).toISOString();
  const next = { ...catalogue, release: fresh.generatedAt.replace(/[-:.]/gu, ""), generatedAt: fresh.generatedAt, publishedAt: fresh.generatedAt };
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-tab="map"]').click();
  const control = page.locator(".map-fullscreen-toggle");
  await control.focus();
  await control.evaluate(node => { window.previousToggle = node; });
  await page.route(dataHost + "data/current.v1.json", route => reply(route, next));
  await page.route(dataHost + "data/releases/" + next.release + "/catalog.v1.json", route => reply(route, fresh));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.locator(".detail-identity").getByText("East gate, number 18").waitFor();
  assert.equal(await control.evaluate(node => node === window.previousToggle && node === document.activeElement), true);
});

async function reviseDisplayedVenue(page, venueChange) {
  const data = JSON.parse(await readFile(catalogueFile, "utf8"));
  const venue = data.facilities.find(entry => entry.id === poolId);
  data.facilities = [{ ...venue, ...venueChange }];
  data.generatedAt = new Date(Date.parse(catalogue.generatedAt) + 60_000).toISOString();
  const next = { ...catalogue, release: data.generatedAt.replace(/[-:.]/gu, ""),
    generatedAt: data.generatedAt, publishedAt: data.generatedAt };
  await page.route(dataHost + "data/current.v1.json", route => reply(route, next));
  await page.route(dataHost + "data/releases/" + next.release + "/catalog.v1.json", route => reply(route, data));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
}

test("directions use the corrected entrance while retaining the selected mode and provider focus", async t => {
  const page = await openPage(t);
  const old = await serveSearchFixture(page);
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator(".detail-links .directions").click();
  await page.locator('[name="travel-mode"]').selectOption("cycling");
  const google = page.locator('dialog [data-provider="google"]');
  await google.focus();
  const address = "Corrected entrance 19";
  await reviseDisplayedVenue(page, { sections: [{ ...old, address, location: [59.33, 18.02] }] });
  await page.locator(".detail-identity").getByText(address).waitFor();
  assert.equal(await page.locator(".directions-options p").textContent(), address);
  const href = new URL(await google.getAttribute("href"));
  assert.equal(href.searchParams.get("destination"), "59.33,18.02");
  assert.equal(href.searchParams.get("travelmode"), "bicycling");
  assert.equal(await google.evaluate(node => node === document.activeElement), true);
});

test("directions stop offering a route when the catalogue withdraws that entrance", async t => {
  const page = await openPage(t);
  const old = await serveSearchFixture(page);
  await page.goto(origin + "/bad/" + poolId + "/?area=" + old.id);
  await page.locator(".detail-links .directions").click();
  const address = "Replacement entrance";
  await reviseDisplayedVenue(page, { sections: [{ ...old, id: "replacement", address }] });
  await page.locator(".detail-identity").getByText(address).waitFor();
  assert.equal(await page.locator("dialog[open] [data-provider]").count(), 0);
});

test("closing directions after background replacement returns to its directory button", async t => {
  const page = await openPage(t);
  await serveSearchFixture(page);
  await openDirectory(page);
  const trigger = page.locator('#filtered-cards .directions');
  await trigger.click();
  const old = await trigger.elementHandle();
  await page.context().setOffline(true);
  await page.waitForFunction(button => !button.isConnected, old);
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "hidden" });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await trigger.evaluate(button => button === document.activeElement), true);
});

test("privacy opened from the footer returns to the same control after an offline refresh", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  const trigger = page.locator('footer [data-action="privacy"]');
  await trigger.click();
  const old = await trigger.elementHandle();
  await page.context().setOffline(true);
  await page.waitForFunction(button => !button.isConnected, old);
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "hidden" });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await trigger.evaluate(button => button === document.activeElement), true);
});

test("a withdrawn detail tab restores keyboard focus to the visible fallback tab", async t => {
  const page = await openPage(t);
  const refresh = await openChangingGallery(page, [galleryPhoto("only-image")], []);
  await page.locator('[data-tab="photos"]').focus();
  await refresh();
  assert.equal(await page.locator('[data-tab="photos"]').count(), 0);
  assert.equal(await page.locator('[data-tab="hours"][aria-pressed="true"]:focus').count(), 1);
});

test("the municipality picker accepts the same official suffix as directory search", async t => {
  const page = await openPage(t);
  await openDirectory(page);
  await page.locator('[data-action="filters"]').click();
  await page.locator('[data-action="directory-picker"][data-picker="municipality"]').click();
  await page.locator("#directory-picker-query").fill("Stockholm kommun");
  assert.equal(await page.locator('#directory-picker-choices [data-value="0180"]:visible').count(), 1);
  assert.equal(await page.locator('#directory-picker-choices [data-value="0160"]:visible').count(), 0);
});

test("an open operator picker incorporates catalogue changes without resetting the search", async t => {
  const page = await openPage(t);
  const section = await serveSearchFixture(page);
  await openDirectory(page);
  await page.locator('[data-action="filters"]').click();
  await page.locator('[data-action="directory-picker"][data-picker="operator"]').click();
  const query = page.locator("#directory-picker-query");
  await query.fill("Corrected");
  await reviseDisplayedVenue(page, { operator: "Corrected operator", sections: [section] });
  await page.locator("#filtered-cards").getByText("Corrected operator", { exact: true }).waitFor();
  assert.equal(await query.inputValue(), "Corrected");
  assert.equal(await query.evaluate(node => node === document.activeElement), true);
  assert.equal(await page.locator('#directory-picker-choices [data-value="Corrected operator"]:visible').count(), 1);
});

test("map pins and popups keep the venue name for a separately named swimming area", async t => {
  const page = await openPage(t);
  const section = await serveSearchFixture(page);
  await page.goto(origin + "/map/");
  const marker = page.locator(".pool-marker");
  await marker.waitFor();
  await reviseDisplayedVenue(page, { sections: [{ ...section, name: "Training pool" },
    { ...section, id: "summer-pool", name: "Summer pool", location: undefined }] });
  await page.locator('.pool-marker[aria-label*="Training pool"]').waitFor();
  assert.ok((await marker.getAttribute("aria-label")).includes(poolName));
  await marker.focus();
  await page.keyboard.press("Space");
  const title = await page.locator(".pool-popup-title").textContent();
  assert.ok(title.includes(poolName));
  assert.match(title, /Training pool/u);
});

test("photo viewer keeps keyboard focus when a new release removes a licence link", async t => {
  const page = await openPage(t);
  const image = galleryPhoto("pool");
  const refresh = await openChangingGallery(page, [{ ...image, publisher: "Archive", license: {
    name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/" } }], [image]);
  await page.locator('[data-photo="0"]').click();
  await page.locator(".photo-license").focus();
  await refresh();
  assert.equal(await page.locator(".photo-license").isVisible(), false);
  assert.equal(await page.locator(".photo-credit:focus").count(), 1);
});

test("a failed gallery image in an open viewer recovers when connectivity returns", async t => {
  const page = await openPage(t);
  const photo = galleryPhoto("pool", { preview: "https://gallery.example/small.gif" });
  await serveSearchFixture(page, section => { section.photos = [photo]; });
  let blocked = true;
  const image = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
  await page.route("https://gallery.example/**", route => blocked ? route.abort("internetdisconnected")
    : route.fulfill({ contentType: "image/gif", body: image }));
  await page.goto(origin + "/bad/" + poolId + "/");
  await page.locator('[data-tab="photos"]').click();
  await page.locator(".photo-grid .photo-error").waitFor();
  await page.locator('[data-photo="0"]').click();
  await page.locator(".photo-stage .photo-error").waitFor();
  blocked = false;
  await page.evaluate(() => dispatchEvent(new Event("online")));
  await page.waitForFunction(() => [".photo-grid img", ".photo-stage img"].every(selector => {
    const img = document.querySelector(selector);
    return img && !img.hidden && img.complete && img.naturalWidth;
  }));
  assert.equal(await page.locator(".photo-error:visible").count(), 0);
  assert.equal(await page.locator('[data-photo="0"]').getAttribute("aria-label"), photo.caption);
  assert.equal(await page.locator(".photo-stage img").getAttribute("src"), photo.url);
});

test("denied service worker access does not abort scheduled venue image loading", async t => {
  const page = await openPage(t);
  const photo = galleryPhoto("pool");
  await serveSearchFixture(page, section => { section.photos = [photo]; });
  await page.addInitScript(() => Object.defineProperty(navigator, "serviceWorker", {
    get() { throw new DOMException("Worker access blocked", "SecurityError"); },
  }));
  const outcome = Promise.race([
    page.waitForEvent("pageerror").then(error => error.message),
    page.waitForRequest(photo.url).then(request => request.url()),
  ]);
  await page.goto(origin + "/bad/" + poolId + "/");
  assert.equal(await outcome, photo.url);
});


test("denied service worker access still allows loading translated catalogue labels", async t => {
  const page = await openPage(t, { locale: "de-DE" });
  await page.addInitScript(() => {
    localStorage.setItem("voltura-swim-settings", JSON.stringify({ language: "de" }));
    Object.defineProperty(navigator, "serviceWorker", {
      get() { throw new DOMException("Worker access blocked", "SecurityError"); },
    });
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin + "/bad/toftagarden-pool/", { waitUntil: "domcontentloaded" });
  await page.getByText("Eintritt und Baderegeln", { exact: true }).first().waitFor({ state: "attached" });
  assert.deepEqual(errors, []);
});
