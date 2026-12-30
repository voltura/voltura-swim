import assert from "node:assert/strict";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { verifyMalungPosters } from "../scripts/malung-winter-hours.mjs";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";

const find = id => venues.find(venue => venue.id === id);
const canonical = id => '<link rel="canonical" href="' + (find(id).hoursUrl ?? find(id).url) + '">';
const parse = (id, html, day = "2026-12-30") =>
  parseRegistered(find(id), html, html, day, day + "T13:54:26Z").sections[0];
const on = (section, date, index = 0) => hoursFor(section, section.hours[index], date, "se");
const spans = (section, date, index = 0) => on(section, date, index)?.map(({ start, end }) => [start, end]);
const row = (...cells) => "<tr>" + cells.map(cell => "<td>" + cell + "</td>").join("") + "</tr>";

const panel = (id, title, rows) => '<section class="sv-collapsible-content"><h2 id="' + id + '">' + title + "</h2>" +
  "<div><h2>Öppettider</h2><p>" + rows.join("<br>") + "</p></div></section>";
const klaralv = canonical("klaralvsbadet") + "<main><h1>Klarälvsbadets öppettider</h1>" +
  "<h2>Öppettider under jullovet</h2><p>" +
  ["22 december öppet 15-19", "23 december öppet 10-13", "26 december öppet 10-15", "27 december öppet 12-16", "29 december öppet 10-19",
    "30 december öppet 10-13 &amp; 15-19", "31 december öppet 10-15", "2 januari öppet 10-15", "3 januari öppet 12-16", "5 januari öppet 10-19",
    "6 januari öppet 10-15", "Från den 7 januari är det ordinarie öppettider, badet öppnar för allmänhetens bad kl.15"].join("<br>") +
  "</p><p>Receptionen/kassa och insläpp stänger en halvtimme före badtidens slut.</p>" +
  panel("h-Motionssim", "Motionssim", ["Måndag: 13-18.30", "Torsdag: 19-20 (stängt 24/12 och 31/12)", "Fredag: 06-08 (stängt 25/12 och 1/1)",
    "Infaller motionssim på en röd dag eller helgdag så är det stängt.", "Ålder från 14 år."]) +
  panel("h-Pensionarsbad", "Pensionärsbad", ["Onsdag: 13-15 (6 januari trettondedag jul, ej pensionärsbad)",
    "Infaller pensionärsbad på en röd dag eller helgdag så är det stängt.", "För dig som är 65 år eller äldre kan under denna tid simma."]) +
  panel("h-Rehabbad", "Rehab-bad", ["Måndag: 13-18.30"]) + "<p>Sidan uppdaterad: 2026-12-22</p></main>";

test("Forshaga retains separately advertised lap swims and their gate after the general holiday board ends", () => {
  for (const today of ["2026-12-30", "2027-01-07", "2027-01-13"]) {
    const section = parse("klaralvsbadet", klaralv, today);
    assert.deepEqual(spans(section, "2026-12-31"), [[600, 900]]);
    assert.deepEqual(on(section, "2027-01-01"), []);
    assert.deepEqual(on(section, "2027-01-07"), [{ start: 1140, end: 1200, restricted: true, note: "Motionssim från 14 år" }]);
    assert.deepEqual(spans(section, "2027-01-08", 1), [[360, 450]]);
    assert.deepEqual(spans(section, "2027-01-11"), [[780, 1110]]);
    assert.equal(on(section, "2027-01-12"), null);
    assert.equal(on(section, "2027-03-26"), null);
  }
  assert.equal(on(parse("klaralvsbadet", klaralv.replace("h-Motionssim", "h-Rehabbad")), "2027-01-07"), null);
});

test("Forshaga keeps Wednesday pensioners separate from Epiphany and unscheduled general swimming", () => {
  const section = parse("klaralvsbadet", klaralv);
  assert.deepEqual(on(section, "2027-01-06"), [{ start: 600, end: 900 }]);
  assert.deepEqual(on(section, "2027-01-13"), [{ start: 780, end: 900, restricted: true, note: "Pensionärsbad" }]);
  assert.deepEqual(spans(section, "2027-01-13", 1), [[780, 870]]);
  assert.equal(on(parse("klaralvsbadet", klaralv.replace('id="h-Pensionarsbad"', 'hidden id="h-Pensionarsbad"')), "2027-01-13"), null);
});

const block = html => '<div class="sv-text-portlet">' + html + "</div>";
const leksand = canonical("leksandshallen") + '<main><h1>Simhall</h1><time datetime="2026-12-21T13:49:28+01:00"></time>' +
  block('<h2 id="h-Oppettiderjulnyar">Öppettider jul &amp; nyår</h2><p>Dessa tider gäller i stora och lilla bassängen under jul- och nyårshelgerna.</p>') +
  block("<table><caption>Stora bassängens öppettider 21 december - 10 januari.</caption>" + row("Dag", "Öppettider", "Receptionens öppettider") +
    Array.from({ length: 21 }, (_, i) => {
      const label = weekdays[i % 7] + " " + (i < 11 ? (i + 21) + " december" : (i - 10) + " januari");
      return [4, 10, 11].includes(i) ? row(label, "Stängt", "Stängt") : row(label, "10.00-15.30", "10.00-15.00");
    }).join("") + "</table>") +
  block('<h2 id="h-Storabassangen">Stora bassängen</h2>') +
  block('<h3 id="h-Morgonsimning">Morgonsimning</h3><p>På onsdagar och fredagar har vi morgonsimning i stora bassängen mellan 06.00-08.00. ' +
    "Vi simmar i lugn miljö med dämpad belysning. Det är också lite extra varmt och skönt i vattnet.</p>") +
  block('<h2 id="h-Lillabassangen">Lilla bassängen</h2>') + "</main>";

test("Leksand resumes the large pool's weekly morning swim without inventing small-pool or reception hours", () => {
  const section = parse("leksandshallen", leksand);
  assert.deepEqual(on(section, "2027-01-01"), []);
  assert.deepEqual(spans(section, "2027-01-06"), [[600, 930]]);
  assert.deepEqual(spans(section, "2027-01-08", 2), [[600, 930]]);
  assert.equal(on(section, "2027-01-11"), null);
  for (const day of ["2027-01-13", "2027-01-15"]) {
    assert.deepEqual(on(section, day), [{ start: 360, end: 480, note: "Morgonsimning" }]);
    assert.equal(on(section, day, 1), null);
    assert.equal(on(section, day, 2), null);
    assert.equal(publicHoursFor(section, section.hours[0], day), null);
    assert.deepEqual(spans(parse("leksandshallen", leksand, day), day), [[360, 480]]);
  }
  for (const other of [leksand.replace("h-Storabassangen", "h-Lillabassangen"), leksand.replace("<h3 ", "<h3 hidden "),
    leksand.replace("i stora bassängen", "i lilla bassängen")]) {
    assert.equal(on(parse("leksandshallen", other), "2027-01-13"), null);
  }
});

test("Åkerbobadet reads the replacement five-date indoor list, subtracting the pool exit lead from every swim", () => {
  const id = "akerbobadet";
  const html = canonical(id) + '<section class="page-content"><div class="text"><h1>Åkerbobadet</h1><p>Simhall</p>' +
    "<h2>Inomhusbassäng</h2><h3>Öppettider jullovet</h3><ul>" +
    ["Tisdag 29 december klockan 11-15", "Onsdag 30 december klockan 11-15", "Torsdag 7 januari klockan 11-17",
      "Fredag 8 januari klockan 11-17", "Lördag 9 januari klockan 11-15"].map(day => "<li>" + day + "</li>").join("") +
    "</ul><p>Poolen och kiosken stänger 30 minuter tidigare.</p><h2>Utomhusbassäng</h2><p>Onsdag 13 januari klockan 10</p>" +
    '</div><div class="date-modified"><span itemprop="dateModified">30 december 2026</span></div></section>';
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2026-12-30"), [[660, 870]]);
  assert.equal(on(section, "2027-01-06"), null);
  for (const day of ["2027-01-07", "2027-01-08"]) assert.deepEqual(spans(section, day), [[660, 990]]);
  assert.deepEqual(spans(section, "2027-01-09"), [[660, 870]]);
  assert.equal(on(section, "2027-01-13"), null);
  for (const wrong of [html.replace("Torsdag", "Onsdag"), html.replace("Inomhusbassäng", "Utomhusbassäng"),
    html.replace("<ul>", "<ul hidden>"), html.replace("30 minuter", "60 minuter")]) {
    assert.throws(() => parse(id, wrong), /Åkerbobadet/u);
  }
});

const malungId = "malung-salens-simhall";
const malung = canonical(malungId) + '<meta name="rek:moddate" content="2026-12-29T12:44:17.000Z"><main><h1>Simhallen</h1>' +
  '<div class="sv-text-portlet"><h2 id="h-Bassangtiderv522">Bassängtider v.52-2</h2></div>' +
  '<div class="sv-text-portlet">Under loven kan avvikelser i bassängtiderna förekomma.</div>' +
  '<div class="sv-image-portlet"><img src="/images/200.7fbe442f1a298512691f3e/1797866637367/Bass%C3%A4ngtider%20m%C3%A5n-ons%20utan%20simskola.jpg"></div>' +
  '<div class="sv-image-portlet"><img src="/images/200.38e8b5fa1a0421c38b97b93/1787839678053/Bass%C3%A4ngtider%20tors-s%C3%B6n%20HT%2026.jpg"></div>' +
  "<table>" + row("Veckodag", "Öppet") + Array.from({ length: 17 }, (_, i) => {
    const suffix = i === 8 ? "<br>(ingen gympa 17:30)" : i === 15 ? "<br>Trettondagsrelax<br>Relaxen öppen hela dagen." : "";
    const date = weekdays[i % 7] + " " + (i < 11 ? (i + 21) + "/12" : (i - 10) + "/1");
    return row(date + suffix, [2, 3, 4, 10, 11, 16].includes(i) ? "STÄNGT" : i === 8 ? "06.00-09.00 samt<br>13.00-20.00" : "06.00-16.00");
  }).join("") + "</table></main>";
const readMalung = (html, day, verified, prior) =>
  parseRegistered(find(malungId), html, html, day, day + "T13:00:00Z", undefined, prior, verified).sections[0];

test("Malung combines both week 52–2 public swimming posters with all 17 exact holiday dates", () => {
  for (const day of ["2026-12-30", "2027-01-13"]) {
    const section = readMalung(malung, day, true);
    assert.deepEqual(spans(section, "2026-12-29"), [[360, 540], [780, 1200]]);
    assert.deepEqual(spans(section, "2027-01-05"), [[360, 960]]);
    assert.deepEqual(on(section, "2027-01-06"), []);
    assert.deepEqual(spans(section, "2027-01-07"), [[360, 540], [900, 1200]]);
    assert.deepEqual(spans(section, "2027-01-08"), [[600, 1140]]);
    assert.deepEqual(spans(section, "2027-01-11"), [[600, 1200]]);
    assert.deepEqual(spans(section, "2027-01-12"), [[360, 540], [900, 1200]]);
    assert.deepEqual(on(section, "2027-01-13"), []);
    assert.deepEqual(spans(section, "2027-01-17"), [[540, 900]]);
    assert.equal(on(section, "2027-01-18"), null);
  }
  assert.throws(() => readMalung(malung, "2027-01-18", true), /Unverified Malung/u);
});

test("A changed Malung poster cannot renew earlier evidence or supply dates beyond Epiphany", async () => {
  const day = "2026-12-30";
  let downloads = 0;
  const verify = html => verifyMalungPosters(html, day, async (_url, format) => {
    assert.equal(format, "bytes");
    downloads++;
    return new Uint8Array([0]);
  }, (_url, check) => check());
  for (const changed of [malung.replace("v.52-2", "v.52-1"), malung.replace("1797866637367", "1797866637368"),
    malung.replace("1787839678053", "1787839678054"), malung.replace("<img ", "<img hidden ")]) {
    assert.equal(await verify(changed), undefined);
    assert.equal(on(readMalung(changed, day, true), "2027-01-07"), null);
  }
  assert.equal(downloads, 0);
  await assert.rejects(verify(malung), /Changed Malung/u);
  assert.equal(downloads, 1);
  const known = readMalung(malung, day, true);
  assert.throws(() => readMalung(malung, day, false, known), /Unverified Malung/u);
  assert.equal(on(readMalung(malung, day, false), "2027-01-07"), null);
});
