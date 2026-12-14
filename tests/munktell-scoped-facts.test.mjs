import test from "node:test";
import assert from "node:assert/strict";
import { collectMunktellRiverHours, collectMunktellScopedFacts } from "../scripts/munktell-scoped-facts.mjs";

const base = "https://www.medley.se/munktellbadet/";
const stamp = "2026-12-13T14:00:00Z";
const page = (path, title, named, text) => `<link rel="canonical" href="${base + path}"><main><h1>${title}</h1>
<div class="content-teaser-content"><h3>${named}</h3><p>${text}</p></div></main>`;
const pages = {
  "relax/": page("relax/", "Relax på Munktellbadet", "Varma källan", "I vår härliga River Relax som sedan leder dig ner i vår 38 grader varma källa."),
  "bad/": page("bad/", "Bad &amp; upplevelser i Eskilstuna", "Barnplask", "Bassängen har med sin sluttande botten ett djup på 0–0,3 meter. Temperaturen i vattnet är 32 grader."),
  "infor-besoket/": page("infor-besoket/", "Inför besöket på Munktellbadet", "Att känna till inför besöket hos oss", "Barn (0-3 år) måste ha godkända badblöjbyxor på sig som slutet tätt vid midja och ben (engångsblöja är inte tillåtet)."),
};
const target = () => ({ pools: [{ name:"Barnplask", kind:"leisure", temperature:[32,32] }, { name:"Bubbelpool", kind:"leisure", temperature:[37,37] }], hours:[], visit:{ notes:[], links:[] } });
const use = async (_, fetch) => { try { return await fetch(); } catch { return undefined; } };

test("Munktell scopes family depth and separately paid warm source to exact named subpages", async () => {
  const section = target();
  await collectMunktellScopedFacts(section, null, async url => pages[url.slice(base.length)], use, stamp);
  assert.deepEqual(section.pools.map(x => [x.name, x.depth, x.temperature, x.restricted]), [
    ["Barnplask", [0,0.3], [32,32], undefined],
    ["Bubbelpool", undefined, [37,37], undefined],
    ["Varma källan i River Relax", undefined, [38,38], true],
  ]);
  assert.equal(section.pools[2].temperatureSource.checkedAt, stamp);
  assert.equal(section.visit.notes.length, 1);
  assert.equal(section.visit.links.length, 3);
  assert.deepEqual(section.hours, []);
});

test("Munktell retains reviewed family evidence on outage but does not publish an unrelated pool", async () => {
  const previous = target(), carried = target(), wrong = target();
  await collectMunktellScopedFacts(previous, null, async url => pages[url.slice(base.length)], use, stamp);
  await collectMunktellScopedFacts(carried, previous, async () => { throw Error("offline"); }, use, "2026-12-14T14:00:00Z");
  assert.deepEqual(carried, previous);
  await collectMunktellScopedFacts(wrong, null, async url => pages[url.slice(base.length)].replace("Varma källan", "Hotellpool"), use, stamp);
  assert.equal(wrong.pools.length, 2);
});

test("Munktell keeps River Relax full- and self-service calendars separate from public swimming", () => {
  const section = { ...target(), schedules: [] };
  const names = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
  const service = label => "<tr><td>" + label + "</td>" + names.map(() =>
    '<td><time datetime="10:00">10:00</time>–<time datetime="13:00">13:00</time></td>').join("") + "</tr>";
  const holiday = (label, hours) => '<div class="info-box"><h4>' + label + '</h4><div class="price-item">' +
    '<span class="price-label">Juldagen (25 Dec)</span><span class="price-value">' + hours + '</span></div></div>';
  const full = "River Relax FullService", self = "River Relax SelfService";
  const opening = '<link rel="canonical" href="' + base + 'oppettider/"><main><h1>Öppettider på Munktellbadet</h1>' +
    "<table><thead><tr><th></th>" + names.map(x => "<th>" + x + "</th>").join("") + "</tr></thead><tbody>" +
    service(full) + service(self) + "</tbody></table>" + holiday(full, "13:00-18:00") + holiday(self, "Stängt") + "</main>";
  const today = "2026-12-13", date = "2026-12-25";
  const toDate = x => x === "Juldagen (25 Dec)" ? date : undefined;
  collectMunktellRiverHours(section, undefined, opening, stamp, today, toDate);
  assert.deepEqual(section.hours, []);
  assert.equal(section.schedules.length, 2);
  assert.deepEqual(section.schedules[0].windows.filter(w => w.date === date).map(w => [w.start, w.end]), [[780, 1080]]);
  assert.ok(section.schedules[1].windows.every(w => w.date !== date));
  const retained = { ...target(), schedules: [], closure: { from: date } };
  collectMunktellRiverHours(retained, section, opening.replace("Munktellbadet</h1>", "annat bad</h1>"),
    "2026-12-13T15:00:00Z", today, toDate);
  assert.deepEqual(retained.schedules.map(x => x.checkedAt), [stamp, stamp]);
  assert.ok(retained.schedules.every(x => x.windows.every(w => w.date < date)));
});

test("Munktell verifies main pool width and accessible visitor equipment independently", async () => {
  const place = () => ({ ...target(), pools: [{ name: "50 m", kind: "lap", length: 50, lanes: 10 }] });
  const source = { ...pages,
    "bad/": page("bad/", "Bad &amp; upplevelser i Eskilstuna", "Simhallen", "Vi har 4 bassänger. En delbar 50x25 m bassäng och två multibassänger med höj- och sänkbar botten."),
    "tillganglighetsinformation-munktellbadet/": page("tillganglighetsinformation-munktellbadet/", "Tillgänglighetsinformation Munktellbadet", "Till omklädningsrummen", "Skyltarna till omklädningsrummet har punktskrift.") };
  const verified = place(), retained = place();
  await collectMunktellScopedFacts(verified, null, async url => source[url.slice(base.length)], use, stamp);
  assert.deepEqual(verified.pools[0], { name: "50 m", kind: "lap", length: 50, lanes: 10, width: 25 });
  assert(verified.visit.notes.some(note => note.includes("punktskrift")));
  await collectMunktellScopedFacts(retained, verified, () => { throw Error("offline"); }, use, "2026-12-14T14:00:00Z");
  assert.equal(retained.pools[0].width, 25);
  assert(retained.visit.notes.some(note => note.includes("punktskrift")));
});
