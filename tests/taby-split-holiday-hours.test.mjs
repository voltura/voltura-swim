import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { importMedley, medleyHours } from "../scripts/medley.mjs";

const url = "https://www.medley.se/taby-simhall/";
const taby = { id: "taby-simhall", url };
const lap = "50-m motionssim";
const row = (date, value, attrs = "") =>
  `<div class="price-item" ${attrs}><span class="price-label">${date}</span><span class="price-value">${value}</span></div>`;
const panel = (label, items) => `<section class="info-box"><h4>${label}</h4>${items}</section>`;
const weekdayCells = '<td><time datetime="06:00">06:00</time><time datetime="21:00">21:00</time></td>'.repeat(7);
const page = (rows, extra = "", canonical = url + "oppettider/") =>
  `<link rel="canonical" href="${canonical}"><main><h1>Öppettider på Täby Simhall</h1>
   <table><tbody><tr><td>${lap}</td>${weekdayCells}</tr>
    <tr><td>50-m snabbsim</td>${weekdayCells}</tr></tbody></table>${panel(lap, rows)}${extra}</main>`;
const parse = (markup, date = "2026-12-20") => medleyHours(load(markup), taby, date, date + "T11:00:00Z");
const get = (result, from, label = lap) => result.exceptions.find(row => row.from === from && row.label === label);
const weekdays = [
  ["(28 Dec)", "2026-12-28", "16:00-22:00", 960, 1320],
  ["(29 Dec)", "2026-12-29", "16:00-21:00", 960, 1260],
  ["(4 Jan)", "2027-01-04", "18:15-22:00", 1095, 1320],
  ["(5 Jan)", "2027-01-05", "19:00-21:00", 1140, 1260],
  ["(7 Jan)", "2027-01-07", "18:00-21:00", 1080, 1260]
];

test("Täby preserves both sessions and the gap on five reviewed holiday dates", () => {
  const holiday = row("Julafton (24 Dec)", "Stängt");
  const parsed = parse(page(holiday + weekdays.map(([label, , evening]) =>
    row(label, evening) + row(label, "06:00-10:00")).join("")));
  for (const [, date, , start, end] of weekdays) {
    assert.deepEqual(get(parsed, date).intervals, [{ start: 360, end: 600 }, { start, end }]);
    assert.ok(!parsed.notices.some(note => note.from === date && note.text.includes("Motstridiga")));
  }
  assert.deepEqual(get(parsed, "2026-12-24").intervals, []);
});

test("Täby leaves overlaps, hidden candidates, changed scope and competing rows unconfirmed", () => {
  const date = "(28 Dec)", first = row(date, "06:00-10:00"), second = row(date, "16:00-22:00");
  for (const markup of [
    page(first + row(date, "09:00-22:00")),
    page(first + row(date, "16:00-22:00", "hidden")),
    page(first + row(date, "Stängt")),
    page(first + row(date, "16:00-??")),
    page(first + second + row(date, "12:00-13:00")),
    page(first, panel(lap, second)),
    page(first + second, "", "https://www.medley.se/"),
  ]) {
    assert.equal(get(parse(markup), "2026-12-28").unconfirmed, true);
  }
  const split = page(first + second, panel("50-m snabbsim", first + second));
  assert.equal(get(parse(split), "2026-12-28", "50-m snabbsim").unconfirmed, true);
  assert.equal(get(parse(split, "2027-12-20"), "2027-12-28").unconfirmed, true);
});

test("An incomplete Täby sync preserves the entire verified split and still refreshes another venue", async () => {
  const d = "2026-12-20";
  const sibling = "https://www.medley.se/solna-simhall/";
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + [
    "taby-simhall", "solna-simhall", ...Array.from({ length: 10 }, (_, i) => "fixture-" + i),
  ].map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + '</div>';
  const home = '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
  const first = row("(28 Dec)", "06:00-10:00"), second = row("(28 Dec)", "16:00-22:00");
  const sync = (tabyMarkup, prior, hour) => importMedley(async target => {
    if (target.endsWith("/vara-anlaggningar/")) return directory;
    if (target === url || target === sibling) return home;
    if (target === url + "oppettider/") {
      if (!tabyMarkup) throw new Error("Source unavailable");
      return tabyMarkup;
    }
    if (target === sibling + "oppettider/") return "<table><tbody><tr><td>Simhall</td>" + weekdayCells + "</tr></tbody></table>";
    throw Error("Source unavailable");
  }, async (_, run) => { try { return await run(); } catch { return undefined; } }, prior, d + "T" + hour + ":00:00Z", d);
  const old = await sync(page(first + second), undefined, "11");
  const find = (result,id) => result.venues.find(venue => venue.id === id);
  const verified = find(old, "medley-taby-simhall");
  assert.deepEqual(get(verified.sections[0], "2026-12-28").intervals, [{start:360,end:600},{start:960,end:1320}]);
  for (const bad of [undefined, page(first), page(""), page(first + second, "", sibling)]) {
    const current = await sync(bad, {facilities:old.venues}, "12");
    assert.deepEqual(find(current, "medley-taby-simhall"), verified);
    assert.equal(find(current, "medley-solna-simhall").sections[0].sources.hours.checkedAt, d + "T12:00:00Z");
  }
});
