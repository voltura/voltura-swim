import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { grundarfjordurUrl as nativeUrl, grundarfjordurEnglishUrl as englishUrl, parseGrundarfjordur } from "../scripts/grundarfjordur-pool-hours.mjs";

const stamp = "2026-12-11T12:00:00.000Z";
const id = "is-sundlaug-grundarfjardar";
const source = {url: nativeUrl, checkedAt: stamp};
const isTable = '<table><tr><th></th><th>Sumaropnun</th><th>Vetraropnun</th></tr><tr><td>Mánudaga til föstudaga:</td><td>07:00 - 21:00</td><td>07:00 - 08:00 og 15:00 - 21:00</td></tr><tr><td>Laugardaga:</td><td>10:00 - 18:00</td><td>11:00 - 17:00</td></tr><tr><td>Sunnudaga:</td><td>10:00 - 18:00</td><td>Lokað</td></tr></table>';
const native = '<h1>Íþróttamiðstöð (sundlaug og íþróttahús)</h1><div class="entryContent"><p>Sumaropnun er frá 1. maí – 30. september.</p>'+isTable+"</div>";
const english = '<h1>Grundarfjörður Sports Center (Sports Hall & Swimming Pool Grundarfjörður)</h1><div class="entryContent"><p>The hot tubs and swimming pool is open all year.</p><table><tr><th></th><th>Summer opening</th><th>Winter opening</th></tr><tr><td>Monday to Friday</td><td>07:00 - 21:00</td><td>07:00 - 08:00 - 15:00 - 21:00</td></tr><tr><td>Saturday</td><td>10:00 - 18:00</td><td>13:00 - 17:00</td></tr><tr><td>Sunday</td><td>10:00 - 18:00</td><td>Closed</td></tr></table></div>';
const pilot = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
const select = c => c.facilities[0].sections[0];
function onlyVenue() { return { ...structuredClone(pilot), facilities: structuredClone(pilot.facilities.filter(f => f.id === id)) }; }
const fetchPages = (en, is=native) => async url => new Response(url === nativeUrl ? is : en, {status: url === englishUrl && en === null ? 404 : 200});
const withNotice = (html, notice) => html.replace("<table>",notice+"<table>");

test("both municipal pages confirm split weekday swim, no confirmed disputed Saturday", () => {
  const {hours} = parseGrundarfjordur(native, source, "grundarfjordur", english);
  assert.equal(hours[0].facilityOnly, true);
  assert.equal(hours[1].kind, "entry");
  assert.deepEqual(hours[1].week, Array(7).fill(null));
  assert.deepEqual(hours[0].week[0], [{start: 420, end: 480}, {start: 900, end: 1260}]);
  assert.equal(hours[0].week[5], null);
  assert.deepEqual(hours[0].week[6], []);
  assert.throws(() => parseGrundarfjordur(native, source, "grundarfjordur", english.replace("15:00 - 21:00", "16:00 - 21:00")), /translations disagree/);
  assert.throws(() => parseGrundarfjordur(native, source, "grundarfjordur", english.replace("10:00 - 18:00", "09:00 - 18:00")), /translations disagree/);
  assert.throws(() => parseGrundarfjordur(native.replace("</div>", isTable + "</div>"), source, "grundarfjordur", english), /ambiguous/);
  assert.throws(() => parseGrundarfjordur(native.replace("Sumaropnun er", "Sundlaugin og vaðlaugin eru aðeins opnar yfir sumartímann. Sumaropnun er"), source, "grundarfjordur", english), /summer-only/);
  assert.throws(() => parseGrundarfjordur(native.replace("1. maí", "15. maí"), source, "grundarfjordur", english), /summer period changed/);
  assert.throws(() => parseGrundarfjordur(native, {...source,checkedAt:"2027-02-01T10:00:00Z"}, "grundarfjordur", english), /next edition/);
});

test("live path retains existing holiday decisions and last-good on scope conflict or either fetch outage", async () => {
  const prior = onlyVenue(), seed = onlyVenue(), old = select(prior);
  old.hours[0].week[0] = [{start: 480, end: 1260}];
  old.sources.hours.checkedAt = old.hours[0].source.checkedAt = "2026-12-07T23:26:44.180Z";
  old.sources.visit.checkedAt = "2026-12-07T23:26:44.180Z";
  const oldLink = "https://www.grundarfjordur.is/is/frettir-og-tilkynningar/sundlaug-grundarfjardar-lokud-yfir-paskana";
  old.visit.links.push({title:"Old Easter notice",url:oldLink});
  old.amenities.sauna = {available: null};
  old.exceptions.push({from:"2026-12-28",to:"2026-12-28",kind:"swim",intervals:[]});
  const refresh = fetchImpl => refreshNordicCatalogue(prior, {reviewedSeed:seed, now:new Date(stamp),fetchImpl,report:()=>{}});
  const result = select(await refresh(fetchPages(english)));
  assert.deepEqual(result.exceptions,old.exceptions);
  assert.equal(result.amenities.sauna.available,true);
  assert.ok(!result.visit.links.some(l=>l.url===oldLink));
  assert.deepEqual(hoursFor(result,result.hours[0],"2026-12-12"),null);
  const at=(minute,date="2026-12-11")=>plannedSwimWindows(result,result.hours[0],new Date(stamp),{date,minute,duration:20});
  assert.deepEqual(hoursFor(result,result.hours[0],"2026-12-11"), [{start:420,end:480},{start:900,end:1260}]);
  assert.deepEqual(hoursFor(result,result.hours[1],"2026-12-11"), null);
  for (const minute of [450,720,960]) assert.equal(at(minute).length,0);
  assert.equal(at(930,"2026-12-28").length,0);
  for (const fetchImpl of [fetchPages(null), fetchPages(english.replace("15:00 - 21:00", "16:00 - 21:00")),
    fetchPages(english, withNotice(native, "<h3>16. desember</h3><p>Sundlaugin er lokuð allan daginn.</p>")),
    fetchPages(withNotice(english, "<p>On December 16 the swimming pool will be closed all day.</p>")),
    fetchPages(english, withNotice(native, "<h3>28. desember</h3><p>Lokað allan daginn.</p>")),
    fetchPages(withNotice(english, "<h3>December 28</h3><p>Closed all day.</p>")),
    async url=>url===nativeUrl?new Response("Missing",{status:404}):new Response(english)]) {
    const failed = select(await refresh(fetchImpl));
    assert.deepEqual(failed.hours,old.hours);
    assert.deepEqual(failed.sources.hours,old.sources.hours);
    assert.deepEqual(failed.exceptions,old.exceptions);
  }
});

test("Grundarfjörður ignores unrelated or hidden locally injected closures", () => {
  const unrelated = withNotice(native, "<h3>16. desember</h3><p>Íþróttahúsið er lokað allan daginn.</p>");
  const related = withNotice(english, '<div class="related-content"><p>The other swimming pool is closed on December 16.</p></div>');
  const sportsHall = withNotice(related, "<h3>Sports hall: December 28</h3><p>Closed all day.</p>");
  const hidden = withNotice(sportsHall, '<div hidden><p>The swimming pool is closed on December 16.</p></div>');
  assert.doesNotThrow(() => parseGrundarfjordur(unrelated,source,"grundarfjordur",hidden));
  const splitHeading = withNotice(english, "<h3>Swimming pool: 16 December</h3><p>Closed all day.</p>");
  assert.throws(() => parseGrundarfjordur(native,source,"grundarfjordur",splitHeading), /dated pool closure/);
});
