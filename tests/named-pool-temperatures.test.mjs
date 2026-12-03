import assert from "node:assert/strict";
import test from "node:test";
import { refreshNamedPoolLaneCounts, refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

test("lane refresh reads facility capacity separately from reserved lanes", () => {
  const section = { pools: [
    { name: "Stora bassängen", kind: "lap" },
    { name: "Barnbassängen", kind: "leisure" },
  ] };
  const source = { url: "https://example.com/simhall", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { prefixes: { "Stora bassängen": "Fyra banor är bokade av våra" } };
  const page = "<main><p>Fyra banor är bokade av våra sex banor.</p></main>";
  refreshNamedPoolLaneCounts(section, undefined, config, page, source);
  assert.equal(section.pools[0].lanes, 6);
  assert.deepEqual(section.pools[0].lanesSource, source);
  assert.equal(section.pools[1].lanes, undefined);

  const prior = structuredClone(section);
  const later = { ...source, checkedAt: "2026-12-03T09:00:00Z" };
  refreshNamedPoolLaneCounts(section, prior, config, undefined, later);
  assert.deepEqual(section, prior);
  refreshNamedPoolLaneCounts(section, prior, config, page.replace("sex banor", "åtta banor"), later);
  assert.equal(section.pools[0].lanes, 8);
  assert.deepEqual(section.pools[0].lanesSource, later);
});

test("lane refresh totals only an explicit allocation of the whole basin", () => {
  const pool = { name: "Motionsbassäng med hopptorn", kind: "lap", length: 25 };
  const section = { pools: [pool] };
  const source = { url: "https://example.se/simhall", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { prefixes: { [pool.name]: "Allmänbad innebär" }, countRemainingLanes: true };
  const page = "<main><p>Allmänbad innebär två banor avsedda för motionssim och de tre resterande banorna är för bad och lek.</p>"
    + "<p>Tre banor tillgängliga klockan 06.00-07.00.</p></main>";
  refreshNamedPoolLaneCounts(section, undefined, config, page, source);
  assert.equal(section.pools[0].lanes, 5);
  assert.deepEqual(section.pools[0].lanesSource, source);
  refreshNamedPoolLaneCounts(section, undefined, config, page.replace(" och de tre resterande banorna är för bad och lek", ""), source);
  assert.deepEqual(section.pools[0], pool);
});

test("Uppsala Simarena refreshes each indoor basin's lane count from its own page", async () => {
  const venue = venues.find(item => item.id === "uppsala-simarena");
  const url50 = venue.url + "bassang-50-meter/";
  const url25 = venue.url + "bassang-25-meter/";
  const table = title => `<table><tr><th>${title}</th><th>Tid</th></tr><tr><td>Måndag</td><td>07.00–20.00</td></tr></table>`;
  const hours = "<main><h2>Bassäng 50 meter</h2>" + table("Bana 25 meter Dag") + table("Bana 50 meter Dag") +
    "<h2>Bassäng 25 meter</h2>" + table("Dag") + "<h2>Multibassäng</h2>" + table("Dag") +
    "<h2>Hoppbassäng</h2>" + table("Dag") + "<h2>Stängda dagar</h2><ul><li>Juldagen</li></ul>" +
    "<h2>Öppet till 15.00</h2><ul><li>Julafton</li></ul></main>";
  const sources = new Map([
    [venue.url, "<main><h2>Multibassäng</h2><p>34 grader.</p></main>"],
    [venue.hoursUrl, hours],
    [url50, "<main><h1>Bassäng 50 meter</h1><h3>Bassängen</h3><ul><li>Simbanor: 10</li></ul></main>"],
    [url25, "<main><h1>Bassäng 25 meter</h1><h3>Bassäng 25 meter</h3><ul><li>simbanor: 4</li></ul></main>"],
  ]);
  const refresh = (previous, stamp) => importRegistered(async url => {
    if (!sources.has(url)) throw new Error("Missing source");
    return sources.get(url);
  }, async (label, run) => {
    if (label === venue.name) return run();
    if (label.startsWith("https:")) return run().catch(() => undefined);
  }, previous, stamp, "2026-12-03");

  const checkedAt = "2026-12-03T08:30:00Z";
  const facilities = await refresh(undefined, checkedAt);
  const [long, short, multi] = facilities[0].sections[0].pools;
  assert.equal(long.lanes, 10);
  assert.deepEqual(long.lanesSource, { url: url50, checkedAt });
  assert.equal(short.lanes, 4);
  assert.deepEqual(short.lanesSource, { url: url25, checkedAt });
  assert.deepEqual(multi.temperature, [34, 34]);

  sources.delete(url50);
  sources.set(url25, sources.get(url25).replace("simbanor: 4", "Simbanor: 2 banor öppna för motionssim."));
  const updated = await refresh({ facilities }, "2026-12-03T09:00:00Z");
  const [retained, unconfirmed] = updated[0].sections[0].pools;
  assert.deepEqual(retained, long);
  assert.equal(unconfirmed.lanes, undefined);
  assert.equal(unconfirmed.lanesSource, undefined);
});

test("an explicit shared water temperature applies to all named basins", () => {
  const section = { pools: [
    { name: "Stora bassängen", kind: "lap" },
    { name: "Barnbassängen", kind: "leisure" },
  ] };
  const source = { url: "https://example.com/utebad", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { allPoolsPrefix: "Vattnet i båda bassängerna håller" };
  refreshNamedPoolTemperatures(section, undefined, config,
    "<main><p>Vattnet i båda bassängerna håller mellan 22 och 27 grader.</p><p>Bastun håller 80 grader.</p></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[22, 27], [22, 27]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source]);
  refreshNamedPoolTemperatures(section, undefined, config,
    "<main><p>Vattnet i båda bassängerna håller 27° och är uppvärmt.</p></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[27, 27], [27, 27]]);
  refreshNamedPoolTemperatures(section, undefined, config,
    "<main><p>Vattnet i båda bassängerna håller 27° F.</p></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [undefined, undefined]);
});

test("selected text reads a temperature published directly before a basin list", () => {
  const section = { pools: [
    { name: "Tävlingsbassäng", kind: "lap" },
    { name: "Undervisningsbassäng", kind: "teaching" },
    { name: "Hoppbassäng", kind: "leisure" },
    { name: "Plaskbassäng", kind: "leisure" },
  ] };
  const source = { url: "https://forshedabadet.se/badet/", checkedAt: "2026-12-03T08:30:00Z" };
  const config = {
    selector: ".elementor-widget-text-editor > .elementor-widget-container",
    allPoolsPrefix: "Bassängområdet består av fyra tempererade bassänger, uppvärmda till",
  };
  const html = `<main><h3>Bassängerna</h3>
    <div class="elementor-widget-text-editor"><div class="elementor-widget-container">
      Bassängområdet består av fyra tempererade bassänger, uppvärmda till 27 grader.
      <ul><li>En 25-metersbassäng</li><li>En hoppbassäng</li>
        <li>En undervisningsbassäng</li><li>En plaskbassäng</li></ul>
    </div></div>
    <footer><p>Bassängområdet består av fyra tempererade bassänger, uppvärmda till 35 grader.</p></footer></main>`;
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[27, 27], [27, 27], [27, 27], [27, 27]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source, source, source]);
});

test("municipal readings stay with their basin and the correct part of a shared site", () => {
  const config = { heading: "Inomhusbadet", prefixes: { "Undervisningsbassängen": "Undervisningsbassäng," } };
  const pools = [{ name: "Undervisningsbassängen", kind: "teaching" }, { name: "Knattelandet", kind: "leisure" }];
  const source = { url: "https://example.se/simhall", checkedAt: "2026-12-03T08:00:00Z" };
  const html = "<main><h2>Inomhusbadet</h2><h3>Undervisningsbassäng, 32 grader</h3>"
    + "<h2>Utomhusbadet</h2><h3>Undervisningsbassäng, 27 grader</h3></main>";
  const section = { pools };
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[32, 32], undefined]);
  assert.equal(pools[0].temperature, undefined);
  assert.deepEqual(section.pools[0].temperatureSource, source);
  const outage = { pools };
  const next = { ...source, checkedAt: "2026-12-03T08:30:00Z" };
  refreshNamedPoolTemperatures(outage, section, config, undefined, next);
  assert.deepEqual(outage.pools[0].temperatureSource, source);
  refreshNamedPoolTemperatures(outage, section, config, html.replace("32 grader", "läs mer"), next);
  assert.equal(outage.pools[0].temperature, undefined);
  refreshNamedPoolTemperatures(outage, undefined, config, html.replace("32 grader", "mellan 31 och 33 grader"), next);
  assert.deepEqual(outage.pools[0].temperature, [31, 33]);
});

test("nearby pool headings scope readings that omit the name of the basin", () => {
  const pools = [{ name: "Stora poolen", kind: "leisure" }, { name: "Bubbelpoolen", kind: "leisure" }];
  const config = { headings: { "Stora poolen": "Stora poolen", Bubbelpoolen: "Bubbelpool" } };
  const html = "<main><h3>Stora poolen</h3><ul><li>180–130 cm djup, 32 grader.</li></ul>"
    + "<h3>Bubbelpool</h3><ul><li>37 grader.</li></ul><h3>Bastu</h3><p>40 grader.</p></main>";
  const source = { url: "https://example.se/bad", checkedAt: "2026-12-03T08:30:00Z" };
  const section = { pools };
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[32, 32], [37, 37]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source]);

  const next = { ...source, checkedAt: "2026-12-03T09:00:00Z" };
  const updated = { pools: section.pools };
  refreshNamedPoolTemperatures(updated, section, config, html.replace("37 grader.", "Läs mer."), next);
  assert.equal(updated.pools[1].temperature, undefined);
  assert.equal(updated.pools[1].temperatureSource, undefined);
});

test("Smögens Hafvsbad keeps the seasonal outdoor range separate from other spa temperatures", () => {
  const venue = venues.find(item => item.id === "smogens-hafvsbad");
  const section = { pools: venue.pools };
  const source = { url: venue.url, checkedAt: "2026-12-03T08:30:00Z" };
  const page = `<main>
    <div class="sgpb-main-html-content-wrapper">
      <p>Inomhuspoolen med panoramafönster omfamnas av en temperatur på 31 grader.</p>
      <p>Sjunk ner i 37 grader, slappna av och frigör stressen i vår bubblande bubbelpool.</p>
      <p>Sjunk ner i 40 grader i en annan del av spaet.</p>
      <p>I västerläge, insjunken i vår uteterrass, med utsikt mot havet passar vår utepool både för sommar som vinter.
        Temperaturen varierar efter säsong men ligger på 35/38 grader.</p>
    </div>
  </main>`;
  for (const config of venue.poolTemperatures) refreshNamedPoolTemperatures(section, undefined, config, page, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[31, 31], [37, 37], [35, 38]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source, source]);

  const outdoor = venue.poolTemperatures.find(config => config.seasonalRange);
  const next = { ...source, checkedAt: "2026-12-03T09:30:00Z" };
  const updated = { pools: venue.pools };
  refreshNamedPoolTemperatures(updated, section, outdoor, undefined, next);
  assert.deepEqual(updated.pools[2], section.pools[2]);
  refreshNamedPoolTemperatures(updated, section, outdoor, page.replace("35/38", "minst 35"), next);
  assert.equal(updated.pools[2].temperature, undefined);
  assert.equal(updated.pools[2].temperatureSource, undefined);
});
