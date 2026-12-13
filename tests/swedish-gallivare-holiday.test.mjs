import { load } from "cheerio";
import assert from "node:assert/strict";
import test from "node:test";
import { gallivareDirectory as url, gallivareHoliday } from "../scripts/gallivare-holiday-hours.mjs";

const source = {url, checkedAt:"2026-12-13T04:30:01Z"}, regular = {label:"Bad",kind:"swim"};
const html = `<head><link rel="canonical" href="${new URL(url).pathname}">
<meta name="rek:moddate" content="2026-12-09T13:38:35.000Z"></head><main>
<h4>Julöppettider på Sjöparksbadet</h4>
<p>Onsdag 23/12 8,00-17,00 (motionssimning i stora bassängen 8,00-10,00)<br>
Julafton 24/12 8,00-12,00 JULAFTONSBAD<br>Juldagen 25/12 11,00-15,00<br>Annandagen 26/12 13,00-17,00</p>
<p>Onsdag 30/12 9,00-16,00 (motionssimning i stora bassängen 9,00-10,00)<br>
Nyårsafton 31/12 9,00-15,00<br>Nyårsdagen 1/1 11,00-15,00</p>
<p>Trettondagsafton 6/11 10,00-17,00<br>I övrigt gäller ordinarie öppettider</p></main>`;
const run = (page, today = "2026-12-13", prior) => gallivareHoliday(load(page), source, today, prior, regular);

test("Sjöparksbadet verifies the current seven dated holiday overrides but does not guess the conflicting date", () => {
  const holiday = run(html);
  assert.deepEqual(holiday.exceptions.map(e => [e.from, e.intervals[0].start, e.intervals[0].end]), [
    ["2026-12-23",480,1020],["2026-12-24",480,720],["2026-12-25",660,900],["2026-12-26",780,1020],
    ["2026-12-30",540,960],["2026-12-31",540,900],["2027-01-01",660,900],
  ]);
  assert.equal(holiday.notices.length, 2);
  assert.doesNotMatch(holiday.notices[0].text, /endast/iu);
  assert.match(holiday.notices[0].text, /Motionssimning i stora bassängen kl[.] 8[.]00–10[.]00/u);
  assert.deepEqual(run(html, "2027-01-02"), {exceptions:[],notices:[]});
});

test("Sjöparksbadet preserves verified holiday windows when a site change breaks the schedule", () => {
  const prior = {...run(html), sources:{hours:source}};
  const incomplete = html.replace("Julafton 24/12", "Sommarlov 24/12");
  assert.deepEqual(run(incomplete), {exceptions:[],notices:[]});
  assert.deepEqual(run(incomplete, "2026-12-13", prior), {exceptions:prior.exceptions,notices:prior.notices});
  const legacy = { ...prior, notices: prior.notices.map(n => ({ ...n, text: "Endast m" + n.text.slice(1) })) };
  assert.deepEqual(run(incomplete, "2026-12-13", legacy).notices, prior.notices);
  assert.deepEqual(run(incomplete, "2027-01-02", prior), {exceptions:[],notices:[]});
  assert.equal(run(html.replace("2026-12-09", "2027-12-09"), "2027-12-13").exceptions.length, 0);
});
