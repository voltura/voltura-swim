import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { norwegianTariffFingerprint, norwegianTariffRoute, verifyNorwegianTariff } from "../scripts/norwegian-reviewed-admission.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const now = new Date("2026-12-13T10:00:00Z");
const subset = (...ids) => structuredClone({ ...catalogue, cardThumbnails: undefined,
  facilities: catalogue.facilities.filter(f => ids.includes(f.id)) });
const offer = facility => facility.sections[0].admission[0];
const bergen = ["no-garnes", "no-ortun", "no-slatthaughallen", "no-stemmemyren-svommehall", "no-astveit-svommehall"];

test("Norwegian admission planning includes shared tariffs, four posters and the separate Nordnes Christmas notice", async () => {
  const calls = [];
  await refreshNordicCatalogue(catalogue, { now, plan(id, field, adapter, url) {
    if (field === "admission") calls.push({ id, adapter, url });
  }, download: assert.fail, fetchImpl: assert.fail });
  assert.equal(new Set(calls.map(x => x.id)).size, 87);
  assert.ok(calls.every(x=>x.id!=="no-dalen-svommehall"),"Dalen tariff cannot be rechecked before Jan10 reopening");
  assert.equal(calls.filter(x => x.adapter === "norwegianTariffPoster").length, 4);
  assert.equal(calls.filter(x => x.id === "no-nordnes-sjobad").length, 2);
  assert.deepEqual(calls.filter(x => bergen.includes(x.id)).map(x => x.id).sort(), [...bergen].sort());
  assert.equal(new Set(calls.filter(x => bergen.includes(x.id)).map(x => x.url)).size, 1);
  assert.ok(calls.every(x => x.id !== "no-hotel-norge-pool-spa"));
});

test("Drag and Hammerfest plan both admission and their dedicated venue checks", async () => {
  const batch = subset("no-drag-svommebasseng", "no-isbjornhallen", "no-breidablikk-svommebasseng");
  const calls = [];
  await refreshNordicCatalogue(batch, { now, plan(id, field, adapter, url) {
    calls.push({ id, field, adapter, url });
  }, download: assert.fail, fetchImpl: assert.fail });
  assert.equal(batch.facilities.length, 3);
  for (const venue of batch.facilities) {
    const planned = calls.filter(c => c.id === venue.id);
    assert.ok(planned.some(c => c.adapter === "norwegianReviewedTariff" && c.url === offer(venue).url));
    assert.ok(planned.some(c => c.adapter === (venue.id === "no-drag-svommebasseng" ? "drag" : "hammerfest")));
  }
});

test("Drag and Isbjørnhallen share exact municipal pages and reject changed tariffs", async () => {
  const batch = subset("no-drag-svommebasseng", "no-isbjornhallen");
  const original = structuredClone(batch);
  const hits = [], reports = [];
  const result = await refreshNordicCatalogue(batch, { now, reviewedSeed: original,
    report: message => reports.push(message),
    fetchImpl: async url => {
      hits.push(url);
      const response = new Response("<main>Ny pris 999 kr</main>", { headers: { "content-type": "text/html" } });
      Object.defineProperty(response, "url", { value: url });
      return response;
    },
  });
  for (const venue of original.facilities) {
    const { url } = offer(venue);
    assert.equal(hits.filter(value => value === url).length, 1, url);
    assert.ok(reports.some(line => line.includes("Tariff or conditions changed: " + url)));
  }
  assert.deepEqual(result.facilities.map(offer), original.facilities.map(offer));
  assert.deepEqual(batch, original);
});

test("December swim tariffs stop a full day before closure in Oslo", () => {
  for (const [id, lastCheck] of [["no-bakkenteigen-svommehall", 13], ["no-hedrum-svommehall", 16], ["no-skjetten-svommehall", 17], ["no-holmestrand-svommehall", 18]]) {
    const [venue] = subset(id).facilities;
    const stop = Date.UTC(2026, 11, lastCheck, 23);
    assert.deepEqual(norwegianTariffRoute(venue, new Date(stop - 1)), [offer(venue).url]);
    assert.equal(norwegianTariffRoute(venue, new Date(stop)), undefined);
  }
  const [drag] = subset("no-drag-svommebasseng").facilities;
  offer(drag).scope = "Enkeltbillett";
  assert.equal(norwegianTariffRoute(drag, now), undefined);
});

test("Kragerø spa rates need both the price list and the resort rules", () => {
  const [spa] = subset("no-kragero-resort-spa").facilities;
  const rules = "https://www.krageroresort.no/en/spa-2/";
  assert.deepEqual(norwegianTariffRoute(spa, now), [offer(spa).url, rules]);
  const digest = html => norwegianTariffFingerprint(spa, html, rules).page;
  assert.notEqual(digest("<main>Tillegg på kr 100</main>"), digest("<main>Tillegg på kr 200</main>"));
  assert.throws(() => norwegianTariffFingerprint(spa, "<main/>", rules + "other/"), /Unreviewed/u);
  assert.match(offer(spa).terms.join(" "), /100 kr/u);
  offer(spa).terms = [];
  assert.equal(norwegianTariffRoute(spa, now), undefined);
});

test("Østfoldbadet requires the operator's tariff year link alongside the rates", () => {
  const [venue] = subset("no-ostfoldbadet").facilities;
  const html = '<main>Voksen 221 256</main><footer><a href="https://ostfoldbadet.no/info/priser">Priser 2026</a></footer>';
  const digest = source => norwegianTariffFingerprint(venue, source).page;
  assert.notEqual(digest(html), digest(html.replace("221", "222")));
  for (const change of [html.replace("2026", "2027"), html.replace("footer>", "footer hidden>"),
    html.replace("/priser", "/arkiv"), html + html])
    assert.throws(() => digest(change), /tariff year changed/u);
});

test("Kragerø municipal rates and hours share a strict HTML download without following redirects", async () => {
  const input = subset("no-kragero-svommehall");
  const original = structuredClone(input);
  const url = offer(input.facilities[0]).url;
  for (const [response, reason] of [
    [new Response("", { status: 302, headers: { location: url + "other/" } }), "unreviewed source redirect"],
    [new Response("Rates", { headers: { "content-type": "text/plain" } }), "municipal source unavailable"],
    [new Response("<main>New rates</main>", { headers: { "content-type": "text/html" } }), "Tariff or conditions changed"],
  ]) {
    const calls = [], reports = [];
    const result = await refreshNordicCatalogue(input, { now, reviewedSeed: original,
      report: line => reports.push(line), fetchImpl: async requested => {
        calls.push(requested);
        return response;
      },
    });
    assert.deepEqual(calls, [url]);
    assert.ok(reports.some(line => line.includes("admission") && line.includes(reason)), reports.join("\n"));
    assert.deepEqual(result.facilities.map(offer), original.facilities.map(offer));
    assert.deepEqual(result.facilities[0].sections[0].hours, original.facilities[0].sections[0].hours);
    assert.deepEqual(input, original);
  }
});

test("Lørenskog ties each single-ticket table to its own accordion", () => {
  const panel = id => '<main><div class="faq" data-id="faqsporsmal-' + id + '">' +
    '<div class="divFaqSporsmal"><button aria-controls="price" aria-expanded="false">Enkeltbilletter</button></div>' +
    '<div class="divFaqSvar" aria-hidden="true" id="price"><table><tr><td>98 kr</td></tr></table></div></div></main>';
  for (const [id, key, sibling] of [["no-fjellhamar", 1853, 1624], ["no-kjenn-folkebad", 1624, 1853]]) {
    const [venue] = subset(id).facilities;
    const digest = html => norwegianTariffFingerprint(venue, html).page;
    const html = panel(key);
    assert.notEqual(digest(html), digest(html.replace("98 kr","100 kr")));
    for (const changed of [panel(sibling), html + html, html.replace('id="price"', 'id="other"')])
      assert.throws(() => digest(changed), /accordion changed/u);
  }
});

test("Dalen preserves the difference between struck-through old prices and current tickets", () => {
  const [venue] = subset("no-dalen-svommehall").facilities;
  const html = "<main>kr 20,- <del>kr 40,-</del> kr 30,- <del>kr 60,-</del> kr 70,- <del>kr 130,-</del></main>";
  const digest = input => norwegianTariffFingerprint(venue, input).page;
  assert.notEqual(digest(html), digest(html.replace("20,-","25,-")));
  assert.throws(() => digest(html.replace("<del>kr 40,-</del>", "kr 40,-")), /retired prices/u);
});

test("Sørlandsbadet ignores server time but verifies every rate and future publication notice", () => {
  const [venue] = subset("no-sorlandsbadet").facilities;
  const html = '<script class="sbd-root-data" type="application/json">' +
    '{"products":[{"prices":{"weekday":195,"high":285}}],"serverTime":100,"nextPublication":null}</script>';
  const digest = input => norwegianTariffFingerprint(venue, input).page;
  assert.equal(digest(html), digest(html.replace("100","120")));
  for (const changed of [html.replace("285","295"), html.replace("null","200")])
    assert.notEqual(digest(html), digest(changed));
  assert.throws(() => digest(html + html), /product data changed/u);
  assert.throws(() => digest(html.replace("products","other")), /schema changed/u);
});

test("second tariff batch excludes seasonal, blocked and sibling venues", () => {
  const planned = catalogue.facilities.filter(f => norwegianTariffRoute(f, now)).map(f => f.id);
  for (const id of ["no-oltedal-svommehall", "no-oppkok-drammen", "no-bolgen-badebyen-drobak", "no-elverum-svommehall"])
    assert.ok(planned.includes(id), id);
  for (const id of ["no-algard-svommehall", "no-oppkok-valldal", "no-tafjord-friluftsbad", "no-raholt-bad"])
    assert.ok(!planned.includes(id), id);
  const elverum = subset("no-elverum-svommehall").facilities[0];
  assert.match(offer(elverum).terms[0], /kortet og legitimasjon/u);
  offer(elverum).terms[0] = offer(elverum).terms[0].replace(" og legitimasjon", "");
  assert.equal(norwegianTariffRoute(elverum, now), undefined);
});

test("only the reviewed Gjesdal price and relocation accordion answers enter the page fingerprint", () => {
  const venue = subset("no-oltedal-svommehall").facilities[0];
  const row = (key, title, answer) => '<div class="faq" data-id="faqsporsmal-' + key + '">' +
    '<div class="divFaqSporsmal">' + title + '</div><div class="divFaqSvar" aria-hidden="true">' + answer + '</div></div>';
  const html = "<main>" + row(1579, "Publikumsbading - Åpningstider", "Flyttet til Oltedal") +
    row(1108, "Priser", "Barn kr. 40,- pr. parti.") + row(1105, "Annet", "Ukjent") + "</main>";
  const digest = source => norwegianTariffFingerprint(venue, source).page;
  assert.notEqual(digest(html), digest(html.replace("40,-", "50,-")));
  assert.notEqual(digest(html), digest(html.replace("Oltedal", "Ålgård")));
  assert.equal(digest(html), digest(html.replace("Ukjent", "Endret")));
  assert.throws(() => digest(html.replace("1108", "1109")), /accordion changed/u);
  assert.throws(() => digest(html + html), /accordion changed/u);
});

test("Drammen slot availability is independent from its reviewed private hire rate", () => {
  const venue = subset("no-oppkok-drammen").facilities[0];
  const html = '<main>Privat booking for kr 600,-<section id="ledige-tider">Sanntid fra Periode 4 plasser ledig</section></main>';
  const digest = source => norwegianTariffFingerprint(venue, source).page;
  assert.notEqual(digest(html), digest(html.replace("600", "700")));
  assert.equal(digest(html), digest(html.replace("4 plasser", "3 plasser")));
  assert.throws(() => digest(html.replace("4 plasser", "500 kr")), /booking terms changed/u);
});

test("Norway tariffs require exact venue and prices, wait 12 hours and retire before New Year", () => {
  const [original] = subset("no-garnes").facilities;
  assert.deepEqual(norwegianTariffRoute(original, now), [offer(original).url]);
  for (const change of [
    f => { f.municipalityCode = "0000"; },
    f => { f.sections[0].website += "other"; },
    f => { f.sections[0].id = "no-ortun"; },
    f => { offer(f).terms = []; },
    f => { offer(f).prices = ["Voksen 999 kr"]; },
    f => { offer(f).url += "?changed"; },
    f => { f.sections[0].admission.push(structuredClone(offer(f))); },
  ]) {
    const changed = structuredClone(original);
    change(changed);
    assert.equal(norwegianTariffRoute(changed, now), undefined);
  }
  offer(original).checkedAt = now.toISOString();
  assert.equal(norwegianTariffRoute(original, new Date("2026-12-13T21:59:59Z")), undefined);
  assert.deepEqual(norwegianTariffRoute(original, new Date("2026-12-13T22:00:00Z")), [offer(original).url]);
  assert.equal(norwegianTariffRoute(original, new Date("2026-12-30T23:00:00Z")), undefined);
});

test("Bergen shares one download between five halls and hours while incomplete tariff evidence keeps the old times", async () => {
  const prior = subset(...bergen);
  const calls = [], failures = [];
  const result = await refreshNordicCatalogue(prior, { now, reviewedSeed: prior, report: line => failures.push(line),
    fetchImpl: assert.fail, download: async url => {
      calls.push(url);
      return '<main><div class="accordion__item"><h2>Billetter og priser - svømmehaller</h2>Voksne: 145 kroner</div></main>';
    } });
  assert.deepEqual(calls, [offer(prior.facilities[0]).url]);
  assert.equal(failures.filter(line => line.includes("· admission ·")).length, 5);
  assert.deepEqual(result.facilities.map(offer), prior.facilities.map(offer));
});

test("Nordic admission work obeys the resume cursor and leaves rates alone on budget exhaustion or a missing poster", async () => {
  const prior = subset("no-austevollbadet");
  const calls = [];
  const result = await refreshNordicCatalogue(prior, { now, reviewedSeed: prior, fetchImpl: assert.fail, report() {},
    canStartSource: () => false, onBudgetReached: id => calls.push(id) });
  assert.deepEqual(calls, ["no-austevollbadet"]);
  assert.deepEqual(result.facilities.map(offer), prior.facilities.map(offer));
  await assert.rejects(verifyNorwegianTariff(norwegianTariffRoute(prior.facilities[0], now),
    async () => "<title>Prisar - Austevollbadet</title><p>Prisar</p>", assert.fail, () => true), /poster changed/u);
});

test("a failed check cannot modify the input catalogue or its seed", async () => {
  const input = subset("no-austevollbadet");
  const original = structuredClone(input);
  const seed = structuredClone(input);
  const reports = [];
  const result = await refreshNordicCatalogue(input, { now, reviewedSeed: seed, report: line => reports.push(line),
    fetchImpl: async () => new Response("", { status: 404 }) });
  assert.equal(reports.filter(line => line.includes("· admission ·")).length, 1);
  assert.deepEqual(input, original);
  assert.deepEqual(seed, original);
  assert.deepEqual(result.facilities.map(offer), original.facilities.map(offer));
});

// Opt in during a tariff review. Verify both the real operator evidence and
// that one changed digit in the shared table cannot renew any Bergen offer.
test("live Norwegian tariff replay requires every referenced page and poster", {
  skip: process.env.SWIM_LIVE_NORWEGIAN_TARIFFS !== "1",
}, async () => {
  const pages = new Map();
  const read = url => {
    if (!pages.has(url)) pages.set(url, fetchNordicSource(url, { retries: 0 }));
    return pages.get(url);
  };
  let count = 0;
  for (const facility of catalogue.facilities) {
    const urls = norwegianTariffRoute(facility, now);
    if (!urls) continue;
    assert.equal(await verifyNorwegianTariff(urls, read, fetch, () => true), true, facility.id);
    if (bergen.includes(facility.id)) {
      await assert.rejects(verifyNorwegianTariff(urls, async url => (await read(url)).replaceAll("145", "146"),
        fetch, () => true), /changed/u);
    }
    count++;
  }
  assert.equal(count, 88);
  assert.equal(pages.size, 86);
});
