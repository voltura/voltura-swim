import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { lysekilPublicSauna, ulricehamnPublicSauna, sibbarpsPublicSauna } from "../scripts/swedish-public-kallbad.mjs";

const ly = { url: "https://lysekilkallbadhus.se/bastu/", checkedAt: "2026-12-13T10:00:00Z" };
const ul = { url: "https://www.ulricehamnskallbad.se/bad/", checkedAt: ly.checkedAt };
const canon = source => '<link rel="canonical" href="' + source.url + '">';
const toggle = (title, body) => '<section class="et_pb_toggle"><h4 class="et_pb_toggle_title">' + title +
  '</h4><div class="et_pb_toggle_content">' + body + '</div></section>';
const lyRows = [
  ["Måndag", "Dam 07-14, Herr 14-18, Mix 18-20"],
  ["Tisdag", "Herr 14-16, Städtid 16-18, Dam 18-20"],
  ["Onsdag", "Dam 10-14, Herr 14-17, Dam 17-20"],
  ["Torsdag", "Städtid 07-12, Dam 12-15, Herr 15-17, Dam 17-20"],
  ["Fredag", "Herr 07-10, Dam 10-14, Mix 14-20"],
  ["Lördag", "Dam 07-12, Herr 12-15, Mix 15-20"],
  ["Söndag", "Mix 08-12, Dam 12-15, Herr 15-20"],
];
const lyFixture = canon(ly) + toggle("Bastutider", "<p><strong>Gäller från och med 1 april 2026</strong></p>" +
  lyRows.map(([name, value]) => "<p><strong>" + name + "</strong><br>" + value + "</p>").join("") +
  "<p><strong>Bokningsbart alla dagar klockan 20-22 för medlemmar.</strong></p>") +
  toggle("Pris för icke-medlemmar", '<p>Icke-medlemmar kan prova på att bada med eller utan bastu vid enstaka tillfällen under ordinarie öppettider. ' +
  'Efter Swish-betalning skickas koden till din e-postadress.</p><a href="https://forms.moln-it.se/lysekilskallbadhus_enstaka_bastubad/">Betala</a>') +
  toggle("Trivselregler", "<p>Här gäller nakenbad.</p>");
const ulFixture = canon(ul) + "<main><p>Därför är Ulricehamns Kallbadhus öppet varje dag mellan 06:00 – 22:00, året om – utan undantag.</p>" +
  "<p>Vuxna och barn över 12 år – 85 kr per person.</p><p>Du kan betala med bankkort direkt vid dörren.</p></main>";

test("Lysekil lists only public named sauna sessions, never private member booking or cleaning", () => {
  const run = html => lysekilPublicSauna(load(html), {}, ly, "2026-12-13");
  const groups = run(lyFixture).hours;
  assert.equal(groups.length, 3);
  assert.deepEqual(groups.find(x => x.label === "Herrbastu").week[1], [{ start: 840, end: 960, note: "Herrbastu" }]);
  assert.deepEqual(groups.find(x => x.label === "Mixbastu").week[0], [{ start: 1080, end: 1200 }]);
  assert.ok(groups.every(x => x.week.flat().every(slot => slot.end <= 1200)));
  assert.throws(() => run(lyFixture.replace("Icke-medlemmar kan prova", "Endast medlemmar får")));
  assert.throws(() => run(lyFixture.replace("Städtid 16-18", "Mix 15-17")), /overlapping/);
});

test("Ulricehamn confirms public seasonless swimming only from its exact published door-access terms", () => {
  const run = html => ulricehamnPublicSauna(load(html), {}, ul);
  assert.deepEqual(run(ulFixture).hours[0].week, Array.from({ length: 7 }, () => [{ start: 360, end: 1320 }]));
  assert.throws(() => run(ulFixture.replace("betala med bankkort direkt vid dörren", "endast årskort")));
  assert.throws(() => run(ulFixture.replace(ul.url, ly.url)));
});

const sib = { url: "https://www.sibbarpkallbadhus.se/ppettider-priser", checkedAt: ly.checkedAt };
const block = (title, rows) => '<div class="sqs-html-content"><h2>' + title + '</h2>' +
  rows.map(row => "<p>" + row + "</p>").join("") + '</div>';
const sibFixture = canon(sib) + "<title>Sibbarps Kallbadhus</title><main>" + block("Öppettider", [
  "VINTERTID 1 OKT- 31 MARS", "Måndag kl 10-19", "Tisdag kl 10 -19", "Onsdag kl 10-20",
  "Torsdag kl 10-19", "Fredag kl 10-20, Mix 17-20 med badkläder", "Lördag / Söndag kl 10-17", "Helgdagar kl 10-17",
  "SOMMARTID", "1 APRIL -30 SEP", "Måndag kl 09-20", "Tisdag kl 09-20", "Onsdag kl 09-20",
  "Torsdag kl 09-20", "Fredag kl 09-17, Mixat 17-20 med badkläder", "Lördag / Söndag kl 09-17", "Helgdagar kl 09-17",
]) + block("Stängdagar 2026", ["Julafton", "Nyårsafton - Dock öppet för event"]) +
  '<div class="sqs-html-content"><p>Vuxen</p><p>Engångsbesök 87:-</p></div></main>';

test("Sibbarps seasonal and holiday public swims exclude separately marketed New Year's Eve event", () => {
  const run = (html, date = "2026-12-13") => sibbarpsPublicSauna(load(html), {}, sib, date);
  const x = run(sibFixture);
  const rows = new Map(x.exceptions.map(row => [row.from, row.intervals]));
  assert.deepEqual(rows.get("2026-12-24"), []);
  assert.deepEqual(rows.get("2026-12-31"), []);
  assert.deepEqual(rows.get("2027-01-01"), [{ start: 600, end: 1020 }]);
  assert.deepEqual(rows.get("2027-06-06"), [{ start: 540, end: 1020 }]);
  assert.equal(x.hours.find(g => g.validFrom === "2027-04-01").week[4][1].note, "Mix med badkläder");
  assert.ok(x.notices.some(n => n.from === "2026-12-31"));
  const future = run(sibFixture, "2027-11-01");
  assert.ok(!future.exceptions.some(n => n.from === "2027-12-31"));
  assert.throws(() => run(sibFixture.replace("Måndag kl 10-19", "Fredag kl 10-19")), /weekday/);
});
