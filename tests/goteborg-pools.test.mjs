import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";
import { goteborgContact, goteborgPoolDetails } from "../scripts/goteborg-pools.mjs";

test("Göteborg reads pool measurements under their own heading and distinguishes lanes from capacity", () => {
  const section = { name: "Angered Arena", pools: [] };
  const html = '<title>Bassänger - Angered Arena - Göteborgs Stad</title><main>' +
    "<h2>25-metersbassäng</h2><p>Temperatur: cirka 26 grader<br>Längd: 25 meter<br>Antal banor: 9<br>Max antal personer per simbana: 12</p>" +
    "<h2>Undervisningsbassäng</h2><p>Temperatur: cirka 31–32 grader<br>Längd: 12,5 meter<br>Max antal personer per simbana: 6</p>" +
    "<h2>Havsbadet</h2><p>Temperatur: cirka 18 grader</p></main>";
  assert.deepEqual(goteborgPoolDetails(section, html).pools, [
    { name: "25-metersbassäng", kind: "lap", length: 25, lanes: 9, temperatureApproximate: 26 },
    { name: "Undervisningsbassäng", kind: "teaching", length: 12.5, temperature: [31, 32] },
  ]);
  assert.throws(() => goteborgPoolDetails({ name: "Kärra simhall" }, html), /Unexpected Göteborg/);
  const contactHtml = '<title>Kontakt - Angered Arena - Göteborgs Stad</title><main><a href="tel:+46313682290">031-368 22 90</a></main>';
  assert.equal(goteborgContact(contactHtml, section.name, "https://goteborg.se/").phone, "031-368 22 90");
});

test("Lundbybadet reports who operates the mobile lift at the warm pool", () => {
  const section = { name: "Lundbybadet", pools: [] };
  const guidance = "Vi tillhandahåller en mobil lift invid varmbassängen. Du som ledsagare ansvarar för att hantera liften, personal finns tillgänglig vid frågor.";
  const page = heading => '<title>Inomhusbassänger - Lundbybadet - Göteborgs Stad</title><main>' +
    `<h2>${heading}</h2><p>${guidance}</p><p>Temperatur: cirka 34 grader</p></main>`;
  assert.deepEqual(goteborgPoolDetails(section, page("Varmbassängen")).notes, [
    "Varmbassängen – mobil lift finns. Ledsagaren ansvarar för att använda liften.",
  ]);
  assert.deepEqual(goteborgPoolDetails(section, page("Undervisningsbassängen")).notes, []);
});

test("Göteborg reports each basin's own dimensions and qualifies maximum and adjustable depths", () => {
  const section = { name: "Angered Arena", pools: [] };
  const html = `<title>Bassänger - Angered Arena - Göteborgs Stad</title><main>
    <h2>25-metersbassäng</h2><p>Temperatur: cirka 26 grader<br>Längd: 25 meter<br>Bredd: 20 meter<br>Djup: 1.2 - 2 meter</p>
    <h2>Barnbassäng</h2><p>Temperatur: cirka 30 grader<br>Djup: 75 centimeter (djupaste delen)</p>
    <h2>Undervisnings- och rehabbassäng</h2><p>Temperatur: cirka 34 grader<br>Längd: 13 meter<br>Bredd: 8 meter<br>Djup: 0-1.8 meter (höj— och sänkbar botten)</p>
    <h2>Havsbadet</h2><p>Temperatur: cirka 18 grader<br>Djup: 2 meter</p></main>`;
  assert.deepEqual(goteborgPoolDetails(section, html).notes, [
    "25-metersbassäng – 25 × 20 m, djup 1,2–2 m.",
    "Barnbassäng – maxdjup 75 cm.",
    "Undervisnings- och rehabbassäng – 13 × 8 m, justerbart djup 0–1,8 m.",
  ]);
  const source = { url: "https://goteborg.se/wps/portal/enheter/angered-arena/bada/bassanger", checkedAt: "2026-12-16T14:00:00Z" };
  const { pools } = goteborgPoolDetails(section, html, source);
  assert.deepEqual(pools.map(p => p.width), [20, undefined, 8]);
  assert.deepEqual(pools.map(p => p.temperatureSource), [source, source, source]);
  assert.equal(pools[0].temperature, undefined);
  assert.equal(pools[0].temperatureApproximate, 26);
});

test("Lilla Amundön keeps the shallow and deep ends distinct", () => {
  const section = { name: "Lilla Amundöns bad", pools: [] };
  const html = `<title>Bassänger och havsbad - Lilla Amundöns bad - Göteborgs Stad</title><main>
    <h2>Varmvattenbassäng</h2><p>Temperatur: cirka 32 grader varm.<br>Längd: 25 meter<br>
    Bredd: 13 meter bred på det grunda och 10 meter på det djupa.<br>
    Djup: Cirka 90 centimeter djup på det grunda och 120 centimeter på det djupa.</p></main>`;
  assert.deepEqual(goteborgPoolDetails(section, html).notes, [
    "Varmvattenbassäng – 13 m bred och cirka 90 cm djup vid grunda änden, 10 m bred och 120 cm djup vid djupa änden.",
  ]);
});

test("Lundbybadet refreshes its café directly and retains the source during a download failure", async () => {
  const venue = venues.find(item => item.id === "lundbybadet");
  const source = venue.visit.links.find(link => link.title === "Tillgänglighet och kafé").url;
  const today = "2026-12-03";
  const opening = { entries: Array.from({ length: 7 }, (_, index) => ({
    date: `2026-12-0${index + 3}`,
    entries: [{ type: "function", visit: { open: true, times: [{ start: "08:00", end: "17:00" }] } }],
  })) };
  const run = async (cafePage, checkedAt, previous) => importRegistered(async url => {
    if (new URL(url).hostname === "microservices.goteborg.se") return opening;
    if (url === venue.url) return "<main><h1>Lundbybadet</h1></main>";
    if (url === source && cafePage !== undefined) return cafePage;
    throw new Error("Source unavailable");
  }, async (label, read) => {
    if (label === venue.name || URL.canParse(label)) {
      try { return await read(); } catch { return undefined; }
    }
  }, previous, checkedAt, today);
  const first = "2026-12-03T11:00:00Z";
  const next = "2026-12-03T12:00:00Z";
  const cafe = facilities => facilities.find(facility => facility.id === venue.id).sections[0].amenities.cafe;
  const facilities = await run("<main><h2>Mat och dryck</h2><ul><li>Café Lundbybadet säljer mat och fika.</li></ul></main>", first);
  assert.deepEqual(cafe(facilities), { available: true, source: { url: source, checkedAt: first } });
  assert.deepEqual(cafe(await run(undefined, next, { facilities })), cafe(facilities));
  assert.equal(cafe(await run("<main><p>Du får äta medhavd fika.</p></main>", next, { facilities })), undefined);
});

test("Göteborg canonical pool route preserves prior alias measurements if the new URL fails", async () => {
  const venue = venues.find(item => item.id === "angered-arena");
  const stamp = "2026-12-16T11:00:00Z";
  const old = { url: venue.supplementalPoolsLegacyUrl, checkedAt: stamp };
  const html = '<title>Bassänger - Angered Arena - Göteborgs Stad</title><main>' +
    "<h2>25-metersbassäng</h2><p>Temperatur: cirka 26 grader<br>Längd: 25 meter<br>Bredd: 20 meter</p></main>";
  const oldPools = [{ name: "25-metersbassäng", kind: "lap", length: 25, temperatureApproximate: 26, temperatureSource: old }];
  const previous = { facilities: [{ id: venue.id, sections: [{
    id: venue.id, sources: { details: old }, pools: oldPools, amenities: {}, visit: { notes: [], links: [] },
    hours: [], exceptions: [], notices: [], holidays: [],
  }] }] };
  const checkedAt = "2026-12-16T12:00:00Z";
  const today = "2026-12-16";
  const opening = { entries: Array.from({ length: 7 }, (_, index) => ({
    date: `2026-12-${16 + index}`, entries: [{ type: "function", visit: { open: true, times: [{ start: "08:00", end: "17:00" }] } }],
  })) };
  const run = async body => {
    const result = await importRegistered(async url => {
      if (new URL(url).hostname === "microservices.goteborg.se") return opening;
      if (url === venue.url) return "<main><h1>Angered Arena</h1></main>";
      if (url === venue.supplementalPoolsUrl && body) return body;
      throw new Error("Source unavailable");
    }, async (label, read) => {
      if (label === venue.name || URL.canParse(label)) {
        try { return await read(); } catch { return undefined; }
      }
    }, previous, checkedAt, today);
    return result.find(item => item.id === venue.id).sections[0];
  };
  const failed = await run();
  assert.deepEqual(failed.pools, oldPools);
  assert.deepEqual(failed.sources.details, old);
  const resolved = await run(html);
  assert.deepEqual(resolved.pools[0].temperatureSource, { url: venue.supplementalPoolsUrl, checkedAt });
  assert.equal(resolved.pools[0].width, 20);
});
