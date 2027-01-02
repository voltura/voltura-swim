import assert from "node:assert/strict";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import * as sourceResponse from "../scripts/source-response.mjs";
import { hotelSpaBrowserSource } from "../scripts/hotel-spa-browser-source.mjs";
import { collectTrampoolinSessions, trampoolinFacilitiesUrl } from "../scripts/trampoolin-sessions.mjs";
import trampoolinSample from "./fixtures/trampoolin-public-sample.json" with { type: "json" };
import { load } from "cheerio";
import * as gullringens from "../scripts/gullringen-holiday-edition.mjs";
import { ulricehamnChristmas } from "../scripts/ulricehamn-christmas.mjs";
import { strangnasWinterHours } from "../scripts/larslunda-holiday.mjs";
import { osterasChristmas } from "../scripts/osteras-christmas.mjs";
import { ljungbyWinterEdition } from "../scripts/ljungby-winter-edition.mjs";
import { vanningenTeachingChristmas } from "../scripts/vanningen-christmas.mjs";
import { parseLudvikaRelax } from "../scripts/ludvika-relax-hours.mjs";
import { nolhagaChristmas } from "../scripts/nolhaga-holiday-hours.mjs";
import { malaWinterEdition, malaWinterUrl } from "../scripts/mala-winter-edition.mjs";
import { parseHogevallHolidayDiving, parseHogevallHolidayFamily } from "../scripts/hogevall-holiday-diving.mjs";
import { parseMaserhallenRelaxHoliday } from "../scripts/maserhallen-relax-hours.mjs";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { addDays, hoursFor } from "../src/availability.ts";

const reviewed = "2026-12-30";
const venue = id => venues.find(item => item.id === id);
const parse = (id, html, { today = reviewed, previous, facts = html, special, calendar, evening } = {}) =>
  parseRegistered(venue(id), html, facts, today, today + "T04:20:00Z", special, previous, calendar, evening).sections[0];
const row = (...cells) => "<tr>" + cells.map(cell => "<td>" + cell + "</td>").join("") + "</tr>";
const on = (section, date, index = 0) => hoursFor(section, section.hours[index], date, "se");
const spans = (section, date, index = 0) => on(section, date, index)?.map(({ start, end }) => [start, end]);

test("Himlabadet keeps both whole-hour lap sessions without opening through the break", () => {
  const panel = (title, rows) => '<section class="sk-collapse"><h3>' + title + "</h3><table>" + rows + "</table></section>";
  const week = row("Måndag – söndag", "09.00-18.00");
  const html = panel("Avvikande öppettider", row("", "Äventyr", "Motionssim inne") + row("23 december 2026", "10-19", "08-10, 17-20")) +
    panel("Äventyrsbadet", week) + panel("Motionssim i motions- och träningsbassängen", week);
  const section = parse("himlabadet", html);
  assert.deepEqual(spans(section, "2026-12-23", 1), [[480, 600], [1020, 1200]]);
  assert.deepEqual(spans(section, "2026-12-23"), [[600, 1140]]);
  assert.throws(() => parse("himlabadet", html.replace("17-20", "17-29")), /Invalid published hours/u);
});

const tierp = (title, description, body, rule) => '<main><div class="lp-decoration-facts"><h2>Öppettider våren 2027</h2>' +
  '<div class="sv-collapsible-content"><h3>' + title + "</h3><p>" + description + "</p><table><caption>Dag</caption>" +
  body + "</table><p>" + rule + "</p></div></div></main>";

test("Vendelbadet recognizes från13 januari and excludes the reserved swim school interval", () => {
  const html = tierp("Vendelbadet", "Öppettiderna gäller från13 januari",
    row("Tisdag", "14.30-17.00<br>17.00-19.15*<br>19.15-21.00 Motionssim"),
    "Kassan och bassängerna stänger 15 minuter före utsatt stängningstid. " +
    "*Under veckorna 2-12 (ej v8) pågår simundervisning och hela bassängen är reserverad.");
  const section = parse("vendelbadet", html);
  assert.deepEqual(spans(section, "2027-01-19"), [[870, 1020], [1155, 1245]]);
  assert.equal(on(section, "2027-02-23")[1].start, 1020);
  assert.throws(() => parse("vendelbadet", html.replace("från13", "från33")), /season dates/u);
});

test("Björkängsbadet starts the new Friday timetable on 8/1 and limits Saturday swimming to the listed dates", () => {
  const section = parse("bjorkangsbadet", tierp("Björkängsbadet", "Öppettiderna börjar gälla 8/1",
    row("Fredagar", "16.30-18.30 Bad<br>18.30-19.15 Motionssim") +
    row("Lördagar<br>9/1, 6/2", "13.00-16.15 Bad/motionssim"), ""));
  assert.deepEqual(spans(section, "2027-01-08"), [[990, 1110], [1110, 1155]]);
  assert.deepEqual(spans(section, "2027-01-09"), [[780, 975]]);
  assert.deepEqual(spans(section, "2027-01-16"), []);
  assert.deepEqual(spans(section, "2027-02-06"), [[780, 975]]);
});

const aspen = () => parse("aspenbadet", tierp("Aspenbadet", "Öppettiderna gäller från 13 januari",
  row("Tisdag", "06.00-09.00*** Endast motionssim<br>16.00-20.00*") + row("Onsdag", "16.00-20.00* Endast motionssim"),
  "* Kassan och bassängerna stänger 30 min före utsatt tid."));
test("Aspenbadet does not project the spring week through summer and autumn", () => {
  assert.equal(on(aspen(), "2027-07-14"), null);
  assert.equal(on(aspen(), "2027-11-03"), null);
});
test("Aspenbadet retains the lap-only qualification of morning and Wednesday sessions", () => {
  assert.deepEqual(on(aspen(), "2027-01-19"), [{ start: 360, end: 540, note: "Endast motionssim" }, { start: 960, end: 1170 }]);
  assert.deepEqual(on(aspen(), "2027-01-13"), [{ start: 960, end: 1170, note: "Endast motionssim" }]);
});

test("Ösmo accepts punctuated closures and starts the new weekly programme in ISO week 2", () => {
  const html = '<link rel="canonical" href="/uppleva/se--gora/osmo-simhall"><main><h1>Ösmo simhall</h1>' +
    '<div class="sv-collapsible-content"><h2>Ordinarie öppettider</h2><div class="sv-vertical sv-layout env-collapse"><div class="sv-text-portlet">' +
    "<p>Dessa tider gäller från vecka 2 2027. Obs - den 11 januari är simhallen helt stängd.</p>" +
    "<p>Måndagar<br>Stängt.</p><p>Tisdagar<br>Klockan 06.00-08.00 Motionssim</p><p>Onsdagar<br>Klockan 14.00-19.00 Allmänheten</p>" +
    "<p>Torsdagar<br>Stängt.</p><p>Fredagar<br>Klockan 13.15-18.00 Allmänheten</p>" +
    "<p>Lördagar<br>Klockan 11.00-15.00 Allmänheten</p><p>Söndagar<br>Stängt.</p></div></div></div>" +
    '<p>Sidan senast ändrad: <time datetime="2026-12-23T12:00:00+01:00">2026-12-23</time></p></main>';
  const result = parse("osmo-simhall", html, { today: "2027-01-09" });
  assert.equal(on(result, "2027-01-09"), null);
  assert.deepEqual(on(result, "2027-01-11"), []);
  assert.deepEqual(spans(result, "2027-01-12", 1), [[360, 480]]);
  assert.deepEqual(on(result, "2027-01-17"), []);
  assert.throws(() => parse("osmo-simhall", html.replace("Stängt.", "Osäkert."), { today: "2027-01-09" }), /Ösmo/u);
});

test("Nässjö accepts expired holiday rows rolling off and still requires every upcoming date", () => {
  const holiday = Array.from({ length: 13 }, (_, index) => {
    const date = addDays("2026-12-28", index);
    const time = [4, 6, 9].includes(index) ? "Stängt" : [0, 1, 2, 10, 11].includes(index) ? "09.00 - 20.30" : "10.00 - 14.30";
    return weekdays[index % 7] + " " + Number(date.slice(8)) + "/" + Number(date.slice(5, 7)) + ": " + time;
  });
  const html = '<link rel="canonical" href="' + venue("nassjo-simhall").hoursUrl + '"><main><h1>Simhallens öppettider</h1>' +
    "<div><h2>Ändrade öppettider</h2><p>" + holiday.join("<br>") + "</p></div><table><caption>Öppettider Simhallen</caption>" +
    weekdays.map(day => row(day, "14.00 - 20.30", "20.00 Kassan stänger")).join("") + "</table></main>";
  const result = parse("nassjo-simhall", html);
  assert.deepEqual(spans(result, "2026-12-31"), [[600, 870]]);
  assert.equal(on(result, "2026-12-31", 1), null);
  assert.deepEqual(on(result, "2027-01-01"), []);
  assert.throws(() => parse("nassjo-simhall", html.replace(holiday[9], "")), /Incomplete Nässjö/u);
});

test("Malå accepts the December 22 revision without publishing private sessions as public swims", () => {
  const block = (title, dates, clocks) => "<p>" + title + "<br>" +
    dates.map(date => date + " kl. " + clocks).join("<br>") + "</p>";
  const html = '<link rel="canonical" href="' + malaWinterUrl + '"><main><article class="article">' +
    "<h1>ÖPPETTIDER MALÅ SIMHALL JULLOV</h1>" +
    block("Öppettider för allmänheten enligt nedan,", ["Måndag 21/12", "Tisdag 22/12", "Onsdag 23/12", "Måndag 28/12",
      "Tisdag 29/12", "Onsdag 30/12", "Måndag 4/1", "Tisdag 5/1", "Onsdag 6/1", "Torsdag 7/1", "Fredag 8/1"], "12:00-16:00") +
    block("Bokningsbara tider enligt nedan,", ["Torsdag 24/12", "Fredag 25/12", "Lördag 26/12", "Torsdag 31/12",
      "Fredag 1/1", "Lördag 2/1"], "09:00-16:00") +
    block("Motionssim", ["Tisdag 22/12", "Tisdag 29/12", "Tisdag 5/1", "Torsdag 7/1"], "06:30-08:00<br>kl. 16:00-22:00") +
    "<p>Övriga dagar/tider som ej nämnts ovan är simhallen stängd.</p></article><footer>Senast uppdaterad den 22 december 2026</footer></main>";
  const read = body => malaWinterEdition(venue("mala-simhall"), body, reviewed,
    ["Allmänt bad", "Motionssim"].map(label => ({ label, kind: "swim" })));
  const result = read(html);
  assert.deepEqual(result.exceptions.find(item => item.from === reviewed).intervals, [{ start: 720, end: 960 }]);
  assert.deepEqual(result.exceptions.find(item => item.from === "2026-12-31").intervals, []);
  assert.ok(result.notices.some(item => item.from === "2026-12-31" && item.text.includes("09:00–16:00")));
  assert.throws(() => read(html.replace("22 december 2026", "22 december 2025")), /Unrecognized Malå/u);
});

function nolhagaFixture({ extras = "", weekend = "" }) {
  const source = { url: "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/oppettiderpriser/" };
  const hours = ["Reception", "Mjörn", "Färgen", "Upplevelsebad"].map((label, index) => ({ label, kind: index ? "swim" : "entry" }));
  const rows = Array.from({ length: 19 }, (_, index) => {
    const day = addDays("2026-12-21", index);
    return "<h2>" + weekdays[index % 7] + " " + Number(day.slice(8)) + (day.slice(5, 7) === "12" ? " dec" : " jan") + "</h2>" +
      "<p>Reception: kl. 12–19<br>Motionssim: kl. 13–20* i stora bassängen Mjörn.<br>Upplevelsebad och relax: kl. 13–20*<br>" +
      "Receptionen stänger kl. 19 så hämta ut ditt armband innan dess.</p>" + (day === reviewed ? extras : "");
  });
  const html = '<link rel="canonical" href="' + source.url + '"><time datetime="2026-12-28T15:00:00"></time>' +
    '<div><h2>Öppettider jul (v.52–1)</h2></div><div class="c-accordion">' + rows.join("") + weekend + "</div>";
  return nolhagaChristmas(load(html), source, reviewed, hours);
}
test("Nolhaga accepts the added weekend references only when both days explicitly use regular hours", () => {
  const weekend = ["Lördag 9 jan", "Söndag 10 jan"].map(day => "<h2>" + day + "</h2><p>Öppet som vanligt, se ordinarie öppettider</p>").join("");
  assert.equal(nolhagaFixture({ weekend }).at(-1).from, "2027-01-08");
  assert.throws(() => nolhagaFixture({ weekend: weekend.replace("Öppet som vanligt", "Stängt") }), /weekend/u);
});
test("Nolhaga class lists cannot add Hydrohex or water training to the public pool schedule", () => {
  const extras = "<p>Träningspass i kombibassängen Färgen:<br>kl. 10–11 Vattenträning med/utan instruktör (se bokning).<br>kl. 19–19.45 Hydrohex</p>";
  assert.deepEqual(nolhagaFixture({ extras }), nolhagaFixture({}));
  assert.throws(() => nolhagaFixture({ extras: extras.replace("Hydrohex", "Okänt") }), /basin label/u);
});

function gullmarsborgFixture(firstDay = "2026-12-28", short = true, obstacle = "21/12 - 10/1") {
  let records = "";
  let date = firstDay;
  while (date <= "2027-01-10") {
    const name = weekdays[(new Date(date).getUTCDay() + 6) % 7];
    records += "<p>" + (short ? name.slice(0, 3) : name) + " " + Number(date.slice(8)) + "/" + Number(date.slice(5, 7)) + "</p>" +
      "<p>Kassa/insläpp 11.00-14.30</p><p>11.00-15.00 Lek</p><p>11.00-15.00 Gymmet</p>";
    date = addDays(date, 1);
  }
  return '<main><div><div class="sv-text-portlet"><h2>Avvikande öppettider JULLOVET 19/12 - 10/1</h2></div>' +
    "<p>Gullmarsborg jullovet 2026/2027</p><p>Hinderbanan är i bassängen " + obstacle + "</p>" + records + "</div></main>";
}
test("Gullmarsborg keeps remaining days when the operator removes last week's rows", () => {
  const section = parse("gullmarsborgs-simhall", gullmarsborgFixture("2026-12-28", false));
  assert.deepEqual(spans(section, reviewed, 1), [[660, 900]]);
  assert.throws(() => parse("gullmarsborgs-simhall", gullmarsborgFixture("2026-12-31", false)), /Missing Gullmarsborg/u);
});
test("Gullmarsborg recognizes three-letter day names without accepting a mismatched weekday", () => {
  const html = gullmarsborgFixture("2026-12-19");
  const section = parse("gullmarsborgs-simhall", html);
  assert.deepEqual(spans(section, "2027-01-02", 0), [[660, 870]]);
  assert.deepEqual(on(section, "2027-01-02", 2), []);
  assert.throws(() => parse("gullmarsborgs-simhall", html.replace("lör 2/1", "sön 2/1")), /weekday/u);
});
test("Gullmarsborg reads the obstacle course end date written with t.o.m.", () => {
  const result = parse("gullmarsborgs-simhall", gullmarsborgFixture("2026-12-19", false, "21/12 t.o.m. 10/1"));
  assert.ok(result.notices.some(item => item.from === "2026-12-21" && item.to === "2027-01-10" && item.text.includes("Hinderbanan")));
});

const panel = (title, body) => '<div><div class="sv-script-portlet"><div class="sol-js-collapsible-header"><h2>' + title +
  '</h2></div></div><div class="sol-decoration-expand"><div class="sv-decoration-content">' + body + "</div></div></div>";
const datedHeader = row("Dag", "Bad och lek", "Motionssim", "Träning");
const regularJonkoping = (label = "Motionssim", extra = "") => panel("Öppettider från den 12 januari 2027",
  "<h3>Receptionens öppettider från den 12 januari</h3><p>Måndag–söndag 15.00–19.30</p><table>" +
  row("Dag", "Bad och lek", label, "Träning") + weekdays.map((day, i) => i === 1 ?
    row(day + " Kvinnokväll från 16 år", "15.00-18.00", "15.00-18.00<br>18.00-20.30", "08.00-18.00<br>18.00-20.30") :
    row(day, i ? "15.00-20.00" : "Stängt", "15.00-20.00", "10.00-20.00")).join("") + "</table>" + extra);
const winterJonkoping = () => {
  const dates = ["Mån 4/1", "Tis 5/1", "Ons 6/1", "Tor 7/1", "Fre 8/1", "Lör 9/1 och sön 10/1", "Mån 11/1"];
  return panel("Öppettider vecka 1 samt måndag vecka 2, 4-11/1", "<p>Receptionens öppettider<br>" +
    dates.map((day, index) => day + (index === 6 ? " stängt" : " 12.00-16.30")).join("<br>") + "</p><table>" +
    datedHeader + dates.map((day, index) => row(day, ...Array(3).fill(index === 6 ? "Stängt" : "12.00-17.00"))).join("") + "</table>");
};
const jonkoping = (body, id = "stadsgardsbadet", today = "2027-01-12") => parse(id, "<main>" + body + "</main>", { today });

test("Stadsgårdsbadet reads the current dated table before the ordinary week", () => {
  const body = "<p>Receptionens öppettider 28 december till 3 januari<br>Lördag 2/1 - söndag 3/1 kl 12.00-16.30</p>" +
    "<table>" + datedHeader + row("Lör 2/1 och sön 3/1", "12.00-17.00", "12.00-17.00", "12.00-17.00") + "</table>" +
    winterJonkoping() + regularJonkoping();
  const result = jonkoping(body, "stadsgardsbadet", "2027-01-02");
  assert.deepEqual(spans(result, "2027-01-03"), [[720, 1020]]);
  assert.deepEqual(spans(result, "2027-01-03", 3), [[720, 990]]);
  assert.throws(() => jonkoping(body.replace("Lör 2/1", "Tis 2/1"), "stadsgardsbadet", "2027-01-02"), /Invalid Jönköping/u);
});
test("Stadsgårdsbadet does not discard the eighth holiday date on the second Monday", () => {
  const body = regularJonkoping() + winterJonkoping();
  const section = jonkoping(body, "stadsgardsbadet", "2027-01-04");
  assert.deepEqual(on(section, "2027-01-11"), []);
  assert.deepEqual(on(section, "2027-01-11", 3), []);
  assert.deepEqual(spans(section, "2027-01-04"), [[720, 1020]]);
  assert.throws(() => jonkoping(body.replace("Mån 11/1 stängt", ""), "stadsgardsbadet", "2027-01-04"), /Incomplete/u);
});
test("Stadsgårdsbadet keeps the women-only evening restriction on the training column", () => {
  const result = jonkoping(regularJonkoping());
  assert.equal(on(result, "2027-01-12", 2)[1].restricted, true);
  assert.match(on(result, "2027-01-12", 2)[1].note, /Kvinnokväll från 16 år/u);
  assert.equal(on(result, "2027-01-12", 2)[0].restricted, undefined);
});
test("Norrahammar maps the new Simning column to the swimming programme", () => {
  const section = jonkoping(regularJonkoping("Simning"), "norrahammar-sportcenter");
  assert.deepEqual(spans(section, "2027-01-18"), [[900, 1200]]);
  assert.deepEqual(on(section, "2027-01-18", 1), []);
});
test("Norrahammar removes the posted water exercise classes only from lap swimming in weeks 3 to 17", () => {
  const classes = "<p>Vattengympa vecka 3-17 (ingår i badavgiften)<br>Måndag kl. 15.30-16.15<br>Torsdag kl. 18.45-19.30<br>" +
    "Under vattengympan är det ingen motionssimning.</p>";
  const section = jonkoping(regularJonkoping("Motionssim", classes), "norrahammar-sportcenter");
  assert.deepEqual(spans(section, "2027-01-18"), [[900, 930], [975, 1200]]);
  assert.deepEqual(spans(section, "2027-01-21"), [[900, 1125], [1170, 1200]]);
  assert.deepEqual(spans(section, "2027-01-21", 1), [[900, 1200]]);
  assert.deepEqual(spans(section, "2027-01-14"), [[900, 1200]]);
});
const holidayPane = panel("Öppettider helgdagar", "<p>Öppettiderna gäller receptionen. " +
  "Badtiden upphör 30 minuter efter receptionen har stängt.</p><p>Vi har även stängt från början av juni till början på september.</p>" +
  "<ul><li>Långfredag 12.00-16.30</li><li>Julafton stängt</li></ul>");
test("Jönköping holiday entry hours limit bathing without opening unlisted sessions", () => {
  const result = jonkoping(regularJonkoping() + holidayPane);
  assert.deepEqual(spans(result, "2027-03-26", 3), [[720, 990]]);
  assert.deepEqual(spans(result, "2027-03-26"), [[900, 1020]]);
  assert.deepEqual(on(result, "2027-12-24"), []);
});
test("Jönköping keeps ordinary weekly hours out of the announced summer shutdowns", () => {
  const result = jonkoping(regularJonkoping() + holidayPane);
  assert.deepEqual(on(result, "2027-07-14"), []);
  assert.deepEqual(on(result, "2027-08-12", 3), []);
  assert.deepEqual(spans(result, "2027-05-04", 1), [[900, 1080]]);
});
test("Rosenlundsbadet does not let the diving pool's weekend hours extend reception", () => {
  const holidayNames = ["Nyårsdagen", "Trettondedag jul", "Skärtorsdag", "Långfredag", "Påskafton", "Påskdagen",
    "Annandag påsk", "Första maj", "Kristi himmelsfärdsdag", "Nationaldagen", "Midsommarafton", "Midsommardagen",
    "Alla helgons dag", "Julafton", "Juldagen", "Annandag jul", "Nyårsafton"];
  const html = '<link rel="canonical" href="' + venue("rosenlundsbadet").hoursUrl + '"><main><h1>Öppettider och kontakt</h1>' +
    panel("Öppettider från den 11 januari 2027", "<h3>Receptionens öppettider</h3><p>Måndag–söndag 10.00–17.00</p>" +
      "<table>" + row("Dag", "Öppettider") + weekdays.map(day =>
        row(day, "Motionssim och träning: kl. 10.00–17.30. Äventyrsbad: kl. 10.00–17.30.")).join("") +
      "</table><p>Hoppbassängen är öppen för allmänheten:<br>Lördag och söndag 10.00–17.30.</p>") +
    panel("Avvikande öppettider i samband med helgdagar", "<p>Öppettiderna gäller receptionen. " +
      "Badtiden upphör 30 minuter efter receptionen har stängt.</p><ul>" +
      holidayNames.map(name => "<li>" + name + " 10.00–17.00</li>").join("") + "</ul>") +
    panel("Avvikande öppettider i bassäng 2027", "<p>Under nedanstående datum, tider och bassänger är det stängt för allmänheten.</p>" +
      "<table>" + row("Datum", "Tid", "Bassäng", "Aktivitet") + row("Lör 20/2", "10.00-11.30", "Hoppbassängen", "Tävling") + "</table>") +
    "</main>";
  const section = parse("rosenlundsbadet", html, { today: "2027-01-12" });
  assert.deepEqual(spans(section, "2027-01-17", 2), [[600, 1020]]);
  assert.deepEqual(spans(section, "2027-01-17", 0), [[600, 1050]]);
});


function clubWinter(id) {
  const skogas = id === "skogas-simhall";
  const ordinary = weekdays.map(day => row(day + "ar", "10:00-14:00", "Familjebad")).join("");
  const tables = Array.from({ length: 3 }, (_, week) => {
    const rows = weekdays.map((day, offset) => {
      const date = addDays("2026-12-21", week * 7 + offset);
      const label = day + " " + Number(date.slice(8)) + (week === 0 || (week === 1 && offset < 4) ? " dec" : " jan");
      if (skogas && date === "2026-12-23") {
        return row(label, "12:45-15:45<br>16:00-21:00<br>20:00-20: 45", "Kvinnosim *<br>Motionssim<br>Vattengympa POWER");
      }
      if (skogas && date === reviewed) return row(label, "12:45-15:45<br>14:30-15:00", "Kvinnosim*<br>Vattengympa Kvinnor");
      if (date === "2026-12-31" || date === "2027-01-01" || date === "2027-01-05") return row(label, "Stängt", "");
      return row(label, week === 2 ? "10:00-19:15" : "11:00-19:30", "Familjebad");
    });
    return "<table>" + rows.join("") + "</table>";
  });
  return "<main><div><h2>Avvikande öppettider V 52-1</h2>" +
    (skogas ? "<p>Insläpp stänger 30min före bassängtidens slut.</p>" : "") + tables.join("") +
    "</div><div><h2>Ordinarie öppettider HT 2026</h2><table>" + ordinary + "</table></div></main>";
}
test("Skogås separates women-only swim and admission from exercise classes despite a space in a clock", () => {
  const html = clubWinter("skogas-simhall");
  const section = parse("skogas-simhall", html);
  assert.deepEqual(on(section, reviewed), [{ start: 765, end: 945, restricted: true, note: "Kvinnosim" }]);
  assert.deepEqual(on(section, reviewed, 1), [{ start: 765, end: 915, restricted: true, note: "Kvinnosim" }]);
  assert.throws(() => parse("skogas-simhall", html.replace("20:00-20: 45", "20:00-20: 99")), /Invalid/u);
});
test("Vårby uses each week of the published timetable instead of repeating December 21", () => {
  const html = clubWinter("varby-simhall");
  const section = parse("varby-simhall", html);
  assert.deepEqual(spans(section, "2026-12-28"), [[660, 1170]]);
  assert.deepEqual(spans(section, "2027-01-04"), [[600, 1155]]);
  assert.deepEqual(on(section, "2027-01-05"), []);
  assert.equal(on(section, "2027-01-11"), null);
  assert.throws(() => parse("varby-simhall", html.replace("tisdag 5 jan", "tisdag 6 jan")), /Invalid Södertörn/u);
});

const forshaga = "<main><h2>Öppettider under jullovet</h2><p>" +
  ["22 december öppet 15-19", "23 december öppet 10-13", "26 december öppet 10-15", "27 december öppet 12-16", "29 december öppet 10-19",
    "30 december öppet 10-13 &amp; 15-19", "31 december öppet 10-15", "2 januari öppet 10-15", "3 januari öppet 12-16", "5 januari öppet 10-19",
    "6 januari öppet 10-15", "Från den 7 januari är det ordinarie öppettider"].join("<br>") +
  "</p><h2>Allmänhetens bad är för alla</h2><p>Receptionen/kassa och insläpp stänger en halvtimme före badtidens slut.</p>" +
  "<h2>Öppettider</h2><p>Måndag: 13-18.30<br>Torsdag: 19-20 (stängt 24/12 och 31/12)<br>Fredag: 06-08 (stängt 25/12 och 1/1)</p>" +
  "<p>Under tiden för motionssim är belysningen dämpad. Ålder från 14 år.</p>" +
  "<h2>Öppettider</h2><p>Onsdag: 13-15 (6 januari trettondedag jul, ej pensionärsbad)</p>" +
  "<p>Sidan uppdaterad: 2026-12-22</p></main>";
test("Klarälvsbadet accepts a complete holiday-only edition without extending it into the regular term", () => {
  const section = parse("klaralvsbadet", forshaga);
  assert.deepEqual(spans(section, "2026-12-31"), [[600, 900]]);
  assert.deepEqual(spans(section, "2026-12-31", 1), [[600, 870]]);
  assert.deepEqual(on(section, "2027-01-01"), []);
  assert.equal(on(section, "2027-01-07"), null);
  assert.throws(() => parse("klaralvsbadet", forshaga.replace("5 januari öppet 10-19", "")), /Incomplete Klarälvsbadet/u);
});
test("Klarälvsbadet retains the separately advertised senior and age-limited swim times during the break", () => {
  const section = parse("klaralvsbadet", forshaga);
  assert.deepEqual(on(section, reviewed)[1], { start: 780, end: 900, restricted: true, note: "Pensionärsbad" });
  assert.deepEqual(on(section, "2027-01-04"), [{ start: 780, end: 1110, restricted: true, note: "Motionssim från 14 år" }]);
  assert.deepEqual(spans(section, "2027-01-06"), [[600, 900]]);
});

const canonical = id => '<link rel="canonical" href="' + (venue(id).hoursUrl ?? venue(id).url) + '">';

test("Västra Ingelstad retains the six Christmas overrides when water gymnastics publishes its own restart", () => {
  const id = "badhuset-vastra-ingelstad";
  const html = canonical(id) + '<main><time datetime="2026-12-29T13:04:06+01:00"></time>' +
    '<div class="sv-text-portlet-content"><h2>Aktuellt på badhuset</h2><p>Öppettider i jul</p><p>' +
    ["24/12 julafton stängt", "25/12 juldagen stängt", "26/12 annandag jul öppet kl 10.00 - 15.00",
      "31/12 nyårsafton stängt", "1/1 nyårsdagen stängt", "6/1 trettonde dag jul öppet kl 10.00 - 15.00",
      "Övriga dagar öppet enligt ordinarie öppettider", "Vattengymnastiken startar den 20/1 2027"].join("<br>") +
    "</p></div><table>" + weekdays.map(d => row(d, "12.00–16.00")).join("") + "</table></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2027-01-06"), [[600, 900]]);
  assert.deepEqual(spans(section, "2027-01-20"), [[720, 960]]);
  assert.throws(() => parse(id, html.replace("Vattengymnastiken", "Simhallen")), /Incomplete Västra Ingelstad/u);
});

test("Skönvikshallen accepts the revised holiday edition beginning on December 22", () => {
  const id = "skonvikshallen";
  const html = canonical(id) + '<main><article id="article"><h1 id="page-title">Simhall och bastu</h1></article>' +
    '<span class="c-signature__updated"><time class="c-date" datetime="2026-12-21T10:05:15"></time></span>' +
    '<div class="c-accordion__section"><span class="c-accordion__button-column">Avvikande öppettider</span>' +
    '<div class="c-accordion__content"><h2>Öppettider under jul och nyår</h2><h3>Skönvikshallen</h3><p>' +
    ["22 december kl. 12.00-20.00", "23 december kl. 15.00-18.00", "24-26 december STÄNGT", "27 december kl. 09.00-15.00",
      "28 december STÄNGT", "29 december kl. 12.00-20.00 och morgonsim kl. 06.15-07.30", "30 december kl. 12.00-18.00",
      "31 december – 1 januari STÄNGT", "2-3 januari kl. 09.00-15.00", "4 januari STÄNGT",
      "5 januari kl. 12.00-18.00 och morgonsim kl. 06.15-07.30", "6 januari STÄNGT",
      "Från 7 januari gäller ordinarie öppettider"].join("<br>") +
    "</p><h3>Skönviks varmbad</h3></div></div><h2>Öppettider bad</h2><ul><li>Tisdag kl. 15.00-20.00</li></ul></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2027-01-05"), [[375, 450], [720, 1080]]);
  assert.deepEqual(spans(section, "2026-12-22"), [[720, 1200]]);
  assert.throws(() => parse(id, html.replace("22 december", "21 december")), /holiday edition/u);
});

test("Ludvika displays the dated pool board even after the operator removes the weekly table", () => {
  const id = "ludvikabadet";
  const days = Array.from({ length: 17 }, (_, i) => {
    const d = addDays("2026-12-21", i);
    const heading = weekdays[i % 7] + "<br>" + Number(d.slice(8)) + (i < 11 ? " december" : " januari");
    const double = [6, 12, 13, 16].includes(i);
    const shut = [3, 4, 5, 10, 11].includes(i);
    const swim = shut ? "Stängt" : double ? "10.30-12.30<br>13.00-15.00" : "08.00-18.00";
    return row(heading, swim, swim, swim, shut ? "Stängt" : "08.00-18.30", shut ? "Stängt" : double ? "10.30-14.45" : "08.00-17.45");
  });
  const html = canonical(id) + '<main><div class="sv-text-portlet"><h2 id="h-SporthallenJulNyar21december6januari">' +
    'Sporthallen Jul &amp; Nyår 21 december-6 januari</h2></div><div><table>' +
    row("", "Stora Bassängen", "Mellan-<br>bassängen", "Familjebadet", "Ombyte", "Receptionen") + days.join("") +
    "</table></div><p>Sidan uppdaterades: 2026-12-21</p></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2027-01-02", 2), [[630, 750], [780, 900]]);
  assert.deepEqual(spans(section, "2027-01-02", 3), [[630, 885]]);
  assert.equal(on(section, "2027-01-07"), null);
  assert.throws(() => parse(id, html.replace(days[16], "")), /Ludvika holiday/u);
});

test("Ludvika Relax preserves the private January 2 booking in the December 21 schedule", () => {
  const mixed = (day, time) => row(day, time, "Mix med badkläder");
  const html = canonical("ludvikabadet") + '<main><h1>Öppettider och priser Sporthallen</h1>' +
    '<time datetime="2026-12-21T11:46:44+01:00"></time><div class="sv-text-portlet">' +
    '<h2 id="h-RelaxensavvikandeoppettiderJulNyar">Relaxens avvikande öppettider Jul &amp; Nyår</h2></div>' +
    '<div><table><caption>Julafton/juldagen/annandag jul samt Nyår och nyårsdagen - STÄNGT</caption>' +
    row("Dag", "Tid", "Damer/Herrar/Mix") + mixed("Måndag 21 decemcer", "08.00-17.30") +
    row("Tisdag 22 december", "08.00-19.00", "Herrar") + mixed("Onsdag 23 december", "08.00–15.00") +
    mixed("Måndag 28 december", "09.00–19.00") + mixed("Tisdag 29 december", "09.00–19.00") +
    mixed("Onsdag 30 december", "09.00-15.00") + row("Lördag 2 januari", "Abonnerat", "Abonnerat") +
    mixed("Måndag 4 januari", "08.00-17.30") + mixed("Tisdag 5 januari", "08.00-15.00") +
    mixed("Onsdag 6 januari Trettondedag jul", "10.30-12.30<br>13.00-15.00") + "</table></div></main>";
  const result = parseLudvikaRelax(html, reviewed);
  assert.ok(result.reserved.has("2027-01-02"));
  assert.equal(result.dated.get("2027-01-06").length, 2);
  assert.throws(() => parseLudvikaRelax(html.replace("Lördag 2", "Lördag 3"), reviewed), /Ludvika Relax/u);
});


function christmasDate(i) {
  const d = addDays("2026-12-21", i);
  return [weekdays[i % 7], Number(d.slice(8)) + "/" + Number(d.slice(5, 7))];
}

function strangnas(id, html) {
  const groups = [{ kind: "swim", label: "Allmänbad" }, { kind: "swim", label: "Motionssim" }, { kind: "entry", label: "Entré" }];
  const tableRows = ($, table) => table.find("tr").toArray().map(tr => $(tr).children().toArray().map(cell => $(cell).text()));
  return strangnasWinterHours(load(canonical(id) + html), id, { url: venue(id).hoursUrl ?? venue(id).url },
    reviewed, groups, tableRows, { lead: 60, swimLead: 30 });
}

test("Larslunda ignores the new obstacle column when reading the two holiday swim programmes", () => {
  const html = '<meta name="Last-Modified" content="2026-12-23T09:00:00+0100"><h1>Öppettider i Larslunda simhall</h1>' +
    "<table><caption>Öppettider Larslunda simhall från 21 december till 8 januari</caption>" +
    row("Dag", "Datum", "Motionssim", "Allmänbad", "Hinderbana *avvikelser kan förekomma") +
    Array.from({ length: 19 }, (_, i) => row(...christmasDate(i), "06.00-18.00", "10.00-18.00", "10.00-15.30")).join("") + "</table>";
  const result = strangnas("larslunda-simhall", html).filter(x => x.from === "2027-01-05");
  assert.deepEqual(result.map(x => x.intervals), [[{ start: 600, end: 1080 }], [{ start: 360, end: 1080 }], undefined]);
  assert.ok(result[2].unconfirmed);
  assert.throws(() => strangnas("larslunda-simhall", html.replace("Allmänbad", "Kassan")), /holiday columns/u);
});

test("Åkersbadet ends its shortened winter timetable before ordinary hours resume January 8", () => {
  const html = '<meta name="Last-Modified" content="2026-12-20T09:00:00+0100"><h1>Åkersbadet</h1>' +
    "<p>Från 8 januari är det ordinarie öppettider.</p><table><caption>Öppettider Åkersbadet 21 december till 7 januari</caption>" +
    row("Dag", "Datum", "Typ av bad", "Öppettider") + [0, 1, 2, 5, 7, 8, 9, 12, 14, 15, 16, 17]
      .map(i => row(...christmasDate(i), "Allmänbad", "10.00-18.00")).join("") +
    row(...christmasDate(17), "Motionssim", "18.00-20.00") + "</table>";
  const result = strangnas("akersbadet", html);
  assert.ok(result.every(x => x.to <= "2027-01-07"));
  assert.deepEqual(result.filter(x => x.from === "2027-01-07").map(x => x.intervals[0].end), [1080, 1170, 1140]);
  assert.throws(() => strangnas("akersbadet", html.replace("Från 8", "Från 10")), /holiday edition/u);
});

test("Österåsbadet follows the December 29 replacement table through January 10 despite unchanged accordion IDs", () => {
  const html = '<main><p>Uppdaterad: 29 december 2026</p><h2 id="h-Vecka5253Motionsbassangen">Vecka 52−53: Motionsbassängen</h2>' +
    '<div id="svid12_27cf874d1a230fb5930152b2"><table>' +
    Array.from({ length: 14 }, (_, i) => row(christmasDate(i + 7).join(" "),
      i === 1 ? "11:00–19:00<br>Lovakktivitet: endast öppet för hinderbana 11:00-17:00" :
        i === 3 || i === 4 ? "Stängt" : "11:00–17:00")).join("") + "</table></div></main>";
  const run = text => osterasChristmas(load(text), reviewed, "Motionsbassängen");
  const board = run(html);
  assert.equal(board.at(-1).date, "2027-01-10");
  assert.deepEqual(board[1], { date: "2026-12-29", intervals: [{ start: 1020, end: 1140 }] });
  assert.throws(() => run(html.replace("28/12", "21/12")), /Unexpected date/u);
});

test("Österåsbadet January 26 delayed opening respects each ordinary closing time and exact source edition", () => {
  const url = venue("osterasbadet").hoursUrl;
  const panel = (label, close) => '<div class="sv-collapsible-content"><h3>Ordinarie öppettider: ' + label + '</h3><table>' +
    weekdays.map(day => row(day, "11:00–" + close)).join("") + "</table></div>";
  const html = '<head><link rel="canonical" href="' + url + '"></head><main><time datetime="2026-12-29T13:29:51+01:00">29 december 2026</time>' +
    '<h2>Aktuellt på badet</h2><p>26 januari: Hela badet öppnar 15.00</p>' +
    panel("Motionsbassängen", "21:30") + panel("Familjebadet", "19:00") + "</main>";
  const indoor = parse("osterasbadet", html, {today:"2027-01-02"});
  assert.deepEqual(spans(indoor, "2027-01-26", 0), [[900,1290]]);
  assert.deepEqual(spans(indoor, "2027-01-26", 1), [[900,1140]]);
  const terrace = parse("osterasbadet-utebadet", html, {today:"2027-01-02"});
  assert.deepEqual(spans(terrace, "2027-01-26"), [[900,1140]]);
  assert.deepEqual(spans(terrace, "2027-01-19"), [[660,1140]]);
  assert.deepEqual(spans(terrace, "2027-02-02"), [[660,1140]]);
  assert.deepEqual(spans(parse("osterasbadet-utebadet", html.replace("2026-12-29T13:29:51+01:00","2025-12-29T13:29:51+01:00"), {today:"2027-01-02"}), "2027-01-26"), [[660,1140]]);
  assert.deepEqual(spans(parse("osterasbadet-utebadet", html.replace("Hela badet", "Relaxen"), {today:"2027-01-02"}), "2027-01-26"), [[660,1140]]);
  assert.deepEqual(spans(parse("osterasbadet-utebadet", html, {today:"2027-01-27"}), "2027-01-26"), [[660,1140]]);
});

const syssleCutoff = row("Bassängerna stänger 30 minuter innan anläggningen stänger.", "");
const syssleRegular = "<h3>Ordinarie öppettider 2027</h3><table>" + row("Dag", "Tid") +
  weekdays.map((day, i) => row(day, i === 6 ? "Stängt" : "16.00 - 20.00")).join("") +
  row("Motionssimning (från 18 år) tisdag, onsdag och fredag", "15.00 - 16.00") + syssleCutoff + "</table>";

test("Sysslebäcksbadet locates the regular 2027 table after the dated December board", () => {
  const html = "<main><table><caption>Öppettider i jul och nyår 2026</caption>" + row("Dag", "Tid") +
    row("Onsdag 30 december", "16.00 - 20.00") + syssleCutoff + "</table>" + syssleRegular + "</main>";
  const section = parse("sysslebacksbadet", html, { today: "2027-01-11" });
  assert.deepEqual(spans(section, "2027-01-12"), [[960, 1170]]);
  assert.ok(on(section, "2027-01-12", 1)[0].restricted);
  assert.equal(on(section, "2028-01-11"), null);
});

test("Sysslebäcksbadet applies the additional January holiday week and pool cutoff before ordinary hours", () => {
  const holiday = "<table><caption>Extra jullovsöppet 2027</caption>" + row("Dag", "Tid") +
    ["12.00 - 20.00", "12.00 - 20.00", "12.00 - 20.00", "12.00 - 19.00", "16.00 - 20.00", "10.00 - 14.00", "Stängt"]
      .map((time, i) => row(weekdays[i] + " " + (i + 4) + " januari" +
        (i === 1 ? ", Trettondagsafton" : i === 2 ? ", Trettondag jul" : ""), time)).join("") + syssleCutoff + "</table>";
  const html = "<main>" + syssleRegular.replace("2027", "2027, från 1 januari") + holiday + "</main>";
  const section = parse("sysslebacksbadet", html);
  assert.deepEqual(spans(section, "2027-01-04"), [[720, 1170]]);
  assert.deepEqual(spans(section, "2027-01-10"), []);
  assert.throws(() => parse("sysslebacksbadet", html.replace("5 januari", "4 januari")), /January date/u);
});


const ljungby = canonical("ljungby-simhall") + '<meta name="rek:moddate" content="2026-12-29T08:56:25.000Z">' +
  '<main><h1>Ljungby simhall och äventyrsbad</h1><div id="svid12_39b9eecc18df28a9e454b54d"><div class="sv-text-portlet-content">' +
  "<h2>Avvikande öppettider/information</h2><p>Från 1 januari har vi nya priser. Se prislista för 2027 längre ner på sidan.</p>" +
  "<p>Följande datum har ändrade öppettider. Du hittar ordinarie öppettider längre ner på sidan.</p><ul>" +
  ["30 december: öppet kl. 6.00-18.00", "31 december: stängt", "1 januari: stängt",
    "4 januari: Äventyrsdelen är öppen kl. 10.00-15.00. Simhallen enligt ordinarie öppettider.",
    "5 januari: öppet kl. 8.00-18.00", "6 januari: öppet kl. 11.00-16.00",
    "Torsdagar följande veckor öppnar badet kl. 9.30: vecka 2, 10 och 18 2027"]
    .map(item => "<li>" + item + "</li>").join("") + "</ul></div></div>";

function ljungbyHours(html) {
  const centre = venue("ljungby-simhall");
  const groups = ["Simhall", "Äventyrsdel"].map(label => ({ label, kind: "swim",
    week: weekdays.map((_, day) => label === "Äventyrsdel" && !day ? [] : [{ start: 480, end: 1200 }]) }));
  const exceptions = [], notices = [];
  ljungbyWinterEdition(load(html + "</main>"), centre, { url: centre.url }, reviewed, groups, exceptions, notices);
  return { exceptions, notices };
}

test("Ljungby applies the new January 4 Monday opening only to the adventure pool", () => {
  const { exceptions } = ljungbyHours(ljungby);
  const changes = exceptions.filter(x => x.from === "2027-01-04");
  assert.deepEqual(changes.map(item => item.label), ["Äventyrsdel"]);
  assert.deepEqual(changes[0].intervals, [{ start: 600, end: 900 }]);
  assert.throws(() => ljungbyHours(ljungby.replace("Äventyrsdelen", "Simhallen")), /Unrecognized/u);
});

test("Ljungby keeps the January 2 Wibit session in the revised December activity list", () => {
  const html = ljungby + '<div class="sv-text-portlet-content"><p>Under december finns hinderbanan (Wibitbanan) i simhallens stora bassäng.</p>' +
    "<p>Banan är öppen följande tider i december:</p><ul>" + ["26 december", "28 december", "30 december", "29 december", "27 december", "2 januari"]
      .map(day => "<li>" + day + " kl. 12.00-16.00</li>").join("") + "</ul></div>";
  const { notices, exceptions } = ljungbyHours(html);
  assert.match(notices.find(x => x.from === "2027-01-02").text, /Wibit.*12[.]00–16[.]00/u);
  assert.ok(!exceptions.some(x => x.from === "2027-01-02"));
  assert.ok(!ljungbyHours(html.replace("2 januari", "3 januari")).notices.some(x => x.from === "2027-01-03"));
});

test("Hagabadet accepts removal of past Christmas rows while requiring every future booking exception", () => {
  const id = "hagabadet-alvstranden";
  const line = (label, time) => '<div class="flex justify-between"><span>' + label + "</span><span>" + time + "</span></div>";
  const html = canonical(id) + '<main><h1>Välkommen till Hagabadet Älvstranden</h1><div id="alvstranden">' +
    '<a href="#regular">Öppettider</a><a href="#holiday">Avvikande öppettider</a><div id="regular">' +
    weekdays.map(day => line(day + ":", "10.00 – 18.00")).join("") + '</div><div id="holiday">' +
    line("Onsdag 30/12:", "09.00 – 22.00") + line("Nyårsafton 31/12:", "10.00 – 16.00") +
    line("Nyårsdagen 1/1 – STÄNGT:", "–") + line("Onsdag 6/1:", "10.00 – 18.00") +
    line("Lördag 23 jan:", "09.30 – 15.30") + "</div></div></main>";
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '"><main><h1>PureSpa Entré</h1>' +
    "<p>Ja, förboka alltid ditt besök oavsett om det är behandling eller endast spa.</p>" +
    '<p>Öppettiderna för dagspa varierar mellan våra olika oaser. <a href="https://www.hagabadet.se/oppettider/">Tider</a></p></main>';
  const section = parse(id, html, { calendar });
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.ok(on(section, "2027-01-23")[0].publicBookable);
  assert.throws(() => parse(id, html.replace(line("Nyårsafton 31/12:", "10.00 – 16.00"), ""), { calendar }), /edition/u);
});

test("Kockum retains five verified days and the proven December 31 closure while January 1 is unlisted", () => {
  const id = "kockum-fritid-simhall";
  const info = venue(id);
  const days = ["Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag", "Måndag", "Tisdag"];
  const plank = (title, items) => '<div class="rc__main"><div class="et_pb_text_inner"><h2>' + title +
    "</h2><p>*Motionssim avstängt</p></div><table>" + items.map((time, i) => time ? row(days[i], time) : "").join("") + "</table></div>";
  const html = canonical(id) + '<div class="et_pb_text_inner"><h1>Simhallens öppettider</h1><ul>' +
    "<li>Inpassering för motionssim stänger 30 min före simhallen stänger.</li></ul></div>" +
    plank("Öppettider kommande sju dagar", ["09:00 - 20:45", null, null, "09:00 - 16:30", "09:00 - 18:30", "09:00 - 20:45", "07:00 - 20:45"]) +
    plank("Tider vattengympa", ["-", "-", "-", "10:00 - 10:45*", "-", "-", "-"]);
  const calendar = '<link rel="canonical" href="' + info.hoursCalendarUrl + '"><main>' +
    '<div class="et_pb_text_inner"><h1>2026</h1><p>Nyårsdagen Stängt<br>Nyårsafton Stängt</p></div>' +
    '<div class="rc__main"><div><h2>Öppettider ' + reviewed + '</h2><table><tr><td>Simhallen</td><td><a href="' +
    info.hoursUrl + '">Se öppettider</a></td></tr></table></div></div></main>';
  const section = parse(id, html, { calendar });
  assert.deepEqual(spans(section, "2026-12-31", 1), []);
  assert.equal(on(section, "2027-01-01", 1), null);
  assert.deepEqual(spans(section, "2027-01-02", 1), [[540, 600], [645, 990]]);
  assert.throws(() => parse(id, html, { calendar: calendar.replace("Nyårsafton Stängt", "") }), /seven-day/u);
});


function filborna(holiday, service = false) {
  const centre = venue("filborna-arena");
  const text = html => ({ component: "zoezi-text-next", props: { html } });
  const ordinary = centre.groups.flatMap(({ label }) => {
    const multi = label.startsWith("Multibassäng,");
    const notice = service && multi ? "<p>OBS - stängd för service 21-23/12</p>" : "";
    const days = multi ? ["06:15-07:30 (motionssim)", "06:15-07:30 (motionssim)", "stängt", "06:15-07:30 (motionssim)",
      "06:15-07:30 (motionssim)", "Stängt", "10:00-14:30 (allmänt bad)"] : weekdays.map(() => "06:15 - 21:00");
    return [text("<h3>" + label + "</h3>" + notice), { component: "zoezi-open-hours",
      props: Object.fromEntries(days.map((day, i) => ["day" + (i + 1), day])) }];
  });
  const routes = [{ path: "/oppettider", config: ordinary }, { path: centre.holidayPath, config: [text(holiday)] }];
  return parse(centre.id, "<script>window.HOMEPAGE_CONFIG = " + JSON.stringify({ config: { routes } }) + ";</script>");
}

test("Filborna restores ordinary multibasin hours after service even when its old notice is still visible", () => {
  const section = filborna("<h3>Avvikande öppettider 2027</h3><p>Nyårsdagen - Stängt</p>", true);
  const i = section.hours.findIndex(group => group.label === "Multibassängen, Motionssim");
  assert.deepEqual(spans(section, "2027-01-04", i), [[375, 450]]);
  assert.deepEqual(spans(section, "2027-01-01", i), []);
});

test("Filborna reads the dated lap column independently from gym clocks and general bathing", () => {
  const table = (year, days) => "<table><caption>Avvikande öppettider " + year + "</caption>" + row("Datum", "Gym", "Motionssim") +
    days.map(day => day.startsWith("31/12") ? row(day, "08.00–13.00", "08.00–12.30") :
      day.startsWith("1/1") ? row(day, "Stängt", "Stängt") : row(day, "09.00–15.00", "09.00–14.30")).join("") + "</table>";
  const december = ["23/12 Lillejulafton", "24/12 Julafton", "25/12 Juldagen", "26/12 Annandag jul", "31/12 Nyårsafton"];
  const html = table(2026, ["31/10 Alla helgons dag", ...december]) + table(2027, [
    "1/1 Nyårsdagen", "5/1 Trettondagsafton", "6/1 Trettondagen", "25/3 Skärtorsdagen", "26/3 Långfredagen",
    "27/3 Påskafton", "28/3 Påskdagen", "29/3 Annandag påsk", "30/4 Valborgsmässoafton", "1/5 Första maj",
    "6/5 Kristi himmelsfärdsdag", "6/6 Nationaldagen", "25/6 Midsommarafton", "26/6 Midsommardagen",
    "6/11 Alla helgons dag", ...december]);
  const section = filborna(html);
  assert.deepEqual(spans(section, "2026-12-31"), [[480, 750]]);
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.equal(on(section, "2026-12-31", 2), null);
  assert.throws(() => filborna(html.replace("6/1 Trettondagen", "5/1 Trettondagen")), /holiday swim row/u);
  assert.throws(() => filborna(html.replace("Motionssim", "Gym")), /holiday columns/u);
});


test("Vanningen uses the late dated-only board with morning, adult, play and lap sessions and no phantom weekly hours", () => {
  const full = "12.00-16.00 Lek och bad<br>16.00-20.30 Motionssimning<br>Kassan stänger kl. 19.30";
  const morning = "07.00-08.30 Morgonsim<br>10.00-12.00 Vuxensim<br>" + full;
  const early = "10.00-13.30 Lek och bad<br>13.30-16.30 Motionssim<br>Kassan stänger kl. 15.30";
  const html = canonical("vanningen") + '<main><time datetime="2026-12-29T15:54:30+01:00"></time>' +
    "<p>Under jul och nyår gäller andra öppettider för badhuset. Endast träningsbassängen är öppen.</p>" +
    "<table><caption>Tabellen visar öppettider under jul och nyår för det allmänna badet på Vanningen.</caption>" +
    row("29/12", full) + row("30/12", morning) + row("31/12 Nyårsafton", "Stängt") + row("1/1 Nyårsdagen", "Stängt") +
    row("2/1", early) + row("3/1", early) + row("4/1", morning) +
    row("5-6/1 Trettonhelgen", early.replace("Motionssim", "Motionssimning")) + "</table><table>" +
    row("26:e mars (Långfredagen)", "Kl. 10.00-16.30 (kassan stänger kl. 15.30)") + "</table></main>";
  const section = parse("vanningen", html);
  assert.deepEqual(spans(section, "2026-12-30"), [[420, 510], [600, 720], [720, 960], [960, 1230]]);
  assert.ok(on(section, "2027-01-04")[1].restricted);
  assert.deepEqual(spans(section, "2027-01-02", 1), [[600, 930]]);
  assert.deepEqual(spans(section, "2027-03-26"), [[600, 990]]);
  assert.equal(on(section, "2027-01-07"), null);
  assert.throws(() => parse("vanningen", html.replace(row("2/1", early), "")), /date range/u);
  const shortened = html.replace(row("29/12", full), "");
  assert.throws(() => parse("vanningen", shortened), /date range/u);
  const updated = shortened.replace("2026-12-29T15:54:30", "2026-12-30T08:21:53");
  const refreshed = parse("vanningen", updated, { previous: section });
  assert.equal(refreshed.hours[0].validFrom, "2026-12-30");
  assert.deepEqual(spans(refreshed, reviewed), spans(section, reviewed));
  assert.throws(() => parse("vanningen", updated, { today: "2026-12-29" }), /Christmas edition/u);
});

test("Vanningen teaching pool reads the December 27 New Year table with child restrictions", () => {
  const url = venue("vanningen").secondaryPoolHoursUrl;
  const html = '<link rel="canonical" href="' + url + '"><main><time datetime="2026-12-27T13:09:08+01:00"></time>' +
    '<div class="sv-collapsible-content"><p>Under jul och nyår har vi undervisningsbassängen öppen 12-16 under ordinarie ' +
    "öpettider och när vi har öppet som helg gäller tiden 10-15 (23/12 och 6/1).</p><table>" +
    ["Måndag 28/12", "Tisdag 29/12", "Onsdag 30/12", "Torsdag 31/12", "Fredag 1/1", "Lördag 2/1", "Söndag 3/1"]
      .map((day, i) => row(day, i < 3 ? "12.00-16.00" : i < 5 ? "Stängt" : "10.00-15.00")).join("") + "</table></div></main>";
  const read = raw => {
    const $ = load(raw);
    return vanningenTeachingChristmas($, $("table"), { url, checkedAt: reviewed + "T12:00:00Z" }, reviewed);
  };
  const board = read(html);
  const section = { hours: [board.pool], exceptions: board.exceptions };
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.deepEqual(spans(section, "2027-01-03"), [[600, 900]]);
  assert.ok(on(section, "2027-01-03")[0].restricted);
  assert.throws(() => read(html.replace("Fredag 1/1", "Fredag 1/12")), /teaching-pool holiday day/u);
});


test("Orsa replaces expired swimming dates with the municipal renovation closure through 2027", () => {
  const id = "orsa-simhall";
  const html = canonical(id) + '<main><h1 id="h-Simhallarbadhus">Simhallar, badhus</h1>' +
    "<p>Orsa simhall uppfördes i början av 1970-talet och har stora renoveringsbehov. Simhallen är därför stängd för renovering, " +
    "den planerade renoveringstiden är december 2026 och hela 2027.</p><span>Senast uppdaterad: 21 december 2026</span></main>";
  const section = parse(id, html);
  assert.equal(section.closure.to, "2027-12-31");
  assert.equal(section.closure.url, venue(id).url);
  assert.throws(() => parse(id, html.replace("hela 2027", "hela 2026")), /pool calendar/u);
  assert.throws(() => parse(id, html, { today: "2028-01-01" }), /pool calendar/u);
});

test("Hakkas keeps its holiday programme separate when both municipal timetables share a block", () => {
  const id = "hakkas-simhall";
  const v = venue(id);
  const calendar = '<link rel="canonical" href="' + v.hoursCalendarUrl + '"><meta name="rek:pubdate" content="2026-12-18T12:00:00Z">' +
    "<main><h1>Hakkas badhus öppnar igen</h1><p>De tekniska problemen i Hakkas simhall är nu åtgärdade och hela simhallen öppnar igen.</p>" +
    '<p>Öppningen gäller från och med idag, den 18 december.</p><a href="' + v.url + '">Simhallar och badhus</a></main>';
  const html = canonical(id) + '<meta name="rek:moddate" content="2026-12-29T13:04:24.000Z">' +
    '<main><h1>Simhallar och badhus</h1><div class="sv-text-portlet"><h2 id="h-Hakkassimhall">Hakkas simhall</h2></div>' +
    '<div class="sv-text-portlet"><h3>Öppettider</h3><p>Måndag och onsdag: 16.00-20.00<br>Fredag: 15.00-19.00</p>' +
    "<h3>Julöppettider</h3><p>" + ["Måndag 21/12 16.00-20.00", "Onsdag 23/12 16.00-20.00", "Torsdag 24/12 8.00-12.00",
      "Fredag 25/12 stängt", "Måndag 28/12 16.00-20.00", "Onsdag 30/12 16.00-20.00", "Fredag 1/1 stängt",
      "Måndag 4/1 16.00-20.00", "Onsdag 6/1 stängt", "Fredag 8/1 15.00-19.00"].join("<br>") + "</p></div></main>";
  const section = parse(id, html, { calendar });
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.deepEqual(spans(section, "2027-01-06"), []);
  assert.deepEqual(spans(section, "2027-01-15"), [[900, 1140]]);
  assert.throws(() => parse(id, html.replace("Fredag 8/1", "Fredag 7/1"), { calendar }), /Hakkas Christmas/u);
});

test("Oxievångsbadet reads the year-specific opening table without extending swim and cashier hours into 2027", () => {
  const html = "<main><h2>Ordinarie öppettider</h2><p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december 2026.</p>" +
    "<table>" + row("Dag", "Öppettider", "Begränsningar och aktiviteter") + weekdays
      .map(day => row(day, "09.00–19.30", "10.00–12.00: Endast motionssim och babybad")).join("") +
    "</table><h2>Avvikande öppettider</h2><h3>Stängt</h3><ul><li>Nyårsdagen</li></ul>" +
    "<h3>Begränsade öppettider</h3><ul><li>Trettondagen: kl. 09.00–16.00</li></ul>" +
    "<p>60 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: besökare går upp ur bassängen.</p></main>";
  const section = parse("oxievangsbadet", html);
  assert.deepEqual(spans(section, "2026-12-21"), [[540, 1140]]);
  assert.deepEqual(spans(section, "2026-12-21", 1), [[540, 1110]]);
  assert.deepEqual(spans(section, "2027-01-06"), [[540, 930]]);
  assert.equal(on(section, "2027-01-07"), null);
  assert.throws(() => parse("oxievangsbadet", html.replace("Begränsningar och aktiviteter", "Kassan")), /regular timetable/u);
});


test("Överkalix withdraws the January 5 swim dropped in the December 21 holiday revision", () => {
  const id = "badhuset-overkalix";
  const html = canonical(id) + '<main><h1>Badhuset</h1><div class="last-update-date">Senast uppdaterad 21 dec. 2026 09:32</div>' +
    "<h3>Öppettider jullovet</h3>" + [0, 1, 2, 7, 8, 9, 12, 14, 17, 19].map(i =>
      "<p>" + christmasDate(i).join(" ") + " kl. " + ([1, 8, 17].includes(i) ? "15-19" : "9-12") + "</p>").join("") +
    "<p>Därefter ordinarie öppettider.</p><h3>Ordinarie öppettider</h3><h4>Tisdag</h4><p>Öppet bad Klockan16.00-18.00</p></main>";
  const section = parse(id, html);
  assert.equal(on(section, "2027-01-05"), null);
  assert.deepEqual(spans(section, "2027-01-07"), [[900, 1140]]);
  assert.deepEqual(spans(section, "2027-01-12"), [[960, 1080]]);
  assert.throws(() => parse(id, html.replace("torsdag 7/1", "tisdag 5/1")), /holiday row set/u);
});

test("Leksand keeps the split swim and reception times when the holiday board replaces both ordinary pool tables", () => {
  const id = "leksandshallen";
  const html = canonical(id) + '<main><h1>Simhall</h1><time datetime="2026-12-21T13:49:28+01:00"></time>' +
    '<div class="sv-text-portlet"><h2 id="h-Oppettiderjulnyar">Öppettider jul &amp; nyår</h2>' +
    "<p>Dessa tider gäller i stora och lilla bassängen under jul- och nyårshelgerna.</p></div>" +
    '<div class="sv-text-portlet"><table><caption>Stora bassängens öppettider 21 december - 10 januari.</caption>' +
    row("Dag", "Öppettider", "Receptionens öppettider") + Array.from({ length: 21 }, (_, i) => {
      const label = weekdays[i % 7] + " " + (i < 11 ? (i + 21) + " december" : (i - 10) + " januari");
      if ([4, 10, 11].includes(i)) return row(label, "Stängt", "Stängt");
      if (i === 18) return row(label, "6.00-8.00 Morgonsimning<br>12.00-19.30", "6.00-19.00");
      return row(label, "9.00-10.00 Crawlträning<br>10.00-15.30", "10.00-15.00");
    }).join("") + "</table></div></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2027-01-08", 1), [[360, 480], [720, 1140]]);
  assert.deepEqual(spans(section, "2027-01-02", 2), [[600, 930]]);
  assert.equal(on(section, "2027-01-11"), null);
  assert.throws(() => parse(id, html.replace("10 januari</td>", "9 januari</td>")), /dated holiday board/u);
});

test("Hälsans Hus uses both Reception and Simhall holiday tables and excludes overnight gym access", () => {
  const id = "halsans-hus-aseda";
  const table = start => "<table>" + Array.from({ length: 7 }, (_, j) => {
    const i = start + j;
    const label = ({ 10: "Nyårsafton", 11: "Nyårsdagen", 16: "Trettondedag jul 6/1" })[i] ?? christmasDate(i).join(" ");
    return row(label, [10, 11, 12, 19].includes(i) ? "Stängt" : i === 15 ? "06.00-9.30 & 10.15-20.00" : "09.00-13.45");
  }).join("") + "</table>";
  const html = "<h2>Öppettider Jul &amp; Nyår 2026</h2><h3>Reception &amp; Simhall</h3>" + table(7) + table(14) +
    "<p>OBEMANNAT GYM - för medlemmar med kort/tagg</p><table>" + row("Måndag", "04.00-01.00") + "</table>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2027-01-05"), [[360, 570], [615, 1200]]);
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.equal(on(section, "2027-01-11"), null);
  assert.throws(() => parse(id, html.replace("Trettondedag jul 6/1", "Trettondedag jul 7/1")), /holiday table date/u);
});

test("Malung-Sälen reads the dated board through Epiphany without repeating relaxation or gymnastics as public swimming", () => {
  const id = "malung-salens-simhall";
  const html = canonical(id) + '<meta name="rek:moddate" content="2026-12-29T12:44:17.000Z"><main><h1>Simhallen</h1>' +
    "<table>" + row("Veckodag", "Öppet") + Array.from({ length: 17 }, (_, i) => {
      const suffix = i === 8 ? "<br>(ingen gympa 17:30)" : i === 15 ? "<br>Trettondagsrelax<br>Relaxen öppen hela dagen." : "";
      return row(christmasDate(i).join(" ") + suffix,
        [2, 3, 4, 10, 11, 16].includes(i) ? "STÄNGT" : i === 8 ? "06.00-09.00 samt<br>13.00-20.00" : "06.00-16.00");
    }).join("") + "</table></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2026-12-29"), [[360, 540], [780, 1200]]);
  assert.deepEqual(spans(section, "2027-01-06"), []);
  assert.equal(on(section, "2027-01-07"), null);
});

test("Karlsrobadet reads the holiday-only accordions and keeps unstaffed entry limited to prepaid passes", () => {
  const id = "karlsrobadet";
  const table = (title, value, lane = false, pass = false) => '<section class="c-accordion__item"><h3>' + title + "</h3><table>" +
    (lane ? row("Dag", "Öppettider Motionssim", "Öppettider Hinderbana") : row("Dag", "Öppettider")) +
    Array.from({ length: 21 }, (_, i) => row(christmasDate(i).join(" "), value, ...(lane ? ["10.15-14.45"] : []))).join("") +
    "</table>" + (pass ? "<p>Måndag, tisdag, onsdag & fredag erbjuder vi alla som har förköpt badkort att motionsimma " +
      "mellan 08-10 när receptionen är obemannad.</p>" : "") + "</section>";
  const html = canonical(id) + '<main><time datetime="2026-12-22T12:29:38"></time>' +
    "<h2>Jullovs Öppettider Karlsrobadet (gäller den 21/12-10/1)</h2>" +
    table("Äventyrsbadet", "10.00-19.30 (Badpass 10.00-13.00, 13.00-16.00 & 16.00-19.30)") +
    table("Reception", "10.00-19.00", false, true) + table("Simhallen & Undervisningsbassängen", "06.15-19.30", true) + "</main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2026-12-30", 1), [[375, 1170]]);
  assert.deepEqual(spans(section, "2026-12-30", 2), [[480, 600], [600, 1140]]);
  assert.ok(on(section, "2026-12-30", 2)[0].restricted);
  assert.equal(on(section, "2027-01-11"), null);
  assert.throws(() => parse(id, html.replace("Öppettider Hinderbana", "Reception")), /holiday programme/u);
  const january=html.replace("2026-12-22T12:29:38","2027-01-02T14:12:46");
  const current=parse(id,january,{today:"2027-01-02",previous:section});
  assert.deepEqual(spans(current,"2027-01-06",1),[[375,1170]]);
  assert.ok(on(current,"2027-01-06",2)[0].restricted);
  assert.equal(on(current,"2027-01-11"),null);
  assert.ok(!current.exceptions.some(x=>x.from.startsWith("2028")));
  assert.throws(()=>parse(id,january.replace("Öppettider Hinderbana","Reception"),{today:"2027-01-02",previous:section}),/holiday programme/u);
});


const slots = (section, i = 0) => section.hours[i].week.flat().filter(slot => slot?.publicBookable);
const assertPass = (section, count, i = 0) => {
  assert.equal(section.reservationOnly, true);
  assert.equal(slots(section, i).length, count);
  assert.ok(slots(section, i).every(slot => slot.restricted && !slot.ticketSalesClosed));
  assert.equal(section.hours[i].facilityOnly, true);
};

test("Vimmerby associates its four priced day-spa offers with the corresponding three-hour sessions", () => {
  const id = "vimmerby-stadshotell-spa";
  const block = text => '<div class="mb_contentitem_container"><div class="article-dynamic-template-content">' + text + "</div></div>";
  const html = "<title>Dagspa i Vimmerby, Småland – avkoppling på Vimmerby Stadshotell Spa</title>" +
    '<div class="contentSection"><p>Om du bokar dagspa finns det tre olika alternativ att välja mellan - morgon, dag eller kväll.</p>' +
    '<a href="https://booking.caspeco.net/se_vimvim/14">BOKA DAGSPA HÄR</a>' +
    block("<p><span>VÅRA ÖPPETTIDER</span></p>") +
    block("<p><strong>MÅNDAG - ONSDAG</strong> 16:30 - 19:30 Pris: 475 kr</p>" +
      "<p>TORSDAG - FREDAG 16:30 - 19:30 Pris: 740 kr</p><p>LÖRDAG 16:30 - 19.30 Pris: 845 kr</p>" +
      "<p>SÖNDAG 12.45 - 15:45 Pris: 740 kr</p>") + "</div>";
  const section = parse(id, html);
  assertPass(section, 7);
  assert.equal(section.hours[0].weeklyBookingSlots, true);
  assert.deepEqual(spans(section, "2027-01-03"), [[765, 945]]);
  assert.equal(slots(parse(id, html.replace("vimvim/14", "vimvim/4"))).length, 0);
  assert.equal(slots(parse(id, html.replace("15:45", "17:45"))).length, 0);
});

test("Johannesbergs Slott distinguishes advance day entrance from an overnight spa package", () => {
  const id = "johannesbergs-slott-spa";
  const html = '<title>Dagspa - JOHANNESBERGS SLOTT</title><h2 class="wsite-content-title">DAGSPA PÅ JOHANNESBERGS SLOTT</h2>' +
    '<div class="paragraph">Här kan du njuta av våra uppvärmda pooler inne och ute.<br>Öppettider:<br>' +
    "• Måndag - Fredag: 08.00-19.00<br>• Lördag: 09.00-19.00<br>• Söndag: 09.00-12.00<br>" +
    "Pris dagspa<br>395 kr/pers<br>Förbokning för dagsentré sker via mail</div>";
  const section = parse(id, html);
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2027-01-03"), [[540, 720]]);
  assert.equal(slots(parse(id, html.replace("dagsentré", "hotellpaket"))).length, 0);
});

test("Söderköpings Brunn verifies that the standalone admission tariff covers weekdays and weekends", () => {
  const id = "soderkopings-brunn-spa";
  const html = canonical(id) + '<main><p>Måndag- lördag: 08:00-21:30<br>Söndagar: 08:00-14:30</p><div id="paket">' +
    '<div class="fusion-column-wrapper"><h2>Entré</h2><div class="fusion-text"><p>Ej boende</p>' +
    "<p>ERBJUDANDE: Måndag–Torsdag: 350 kr/person mellan kl. 08:00-15:00. Övrig tid 450 kr/person.</p>" +
    '<p>Fredag–Söndag: 550 kr/person</p></div><a href="https://sbrunn.se/kontakt/">Boka</a></div></div></main>';
  const section = parse(id, html);
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2026-12-30"), [[480, 1290]]);
  assert.equal(slots(parse(id, html.replace("Ej boende", "Hotellgäst"))).length, 0);
  assert.equal(slots(parse(id, html.replace('id="paket"', 'id="paket" hidden'))).length, 0);
});

test("Luleå Sense Spa accepts external day visitors only on published operating days", () => {
  const id = "sense-spa-lulea";
  const html = canonical(id) + "<main><h1>Välkommen in i värmen på Clarion Hotel® Sense Spa</h1>" +
    "<p>Sense Spa erbjuder spadagspaket för externa gäster, men för dig som är gäst på hotellet får tillgång till ett ännu förmånligare pris.</p>" +
    "<p>Kom ihåg att boka tid innan ditt besök! Kontakta oss direkt så hjälper vi dig.</p>" +
    '<section><h2>Öppettider</h2></section><ul class="facility-list">' +
    ["Måndag - Tisdag Stängt", "Onsdag - Fredag 13:00 - 20:00", "Lördag 10:00 - 20:00", "Söndag 10:00 - 14:00"]
      .map(row => "<li><p>" + row + "</p></li>").join("") + "</ul></main>";
  const section = parse(id, html);
  assertPass(section, 5);
  assert.deepEqual(spans(section, "2027-01-04"), []);
  assert.equal(slots(parse(id, html.replace("externa gäster", "hotellgäster"))).length, 0);
});

test("Karlatornet qualifies the nonresident two-hour offer including its New Year change, leaving Monday on request", () => {
  const id = "elements-spa-karlatornet";
  const html = canonical(id) + '<meta property="article:modified_time" content="2026-12-12T10:00:00Z">' +
    "<main><p>Här kan du unna dig en stund i vårt spa på egen hand.</p><p>Spabesöket pågår under din bokade slottid om 2 timmar.</p>" +
    "<h2>Öppettider</h2><p>Måndag: Endast på förfrågan<br>Tisdag: 13.30 – 20.30<br>Onsdag: 13.30 – 20.30<br>" +
    "Torsdag: 13.30 – 20.30<br>Fredag: 10.30 – 21.30<br>Lördag: 10.30 – 21.30<br>Söndag: 11.00 – 18.00<br>" +
    'OBS! Stängt 24-25 december.<br>Fredag 1/1: Öppet 11.30-18.30.</p><h2>Priser</h2><div id="priser">' +
    "<p>När du inte bor på hotellet eller i Karlatornet<br>Tisdag – torsdag: 245 kr<br>Fredag – söndag: 345 kr</p></div></main>";
  const opts = { calendar: "<main><p>Vi tar emot dropin i mån av plats.</p></main>", today: "2026-12-20" };
  const section = parse(id, html, opts);
  assertPass(section, 6);
  assert.deepEqual(spans(section, "2026-12-24"), []);
  assert.deepEqual(spans(section, "2027-01-04"), []);
  assert.deepEqual(on(section, "2027-01-01"), [{ start: 690, end: 1110, restricted: true, publicBookable: true }]);
  assert.equal(slots(parse(id, html.replace("Fredag – söndag", "Endast söndag"), opts)).length, 0);
});

test("Villa Lovik limits nonresident pool bookings to the named Friday afternoons", () => {
  const id = "villa-lovik-spa";
  const html = canonical(id) + '<div class="wpb_wrapper"><h3>Poolens öppettider</h3>' +
    "<p>Observera att slottiden är 1,5h.</p><p>Måndag – Fredag 13.00-19.30<br>Lördag 13.00-19.30<br>" +
    "Söndag 9.00-10.30 (endast förbokning och i mån av plats)</p>" +
    "<p>I mån av plats kan gäster utan boende också köpa tillgång till pool, relax och bastu på fredagar efter 13:00.</p></div>";
  const section = parse(id, html);
  assertPass(section, 1);
  assert.equal(section.hours[0].week[4][0].publicBookable, true);
  assert.equal(section.hours[0].week[3][0].publicBookable, undefined);
  assert.equal(slots(parse(id, html.replace("fredagar efter", "lördagar efter"))).length, 0);
});

test("Skönvik verifies individual warm-water sessions separately from baby swimming in its linked accordion", () => {
  const id = "skonviks-varmbad";
  const html = canonical(id) + '<main><button aria-controls="warm" aria-expanded="false">Egen vattenträning i varmbadet</button>' +
    '<div class="c-accordion__content" id="warm" aria-hidden="true">' +
    "<p>Du kan boka tid för egen vattenträning i varmbadet under den allmänna öppettiden.</p>" +
    "<ul><li>Öppettider: måndag–fredag: kl. 12.00–16.00</li><li>Pris: 76 kronor per bokad timme</li></ul>" +
    '<h2>Boka egen vattenträning</h2><a href="https://fri.sater.se/passbokning/">fri.sater.se/passbokning</a></div></main>';
  const opts = { facts: '<button>Babybad</button><div class="c-accordion__content"><ul><li>Tid: lördagar kl. 09.00–10.00</li></ul></div>' };
  const section = parse(id, html, opts);
  assertPass(section, 5);
  assert.deepEqual(spans(section, "2026-12-30"), [[720, 960]]);
  assert.equal(slots(section, 1).length, 0);
  assert.equal(slots(parse(id, html.replace('controls="warm"', 'controls="gym"'), opts)).length, 0);
  assert.equal(slots(parse(id, html.replace("per bokad timme", "per grupp"), opts)).length, 0);
});

test("Asia Spa checks the same four-hour Bara Vara product and all-week visitor tariff on both operator pages", () => {
  const id = "varbergs-stadshotell-asia-spa";
  const link = "https://boka.varbergsstadshotell.com/extras/f31ade60-d1d3-4d08-9423-725d56a8f811";
  const html = canonical(id) + '<main><h1>Dagspa i Varberg</h1><div id="alla-dagspa"><div class="content-wrapper">' +
    '<a><h3>Bara Vara</h3></a><a href="' + link + '">Boka</a></div></div><p>Ordinarie öppettider</p>' +
    "<p>Måndag–torsdag kl. 7–21<br>Fredag kl. 7–22.30<br>Lördag kl. 8–22.30<br>Söndag kl. 8–21</p></main>";
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '"><main><h1>Bara Vara</h1>' +
    '<div class="wp-block-group"><ul><li>Fyra timmar på Asia Spa</li></ul><p>Måndag–torsdag: 495–595:-<br>' +
    'Fredag–söndag samt lov- och helgdagar: 595–695:-</p></div><a href="' + link + '">BOKA NU</a></main>';
  const section = parse(id, html, { calendar });
  assertPass(section, 7);
  assert.equal(section.sources.booking.url, venue(id).hoursCalendarUrl);
  assert.equal(section.hours[0].weeklyBookingSlots, undefined);
  assert.equal(slots(parse(id, html)).length, 0);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace(link, "https://example.org/") })).length, 0);
});

test("Järvsöbaden verifies the bookable indoor package for nonresidents independently of the hotel tariff", () => {
  const id = "jarvsobaden-spa";
  const html = canonical(id) + '<div class="elementor-widget-text-editor"><p>Öppettider 10.00 – 21.00</p></div>' +
    '<h4 class="elementor-heading-title">Spapaket för icke boende: 395:-</h4><div class="elementor-heading-title">' +
    "<p>I paketet ingår tillträde till gym och relaxavdelning, torrbastu, ångbastu, jacuzzi, kallbadet i potatiskällaren.</p>" +
    "<p>Vänligen ring eller mejla oss för att boka vårt spa.</p></div>";
  const section = parse(id, html);
  assertPass(section, 7);
  assert.deepEqual(spans(section, reviewed), [[600, 1260]]);
  assert.equal(slots(parse(id, html.replace("icke boende", "boende"))).length, 0);
  assert.equal(slots(parse(id, html.replace("ring eller mejla", "fråga"))).length, 0);
});

test("Viitalize joins spa hours with public Spa and Gym entrance prices and terms from its own page", () => {
  const id = "viitalize-spa-ulriksdal";
  const html = canonical(id) + "<p>Bokning av spa-entré samt behandling sker via hemsidan</p>" +
    "<p>Gym Måndag-Fredag 05.30-22.00</p><p>Spa Måndag-Fredag 06.30-21.00</p>" +
    "<p>Spa och Gym 09.00-21.00 ( Lördag)</p><p>Spa &amp; Gym 09.00-19.00( Söndag)</p>";
  const facts = '<link rel="canonical" href="https://www.viitalize.se/"><div class="uvc-heading"><h2>Opening Hours and Prices</h2>' +
    '<div class="uvc-sub-heading"><p>Priser för Spa &amp; Gym Entré</p><p>Måndag – Torsdag 498 sek</p>' +
    "<p>Fredag-Söndag 698 sek</p><p>Du har tillgång till Spa &amp; Gym i upp till 3 timmar</p>" +
    "<p>Bokning av Spa-entré sker via vårt bokningssystem på hemsidan eller via receptionen.</p></div></div>";
  const section = parse(id, html, { facts });
  assertPass(section, 7);
  assert.deepEqual(spans(section, reviewed), [[390, 1260]]);
  assert.equal(slots(parse(id, html, { facts: facts.replace("www.viitalize.se", "example.org") })).length, 0);
  assert.equal(slots(parse(id, html, { facts: facts.replace("Fredag-Söndag", "Lördag") })).length, 0);
});

const rimboWeek = (caption = true) => "<main><h1>Öppettider på Rimbo badhus</h1><h2>Ordinarie öppettider</h2><table>" +
  (caption ? "<caption>Öppettider för vuxensim och allmänt bad</caption>" : "") +
  row("<h3>Dag</h3>", "<h3>Vuxensim</h3>", "<h3>Allmänt bad</h3>") +
  row("Måndag", "Stängt", "Stängt") + row("Tisdag", "06.00–09.00", "09.00–13.00 Meröppet* 13.00–19.00") +
  row("Onsdag", "18.00–20.30 Kandelabersim", "10.00–18.00") + row("Torsdag", "-", "09.00–13.00 Meröppet* 13.00–19.00") +
  row("Fredag", "06.00–09.00", "09.00–19.30") + row("Lördag", "10.00–11.00", "11.00–16.00") +
  row("Söndag", "-", "10.00–16.00") + "</table><p>Kassan stänger 30 minuter före badtidens slut.</p></main>";
const specialBoard = (id, html) => "<main><h1>Alla planerade avvikande öppettider på " + venue(id).name + "</h1>" + html + "</main>";
const rimboSpecial = block => parse("rimbo-badhus", rimboWeek(), {
  special: specialBoard("rimbo-badhus", block + "<h2>Hösten 2027</h2><ul><li>Fredag 29 oktober: badhuset stänger klockan 19.00 med anledning av badhusparty</li></ul>"),
});

test("Rimbo recognizes its captionless three-heading timetable and excludes pass-only time from staffed admission", () => {
  const section = parse("rimbo-badhus", rimboWeek(false));
  assert.equal(section.hours[0].week[1][1].restricted, true);
  assert.deepEqual(spans(section, "2027-01-12", 1), [[360, 510], [780, 1110]]);
  assert.throws(() => parse("rimbo-badhus", rimboWeek(false).replace("Rimbo badhus", "Annat badhus")), /Rimbo/u);
});

test("Borgholm matches the widget's substituted weekday rows to dated holidays without repeating them next week", () => {
  const id = "borgholms-badhus";
  const table = rows => '<table class="mabel-bhi-businesshours">' + rows + "</table>";
  const html = canonical(id) + "<main><p>När det är bad &amp; lek är det enbart två banor öppen för motionssim.</p>" +
    "<p>Motionssimmet är öppet enligt informationen nedan. Endast för dig över 16 år!</p>" +
    venue(id).groups.map(group => "<div><h3>" + group.heading + "</h3>" +
      table(weekdays.map((day, i) => row(day + ([3, 4].includes(i) ? " ()" : ""),
        i === 3 ? "8:00 – 13:00" : i === 4 ? "Stängt" : "10:00 – 16:00")).join("")) +
      table(row("31 dec", "8:00 – 13:00") + row("1 jan", "Stängt")) + "</div>").join("") + "</main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2026-12-31"), [[480, 780]]);
  assert.deepEqual(spans(section, "2027-01-01", 1), []);
  assert.equal(on(section, "2027-01-07"), null);
  assert.equal(on(section, "2027-01-08", 2), null);
  assert.throws(() => parse(id, html.replace("8:00 – 13:00", "9:00 – 13:00")), /Unmatched Borgholm/u);
  const elapsed=html.replaceAll(row("31 dec","8:00 – 13:00"),"");
  const current=parse(id,elapsed,{today:"2027-01-02"});
  assert.deepEqual(spans(current,"2027-01-02"),[[600,960]]);
  assert.equal(on(current,"2027-01-07"),null);
  assert.throws(()=>parse(id,elapsed,{today:"2026-12-31"}),/Unmatched Borgholm/u);
  assert.throws(()=>parse(id,elapsed.replace("8:00 – 13:00","9:00 – 13:00"),{today:"2027-01-02"}),/Unmatched Borgholm/u);
  const bothElapsed=elapsed.replaceAll(row("1 jan","Stängt"),"");
  const afterBoth=parse(id,bothElapsed,{today:"2027-01-02",previous:section});
  assert.deepEqual(spans(afterBoth,"2027-01-02"),[[600,960]]);
  assert.equal(on(afterBoth,"2027-01-08",2),null);
  assert.throws(()=>parse(id,bothElapsed,{today:"2027-01-02"}),/Unmatched Borgholm/u);
  assert.throws(()=>parse(id,bothElapsed.replace("Stängt","9:00 – 13:00"),{today:"2027-01-02",previous:section}),/Unmatched Borgholm/u);

});

test("Arena Moliden uses the municipal Christmas calendar while the index contains only a link", () => {
  const id = "arena-moliden-simhall";
  const title = "Öppettider Simhall och Reception Jullov";
  const html = '<main><div class="article-editor"><p>Receptionen stänger 30 minuter före simhallen.</p></div>' +
    '<a href="/link/b597147e1dba4165b646c700c614767e.aspx"><h3>' + title + "</h3></a>Senast ändrad: 21 december 2026</main>";
  const calendar = '<main><h1>' + title + '</h1><div class="article-editor"><p>Vecka 53/1</p>' +
    "<p>Måndag:<br>15.00 - 18.00 Motinssim</p><p>Tisdag:<br>16.00 - 20.00 Motionssim</p>" +
    "<p>Onsdag:<br>09.00 - 10.00 Motionssim<br>10.00 - 13.00 Allmänt bad</p>" +
    "<p>Torsdag: (Nyårsafton)<br>Stängt</p><p>Fredag: (Nyårsdagen)<br>Stängt</p>" +
    "<p>Lördag:<br>08.00 - 10.00 Motionssim<br>10.00 - 13.00 Allmänt bad</p>" +
    "<p>Söndag:<br>08.00 - 10.00 Motionssim<br>10.00 - 13.00 Allmänt bad</p></div>Senast ändrad: 20 november 2026</main>";
  const section = parse(id, html, { calendar });
  assert.equal(section.sources.hours.url, venue(id).hoursCalendarUrl);
  assert.deepEqual(spans(section, reviewed), [[540, 750]]);
  assert.deepEqual(spans(section, reviewed, 2), [[600, 780]]);
  assert.deepEqual(spans(section, "2027-01-01", 1), []);
  assert.equal(on(section, "2027-01-08", 1), null);
  assert.throws(() => parse(id, html, { calendar: calendar.replace("Nyårsdagen", "Juldagen") }), /Moliden/u);
});

test("Nossebro keeps the two winter editions separate across the year and withholds contradictory Twelfth Night hours", () => {
  const id = "nossebrobadet";
  const paragraphs = rows => rows.map(value => "<p>" + value + "</p>").join("");
  const html = '<main><div><h2>Öppettider</h2>' + paragraphs(["Avvikande öppettider", "Nyårsafton stängt",
    "Nyårsdagen stängt", "Trettondagsafton stängt", "Vecka 53 (28 december- 4 januari)", "Allmänhetens bad inomhus:",
    "Onsdag 12.00-16.00", "Torsdag: Nyårsafton stängt", "Fredag: Nyårsdagen stängt", "Söndag kl 12-15.30",
    "Motionssim:", "Onsdag kl 09.00-11.00", "Vattengymnastik med ledare:", "Onsdag kl 11.00-11.45"]) +
    "<h3>Reception/Café</h3><p>Ons 09.00-16.00</p><h3>Vecka 1 (4 januari-10 januari)</h3>" +
    paragraphs(["Allmänhetens bad inomhus:", "Tisdag 12.00-16.00", "Torsdag: 12.00-17.00", "Fredag: 13.00-19.00",
      "Motionssim:", "Tisdag kl 09.00-11.00", "Fredagar: 06.30-11.00", "Vattengymnastik med ledare:"]) +
    "</div><p>Sidan uppdaterad: 2026-12-28</p></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, reviewed), [[720, 960]]);
  assert.deepEqual(spans(section, reviewed, 1), [[540, 660]]);
  assert.equal(section.hours[0].validTo, "2027-01-03");
  assert.deepEqual(spans(section, "2027-01-01", 1), []);
  assert.equal(on(section, "2027-01-05", 2), null);
  assert.deepEqual(spans(section, "2027-01-08", 3), [[390, 660]]);
  assert.throws(() => parse(id, html.replace("Vecka 1 ", "Vecka 2 ")), /Nossebro week dates/u);
});

const rimboSchoolBreak = () => rimboSpecial("<h2>Sportlov vecka 9</h2><ul><li>Måndag 1 mars: 10.00–16.00</li>" +
  "<li>Tisdag 2 mars: badhuset öppnar redan klockan 12.00</li>" +
  "<li>Torsdag 4 mars: badhuset öppnar redan klockan 10.00, bollskoj mellan 10.00–12.00, därefter allmänt bad.</li>" +
  "<li>Meröppet utgår</li></ul>");

test("Rimbo moves afternoon public access earlier without losing the Tuesday morning session", () => {
  const section = rimboSchoolBreak();
  assert.deepEqual(spans(section, "2027-03-02"), [[360, 540], [720, 1140]]);
  assert.deepEqual(spans(section, "2027-03-02", 1), [[360, 510], [720, 1110]]);
});

test("Rimbo keeps public swimming after the Thursday ball games and computes last entry from the final session", () => {
  const section = rimboSchoolBreak();
  assert.deepEqual(spans(section, "2027-03-04"), [[600, 720], [720, 1140]]);
  assert.equal(on(section, "2027-03-04")[0].note, "Bollskoj");
  assert.deepEqual(spans(section, "2027-03-04", 1), [[600, 1110]]);
});

test("Rimbo matches the municipality’s joined 1maj date to its May Day exception", () => {
  const section = rimboSpecial("<h2>Våren</h2><ul><li>Lördag 1maj: 11.00–16.00</li></ul>");
  assert.deepEqual(spans(section, "2027-05-01"), [[660, 960]]);
  assert.deepEqual(spans(section, "2027-05-01", 1), [[660, 930]]);
});

test("Rimbo anchors the autumn event’s early closing to the explicit season year", () => {
  const section = rimboSpecial("");
  assert.deepEqual(spans(section, "2027-10-29"), [[360, 540], [540, 1140]]);
  assert.deepEqual(spans(section, "2027-10-29", 1), [[360, 1110]]);
  assert.deepEqual(spans(section, "2027-10-22", 1), [[360, 1140]]);
});

const rimboSummer = "<h2>Sommartider</h2><h3>Under perioden 31 maj–11 juli samt 16–29 augusti gäller sommaröppettider på Rimbo badhus</h3>" +
  "<p>Måndag: 13.00–18.00</p><p>Tisdag: 06.00–09.00 vuxensim (Obs! Utgår 22/6, 29/6, 6/7), 13.00–18.00</p>" +
  "<p>Onsdag: 13.00–19.00</p><p>Torsdag: 13.00–18.00</p><p>Fredag: 06.00–09.00 vuxensim (Obs! Utgår 25/6, 2/7, 9/7), 13.00–18.00</p>" +
  "<p>Lördag: stängt</p><p>Söndag: stängt</p><h3>Fredag 25 juni, midsommarafton: stängt</h3>" +
  "<h3>Rimbo badhus håller helt stängt mellan 12 juli–15 augusti</h3>";

test("Rimbo applies the summer programme inside both published periods and excludes the named adult-swim cancellations", () => {
  const section = rimboSpecial(rimboSummer);
  assert.deepEqual(spans(section, "2027-06-22"), [[780, 1080]]);
  assert.deepEqual(spans(section, "2027-06-15"), [[360, 540], [780, 1080]]);
  assert.equal(on(section, "2027-06-15")[0].restricted, true);
  assert.deepEqual(spans(section, "2027-08-16", 1), [[780, 1050]]);
  assert.deepEqual(spans(section, "2027-08-30"), []);
  assert.throws(() => rimboSpecial(rimboSummer.replace("22/6", "21/6")), /Invalid Rimbo summer sessions/u);
});

test("Rimbo closes both swimming and admission during the separately published summer shutdown", () => {
  const section = rimboSpecial(rimboSummer);
  assert.deepEqual(spans(section, "2027-07-14"), []);
  assert.deepEqual(spans(section, "2027-08-15", 1), []);
  assert.throws(() => rimboSpecial(rimboSummer.replace("12 juli", "13 juli")), /summer schedule boundaries/u);
});

const hallstavikEdition = () => {
  const id = "hallstavik-badhus";
  const opening = "<main><table><caption>Ordinarie öppettider</caption>" + row("Dag", "Öppettider") +
    row("Måndag", "Stängt") + row("Tisdag", "06.00–10.30 13.00–19.00") + row("Onsdag", "13.00–18.00") +
    row("Torsdag", "11.45–13.00 Meröppet* 13.00–19.00") + row("Fredag", "06.00–11.30 13.00–19.30") +
    row("Lördag", "09.00–10.00 Meröppet* 10.00–16.00") + row("Söndag", "10.00–16.00") +
    "</table><p>Reception och café stänger 30 minuter innan simhallen stänger.</p></main>";
  const special = specialBoard(id, "<h2>Sportlov vecka 9</h2><ul><li>Måndag 1 mars: 10.00–16.00</li><li>Meröppet utgår</li></ul>" +
    "<h2>Påsk 2027</h2><ul><li>Lördag 27 mars, påskafton: stängt</li></ul><h2>Våren</h2><ul><li>Lördag 1maj: 11.00–16.00</li></ul>" +
    "<h2>Hallstavik badhus håller helt stängt mellan 24 maj–29 augusti. Besök oss gärna på Hallstavik utomhusbad.</h2>");
  return parse(id, opening, { special });
};

test("Hallstavik keeps the indoor summer closure separate from the suggested outdoor alternative", () => {
  const section = hallstavikEdition();
  assert.deepEqual(spans(section, "2027-05-23"), [[600, 960]]);
  assert.deepEqual(spans(section, "2027-05-25"), []);
  assert.deepEqual(spans(section, "2027-08-29", 1), []);
  assert.deepEqual(spans(section, "2027-08-31"), [[360, 630], [780, 1140]]);
});

test("Hallstavik suppresses Saturday pass-holder access throughout the named school-break week", () => {
  const section = hallstavikEdition();
  assert.deepEqual(spans(section, "2027-03-06"), [[600, 960]]);
  assert.deepEqual(spans(section, "2027-03-13"), [[540, 600], [600, 960]]);
  assert.deepEqual(spans(section, "2027-05-01"), [[660, 960]]);
});

test("Åkerbobadet gives the completed repair and dated reopening priority over the obsolete closure", () => {
  const id = "akerbobadet";
  const html = canonical(id) + '<section class="page-content"><div class="text"><h1>Åkerbobadet</h1>' +
    "<p>Från och med 7 december 2026 kommer badet att vara stängt på grund av reparation av bassängen. " +
    "Vi uppdaterar så snart arbetet är klart och badet kan öppna igen.</p><h2>Inomhusbassäng</h2></div></section>";
  const section = parse(id, html, { today: "2026-12-21" });
  assert.equal(section.closure.from, "2026-12-07");
  const updated = html.replace("</div></section>", "<h3>Öppettider</h3>" +
    "<p>Nu är &nbsp;renoveringen klar och vi kommer ha öppet i mellandagarna:</p>" +
    "<ul><li>Tisdag 29 december klockan 11-15</li><li>Onsdag 30 december klockan 11-15</li></ul>" +
    "<p>Poolen och kiosken stänger 30 min tidigare.</p><h2>Utomhusbassäng</h2></div>" +
    '<span class="date-modified"><span itemprop="dateModified">28 december 2026</span></span></section>');
  const reopened = parse(id, updated, { previous: section });
  assert.equal(reopened.closure, undefined);
  assert.deepEqual(spans(reopened, "2026-12-29"), [[660, 870]]);
  assert.deepEqual(spans(reopened, reviewed), [[660, 870]]);
  assert.equal(on(reopened, "2027-01-06"), null);
  assert.throws(() => parse(id, updated.replace("<ul>", "<ul hidden>")), /Åkerbobadet/u);
  assert.throws(() => parse(id, updated.replace("Onsdag", "Torsdag")), /Åkerbobadet/u);
  assert.throws(() => parse(id, html), /Missing Åkerbobadet/u);
});

test("Delphinen retains verifiable sessions and withholds the malformed Thursday pool row independently of gym staffing", () => {
  const id = "delphinenbadet";
  const group = (name, body) => '<ul class="page-component-center-open-hours-item"><li><span>' + name +
    "</span></li><li><ul>" + body + "</ul></li></ul>";
  const term = (key, value) => "<li><span>" + key + "</span><span>" + value + "</span></li>";
  const html = '<main><h1>Gym &amp; bad Actic Lund, Delphinenbadet</h1><div id="oppettider">' +
    group("Simhall öppen", weekdays.map((day, i) => term(i === 3 ? "Torsdag" : day, i === 3 ? "11.00-14.30.30" :
      i === 4 ? "Stängt" : "09.00-19.30")).join("")) +
    group("Avvikande tider", "<li><span>Bemanning Gym</span></li>" + term("31 Dec", "11.00-14.30") +
      "<li><span>Simhall öppen</span></li>" + term("30 Dec", "09.00-19.30") + term("31 Dec", "11.00-14.30.30") +
      term("1 Jan", "Stängt") + term("6 Jan", "10.00-15.30")) + "</div></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, reviewed), [[540, 1170]]);
  assert.equal(on(section, "2026-12-31"), null);
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.equal(on(section, "2027-01-08"), null);
  assert.throws(() => parse(id, html.replace("31 Dec</span><span>11.00-14.30.30", "1 Jan</span><span>11.00-14.30.30")), /Delphinen/u);
  const remaining = html.replace(term("31 Dec","11.00-14.30"),term("6 Jan","10.00-15.30"))
    .replace(term("30 Dec","09.00-19.30")+term("31 Dec","11.00-14.30.30")+term("1 Jan","Stängt"),"")
    .replace(term(weekdays[5],"09.00-19.30"),term(weekdays[5],"09.00-14.30"))
    .replace(term(weekdays[6],"09.00-19.30"),term(weekdays[6],"12.00-16.30"));
  const current = parse(id,remaining,{today:"2027-01-02",previous:section});
  assert.deepEqual(spans(current,"2027-01-02"),[[540,870]]);
  assert.deepEqual(spans(current,"2027-01-03"),[[720,990]]);
  assert.equal(on(current,"2027-01-04"),null);
  assert.deepEqual(current.exceptions.filter(r=>r.from==="2027-01-06").map(r=>r.intervals),[[{start:600,end:930}]]);
  assert.throws(()=>parse(id,remaining,{today:"2027-01-01"}),/Delphinen/u);
  assert.throws(()=>parse(id,remaining.replace("12.00-16.30","12.00-17.00"),{today:"2027-01-02"}),/Delphinen/u);
});

const balstaBoard = (label = "Simhallens entré/<br>Reception") => {
  const table = (heading, time, other = []) => "<table>" + row("Dag", heading, ...other) +
    weekdays.map(day => row(day, time)).join("") + "</table>";
  return "<main>" + table(label, "08.00-20.00", ["Omklädningsrum", "Café"]) +
    table("Stora bassängen", "08.00-20.30") + table("Multibassängen", "09.00-19.30") + table("Barnbadet", "09.00-19.30") +
    '<div class="sv-collapsible-content"><p>Ändrade öppettider 2026 &amp; 2027</p>' +
    "<p>Under följande dagar har simhallen stängt eller ändrade öppettider.</p>" +
    "<p>Sista insläpp 60 minuter innan stängning gäller för både simhall och gymgäster.</p><table>" +
    row("Dag", "Tid", "Information") + row("Onsdag 30 december", "08.00-17.00", "Gym egen ingång 05.30-08.00, 15.00-23.00") +
    row("Torsdag 31 december Nyårsafton", "Stängt", "Gym egen ingång 05.30-18.00") + "</table></div></main>";
};

test("Bålsta reads the new combined entrance and reception header while keeping the admission cutoff", () => {
  const id = "medley-balsta-simhall";
  const section = parse(id, balstaBoard());
  assert.deepEqual(spans(section, reviewed), [[480, 960]]);
  assert.deepEqual(spans(section, reviewed, 1), [[480, 1020]]);
  assert.throws(() => parse(id, balstaBoard("Simhallens café")), /Missing Bålsta/u);
});

test("Bålsta caps the smaller pools at the announced hall closing time independently of gym access", () => {
  const section = parse("medley-balsta-simhall", balstaBoard("Reception"));
  assert.deepEqual(spans(section, reviewed, 2), [[540, 1020]]);
  assert.deepEqual(spans(section, reviewed, 3), [[540, 1020]]);
  assert.deepEqual(spans(section, "2026-12-31", 3), []);
});

test("Vallmobadet keeps pool-specific Christmas hours when the ordinary schedule is explicitly awaiting republication", () => {
  const id = "vallmobadet";
  const weeks = [52, 53, "01"].map((week, n) => "<h3>Vecka " + week + "</h3><ul>" + weekdays.map((day, i) => {
    const date = addDays("2026-12-21", 7 * n + i);
    return "<li>" + day + " " + Number(date.slice(8)) + "/" + Number(date.slice(5, 7)) + "<br>" +
      (date === "2027-01-01" ? "Stängt" : "10.00-17.00 Allmänhetens bad<br>17.00-19.00 Motionssim och rehabbad") + "</li>";
  }).join("") + "</ul>").join("");
  const html = "<main><h2>Öppettider under jullovet</h2>" + weeks + "<h2>Ordinarie öppettider</h2>" +
    "<p>Efter alla helger kommer nya ordinarie tider att publiceras här på webben. Dessa tider kommer gälla från och med måndag 11 januari 2027.</p>" +
    "<p>Observera att bassängerna alltid stänger 30 minuter före stängningstid.</p><h2>Definitioner:</h2>" +
    "<p>Allmänhetens bad:</p><p>Öppna bassänger: stora bassängen, lilla bassängen och rehabbassängen.</p>" +
    "<p>Motionssim</p><p>Öppna bassänger: stora bassängen.</p><p>Rehabbad:</p><p>Öppna bassänger: rehabbassängen.</p>" +
    "<p>Motionssim och rehabbad</p><p>Öppna bassänger: stora bassängen och rehabbassängen.</p>" +
    "<p>Sidan uppdaterades den 21 december 2026</p></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, reviewed), [[600, 1020], [1020, 1110]]);
  assert.deepEqual(spans(section, reviewed, 2), [[600, 1020]]);
  assert.equal(on(section, "2027-01-11"), null);
  assert.throws(() => parse(id, html.replace("11 januari", "18 januari")), /Incomplete Vallmobadet/u);
});

const nybroWinter = ({ night = false, skipPast = true } = {}) => {
  const box = (title, items) => '<button class="faq-button">' + title + '</button><div class="faq_answer">' + items + "</div>";
  const refs = weekdays.map(day => "<p>" + day + ": Se jullovs öppettider</p>").join("");
  const special = new Map([
    [3, "Julafton"], [4, "Juldagen"], [5, "Annandag jul"], [10, "Nyårsafton"], [11, "Nyårsdagen"],
    [15, "Trettondagsafton tisdag"], [16, "Trettondedag jul onsdag"],
  ]);
  const days = Array.from({ length: 21 }, (_, i) => {
    if (skipPast && i < 7) return "";
    const date = addDays("2026-12-21", i);
    const heading = i % 7 === 0 ? "<h2>vecka " + [52, 53, 1][i / 7] + "</h2>" : "";
    const title = "<p>" + (special.get(i) ?? weekdays[i % 7]) + " " + Number(date.slice(8)) + "/" + Number(date.slice(5, 7)) + "</p>";
    const outage = i === 15 && night ? "<p>Bubbelpoolen är i dag avstängd.</p>" : "";
    const body = i === 11 ? "<p>STÄNGT</p>" : outage + "<p>Badpass 1 kl. 10:00-12:30</p>" +
      (i === 18 ? "<p>Drop in mellan kl. 17:30-19:30</p>" : "") +
      '<p><a href="https://nybrosimhall.goactivebooking.com/service-categories/3">Boka badpass</a></p>';
    return heading + title + body + "<hr>";
  }).join("");
  return canonical("nybro-simhall") + '<main id="mainContent"><h1>Öppettider</h1><ul><li>Kassan stänger 60 minuter innan badet.</li></ul>' +
    box("Jullovs öppettider vecka 52-1", days) + box("Receptionstider", "<h2>Vecka 1</h2><p>Fredag: 06:00-18:00</p>") +
    box("Stora bassängen", "<h3>Motionssim</h3>" + refs + "<h3>Frisim</h3>" + refs) + box("Familjebad", refs) +
    box("Avvikande tider", "<h2>2027</h2><p>Nyårsdagen 1/1: STÄNGT</p>") + "</main>";
};

test("Nybro accepts the two remaining complete weeks when all weekly programmes redirect to the holiday timetable", () => {
  const id = "nybro-simhall";
  const previous = { sources: { hours: { url: venue(id).hoursUrl ?? venue(id).url } }, hours: [
    { label: "Frisim", kind: "swim", week: weekdays.map(() => [{ start: 600, end: 900 }]), source: { url: venue(id).hoursUrl ?? venue(id).url } },
  ] };
  const page = nybroWinter();
  const section = parse(id, page, { previous });
  assert.equal(section.hours[4].validFrom, "2026-12-28");
  assert.deepEqual(spans(section, "2027-01-01", 4), []);
  assert.equal(on(section, "2027-01-11", 4), null);
  assert.throws(() => parse(id, page.replace("måndag: Se jullovs", "måndag: Se nya"), { previous }), /Missing previously verified Nybro/u);
  assert.throws(() => parse(id, page, { today: "2026-12-23" }), /Unexpected Nybro holiday week/u);
});

test("Nybro respects the reception’s published Friday cutoff when it precedes the standard one-hour rule", () => {
  const section = parse("nybro-simhall", nybroWinter({ skipPast: false }));
  assert.deepEqual(spans(section, "2027-01-08"), [[1050, 1080]]);
  assert.deepEqual(spans(section, "2027-01-08", 4), [[1050, 1170]]);
});

test("Nybro records the dated whirlpool outage without withdrawing the hall’s separate programme", () => {
  const section = parse("nybro-simhall", nybroWinter({ night: true, skipPast: false }));
  const outages = section.notices.filter(n => n.text.includes("Bubbelpoolen"));
  assert.deepEqual(outages.map(n => [n.from, n.to]), [["2027-01-05", "2027-01-05"]]);
  assert.ok(section.notices.some(n => n.from === "2027-01-05" && n.text.includes("Bokningsbara badpass")));
});

test("Vadstena accepts the remaining programme in the dated 28 December update and still rejects missing future days", () => {
  const id = "vadstena-simhall";
  const values = ["Måndag 28/12 10.00-14.15", "Tisdag 29/12 10.00-18.15", "Onsdag 30/12 10.00-17.15",
    "Nyårsafton Stängt", "Nyårsdagen Stängt", "Lördag 2/1 09.30-13.45", "Måndag 4/1 10.00-14.15",
    "Tisdag 5/1 10.00-17.15", "Trettondagen 10.00-16.15", "Torsdag 7/1 10.00-18.15", "Fredag 8/1 06.45-18.15",
    "Lördag 9/1 09.30-13.45", "Måndag 11/1 10.00-14.15", "Tisdag 12/1 10.00-18.15"];
  const html = canonical(id) + "<main><h5>Ordinarie badtider</h5><p>Måndag</p><p>Motionssim 06.45-18.15</p>" +
    "<p>Lek stora 14.00-16.00</p><p>Lilla/Mellan 14.00-16.00</p><p>Kassan stänger 15 minuter före avslutad badtid.</p>" +
    '<div><h2>Avvikande öppettider 17/12-12/1</h2></div><div class="c-card__body"><p>Badtider under jullovet</p><p>' +
    values.join("<br>") + '</p><p>Obs! Kassan stänger 15 minuter före avslutad badtid.</p></div>' +
    '<div>Senast uppdaterad: <time datetime="2026-12-28T15:43:57"></time></div></main>';
  const section = parse(id, html);
  assert.deepEqual(spans(section, reviewed, 4), [[600, 1035]]);
  assert.deepEqual(spans(section, reviewed), [[600, 1020]]);
  assert.deepEqual(spans(section, "2027-01-01", 4), []);
  assert.throws(() => parse(id, html.replace(values[10], "")), /Incomplete Vadstena/u);
});

test("Ulricehamn follows the linked Christmas calendar from the municipality’s new heading layout", () => {
  const url = venue("ulricehamns-simhall").hoursCalendarUrl;
  const stamp = "<dl><dt>Senast uppdaterad:</dt><dd>23 december 2026</dd></dl>";
  const page = '<h2 id="h-Oppettider31augustitill31maj">Öppettider</h2><div><div class="sv-text-portlet-content">' +
    "<h3>Avvikande öppettider 20 december 2026 till 8 januari 2027</h3>" +
    '<p>Under jul- och nyårshelgerna gäller särskilda tider för bad och gym.</p><p><a href="' + new URL(url).pathname +
    '">Öppettider och aktiviteter under jullovet</a></p><h3>Måndag</h3></div></div>' + stamp;
  const days = Array.from({ length: 20 }, (_, i) => {
    const date = addDays("2026-12-20", i);
    const name = weekdays[(6 + i) % 7] + " " + Number(date.slice(-2)) + (date.slice(5, 7) === "12" ? " december" : " januari");
    const rows = i === 0 ? "<li>Bad: Vinterglöd</li><li>Gym stängt.</li>" :
      i === 11 || i === 12 ? "<li>Simhallen stängt.</li><li>Gym stängt.</li>" :
        "<li>Simhallen öppen: klockan 10.00 till 18.00.</li><li>Gym öppet: klockan 08.00 till 18.00.</li>";
    return "<h3>" + name + "</h3><ul>" + rows + "</ul>";
  }).join("");
  const fixture = load('<link rel="canonical" href="' + url + '"><div id="svid12_396dbfaa1a23a75bd84df4af">' +
    '<div class="sv-text-portlet-content"><h2 id="h-Simochsporthallen">Sim- och sporthallen</h2>' +
    "<p>Sista insläpp är 30 minuter innan stängning. Ordinarie öppettider gäller från och med lördag 9 januari 2027.</p>" +
    days + "</div></div>" + stamp);
  const calendar = ulricehamnChristmas(load(page), fixture, url, reviewed);
  assert.deepEqual(calendar.get(reviewed)[0], [{ start: 600, end: 1050 }]);
  assert.deepEqual(calendar.get("2027-01-01")[1], []);
  assert.throws(() => ulricehamnChristmas(load(page.replace("jullovet", "höstlovet")), fixture, url, reviewed), /Ulricehamn/u);
});

const varnamoBoard = (caption = "Ändrade öppettider") => {
  const id = "varnamo-simhall", closed = "Simhallen, bastun, receptionen och motionscentret är stängda.";
  const early = "Receptionen är öppen kl. 10.00-13.30. Simhallen och bastun är öppna kl. 10.00-14.00.";
  const regular = weekdays.map(day => '<div class="vmo-accordion">Öppettider ' + day + 'ar</div>' +
    '<div><div class="sv-decoration-content"><h3>Receptionen</h3><p>12.00–15.30</p></div></div>' +
    venue(id).groups.map(group => "<table><caption>Öppettider i " + group.heading + ", " + day + "ar.</caption>" +
      row("12.00–16.00", "Öppet") + "</table>").join("")).join("");
  return canonical(id) + "<main>" + regular +
    "<p>Öppettiderna gäller främst för receptionen, motionscentret, simhallen och bastun 2027.</p><table><caption>" +
    caption + "</caption>" + row("Nyårsdagen, 1 januari", closed) + row("Trettondag jul, 6 januari", early) +
    row("Påskafton", closed) + row("Påskdagen", early) + row("16 maj", "Simtävling. Simhallen och bastun är stängda.") +
    row("12 juni- 8 augusti", "Simhallen och bastun är stängda. Receptionen har ändrade öppettider.") + "</table></main>";
};

test("Värnamo identifies its 2027 exceptions by their edition paragraph after the table caption became a placeholder", () => {
  const id = "varnamo-simhall";
  const html = varnamoBoard("Skriv tabellbeskrivning här");
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.deepEqual(spans(section, "2027-01-06", 3), [[600, 810]]);
  assert.throws(() => parse(id, html.replace("simhallen och bastun 2027", "gymmet 2027")), /Missing Värnamo/u);
});

test("Värnamo reads named Easter exceptions when the numeric dates are omitted", () => {
  const section = parse("varnamo-simhall", varnamoBoard());
  assert.deepEqual(spans(section, "2027-03-27"), []);
  assert.deepEqual(spans(section, "2027-03-28"), [[600, 840]]);
  assert.deepEqual(spans(section, "2027-03-28", 3), [[600, 810]]);
});

test("Värnamo distinguishes a summer water closure from the separately changed reception schedule", () => {
  const section = parse("varnamo-simhall", varnamoBoard());
  assert.deepEqual(spans(section, "2027-06-14"), []);
  assert.equal(on(section, "2027-06-14", 3), null);
  assert.deepEqual(spans(section, "2027-05-16", 3), [[720, 930]]);
});

test("Kosta recognises the current BookVisit product listing only with the full-day spa link", () => {
  const id = "kosta-boda-art-hotel-spa";
  const channel = venue(id).hoursCalendarUrl;
  const html = canonical(id) + "<main><h1>Dagspa i Småland på Kosta Boda Art Hotel</h1>" +
    '<p><a href="' + channel + '">Boka dagsspa online</a></p>' +
    "<p>utan att boka en övernattning</p><p>Måndag till torsdag</p><p>Heldag kl 8.00 – 21.00 – från 695 kr</p>" +
    "<p>Fredag till söndag</p><p>Heldag kl 8.00 – 21.00 – från 995 kr</p></main>";
  const calendar = '<title>Upplevelse utan övernattning – Kosta Boda Art Hotel</title>' +
    '<script type="application/ld+json">{"@type":"LodgingBusiness","name":"Kosta Boda Art Hotel","url":"https://online.bookvisit.com/extras"}</script>' +
    '<template id="B:3"></template><div id="S:3" hidden><main><div id="outer_div"><div id="main_content_container">' +
    '<div role="list"><div role="listitem"><a href="/extras/c922ad67-daef-48fc-852e-c12e8ffe7015?channelid=22893edf-14af-413c-93e4-debe5fa01b80">' +
    '<h3>Dagspa heldag</h3></a></div></div></div></div></main></div><script>$RC("B:3","S:3")</script>';
  const section = parse(id, html, { calendar });
  assert.equal(slots(section).length, 7);
  assert.deepEqual(spans(section, reviewed), [[480, 1260]]);
  const streamed = calendar.replace('<template id="B:3"></template>',
    '<template id="B:1"></template><div id="S:1" hidden><template id="P:2"></template></div>' +
    '<div id="S:2" hidden><template id="B:3"></template></div>' +
    '<script>$RS("S:2","P:2")</script><script>$RC("B:1","S:1")</script>');
  assert.equal(slots(parse(id, html, { calendar: streamed })).length, 7);
  for (const altered of [streamed.replace('$RS("S:2","P:2")', ""), streamed.replace('$RC("B:1","S:1")', ""),
    calendar.replace("c922ad67", "00000000"), calendar.replace("B:3", "B:9"),
    calendar.replace("heldag", "förmiddag"), calendar.replace("Upplevelse utan övernattning", "Hotellpaket")]) {
    assert.throws(() => parse(id, html, { calendar: altered }), /Missing Kosta Boda/u);
  }
});

test("Orbaden reads the current day-guest accordion before the separate children's hours", () => {
  const id = "orbaden-spa";
  const html = '<link rel="canonical" href="https://orbaden.se/spa/dagspa/"><main><h1>Dagspa</h1>' +
    '<div class="wp-block-accordion-item"><button><span class="wp-block-accordion-heading__toggle-title">Öppettider</span></button>' +
    '<div class="wp-block-accordion-panel"><p>Måndag 13:00–20:00</p><p>Tisdag–torsdag 10:00-20:00</p>' +
    '<p>Fredag–lördag 10:00–21.30</p><p>Söndag 10:00–16:00</p><p>Barntider:</p><p>Måndag 15:00-17:00</p>' +
    '<p>Förbokning krävs.</p></div></div><p>När du bokar spaentré ingår alltid tillgång till hela spaavdelningen med pool</p>' +
    '<a href="https://reservations.bookvisit.com/extras?channelId=b9e2e176-2060-46ab-b339-dc40fc0c67ad&amp;culture=sv-SE">Boka här</a></main>';
  const section = parse(id, html);
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2027-01-04"), [[780, 1200]]);
  assert.deepEqual(spans(section, "2027-01-02"), [[600, 1290]]);
  assert.throws(() => parse(id, html.replace("Förbokning krävs.", "Endast boende.")), /Unverified Orbaden/u);
  assert.throws(() => parse(id, html.replace('class="wp-block-accordion-panel"', 'class="wp-block-accordion-panel" hidden')), /Unverified Orbaden/u);
});

const stranaHoliday = () => {
  const id = "hotel-strana-ocean-spa";
  const html = canonical(id) + '<main><p>Oktober 2025 – mars 2026</p><p>Ons, tors & sön: 09.00–18.00</p></main>' +
    '<footer><div id="block-c3276c9b1a06a179aff0"><h4><a href="/strana-ocean-spa">Spa</a></h4></div>' +
    '<div id="block-8e7122438ef96a093a8e"><p>Jullov 25 dec–3 jan<br>Alla dagar 09-18<br>Nyårsafton 09-16</p>' +
    '<p>Ordinarie tider<br>Mån-tor 11-18<br>Fre 11-21<br>Lör 09-21<br>Sön 09-18</p></div></footer>';
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '"><main><ul>' +
    '<li class="list-item"><h2>Ocean Spa Day Entrance</h2><p>utan boende</p>' +
    '<a href="https://online.bookvisit.com/extras/7822d54c-e1f0-4a51-b736-48c519c0cdae?channelId=abc">Boka</a></li></ul></main>';
  return { id, html, calendar };
};

test("Strana restores the ordinary footer programme independently of expired restaurant hours", () => {
  const { id, html, calendar } = stranaHoliday();
  const section = parse(id, html, { calendar });
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2027-01-04"), [[660, 1080]]);
  assert.deepEqual(spans(section, "2027-01-08"), [[660, 1260]]);
  assert.deepEqual(spans(section, "2027-01-09"), [[540, 1260]]);
  assert.throws(() => parse(id, html, { calendar: calendar.replace("utan boende", "med boende") }), /Unverified Strana/u);
});

test("Strana applies its dated Christmas programme and shorter New Year's Eve to public day entrance", () => {
  const { id, html, calendar } = stranaHoliday();
  const section = parse(id, html, { calendar });
  assert.deepEqual(spans(section, reviewed), [[540, 1080]]);
  assert.deepEqual(on(section, "2026-12-31"), [{ start: 540, end: 960, restricted: true, publicBookable: true }]);
  assert.deepEqual(spans(section, "2027-01-01"), [[540, 1080]]);
  assert.deepEqual(parse(id, html, { calendar, today: "2027-01-04" }).exceptions, []);
  assert.throws(() => parse(id, html.replace("3 jan", "5 jan"), { calendar }), /Unverified Strana/u);
});

test("Strana adds the separately advertised January 1–2 evening pass only from its verified current day-spa card", () => {
  const { id, html, calendar } = stranaHoliday();
  const added = '<div id="s27-dagspa"><h1>Dagspa</h1><ul><li><h3>Ocean Dagspa</h3>' +
    '<a href="https://online.bookvisit.com/extras/7822d54c-e1f0-4a51-b736-48c519c0cdae?channelId=abc">Boka</a></li></ul>' +
    '<div class="n-h"><h2>Tider och priser</h2><div data-t="jul"><h3>Till och med 3 januari</h3>' +
    '<ul><li>Alla dagar 9–18, 595 kr</li><li>Nyårsafton 9–16, 595 kr</li><li>1 och 2 januari även 17–20</li></ul>' +
    '<h3>Från 4 januari</h3></div></div></div>';
  const section = parse(id, html, { calendar: calendar + added });
  assert.deepEqual(spans(section, "2027-01-01"), [[540, 1200]]);
  assert.deepEqual(spans(section, "2027-01-02"), [[540, 1200]]);
  assert.deepEqual(spans(section, "2027-01-03"), [[540, 1080]]);
  assert.deepEqual(spans(section, "2026-12-31"), [[540, 960]]);
  assert.deepEqual(spans(parse(id, html, { calendar: calendar + added.replace('id="s27-dagspa"', 'id="s27-dagspa" hidden') }), "2027-01-02"), [[540, 1080]]);
  assert.deepEqual(spans(parse(id, html, { calendar: calendar + added.replace("1 och 2 januari även", "3 och 4 januari även") }), "2027-01-02"), [[540, 1080]]);
});

const kloster = "vadstena-klosterspa";
const klosterWinter = canonical(kloster) + '<main><h1>Spa i Vadstena vid Vättern</h1><div class="module-371501">' +
  '<h2>Öppettider</h2><p>Från 1 januari till 31 maj 2027</p><ul><li>Måndag 14.00 till 18.00 (ingen lunchservering)</li>' +
  '<li>Tisdag till torsdag 11.00 till 18.00</li><li>Fredag 11.00 till 22.00</li><li>Lördag 09.00 till 22.00</li>' +
  '<li>Söndag 10.00 till 17.00</li></ul><p>Lördag 2 januari har vi öppet 09.00 till 22.30.</p>' +
  '<p>Måndag 4 januari har vi öppet 11.00 till 20.00.</p><p>Till och med 31 december 2026</p>' +
  '<p>Måndag 28 december har vi öppet 11.00 till 20.00.</p><p>Tisdag till torsdag 11.00 till 19.00</p>' +
  '<p>1 juni till 5 oktober</p><p>Alla dagar 14.00 till 19.00</p><p>Konferenser och bokade sällskap</p>' +
  '<p>Vill du hellre komma spontant erbjuder vi alltid drop-in samma dag, i mån av plats.</p></div></main>';

test("KlosterSPA keeps its December final week separate from the incoming January programme", () => {
  const section = parse(kloster, klosterWinter);
  assert.deepEqual(section.hours.map(g => [g.validFrom, g.validTo]), [["2026-12-28", "2026-12-31"],
    ["2027-01-01", "2027-05-31"], ["2027-06-01", "2027-10-05"]]);
  assert.equal(section.reservationOnly, undefined);
  assert.deepEqual(spans(section, "2026-12-28"), [[660, 1200]]);
  assert.deepEqual(spans(section, reviewed), [[660, 1140]]);
  assert.equal(parse(kloster, klosterWinter.replace("drop-in", "förbokning")).reservationOnly, true);
});

test("KlosterSPA uses the new 2027 spring weekday hours until the summer programme takes over", () => {
  const section = parse(kloster, klosterWinter, { today: "2027-01-11" });
  assert.deepEqual(spans(section, "2027-01-11"), [[840, 1080]]);
  assert.deepEqual(spans(section, "2027-01-12"), [[660, 1080]]);
  assert.deepEqual(spans(section, "2027-01-15"), [[660, 1320]]);
  assert.deepEqual(spans(section, "2027-01-17"), [[600, 1020]]);
  assert.deepEqual(spans(section, "2027-06-01", 1), [[840, 1140]]);
  assert.equal(spans(section, "2027-06-01"), undefined);
  assert.throws(() => parse(kloster, klosterWinter.replace("31 december", "29 december")), /Unrecognized KlosterSPA/u);
});

test("KlosterSPA preserves the two announced January departures from its recurring week", () => {
  const section = parse(kloster, klosterWinter, { today: "2027-01-02" });
  assert.deepEqual(spans(section, "2027-01-02"), [[540, 1350]]);
  assert.deepEqual(spans(section, "2027-01-04"), [[660, 1200]]);
  assert.deepEqual(spans(section, "2027-01-09"), [[540, 1320]]);
  assert.equal(parse(kloster, klosterWinter, { today: "2027-01-05" }).exceptions.length, 0);
  assert.throws(() => parse(kloster, klosterWinter.replace("22.30.", "25.30.")), /Invalid published hours/u);
});

const frost = "frost-spa-hundfjallet";
const frostWinter = canonical(frost) + '<main><h1>Frost Spa</h1><div data-campaign-id="Öppettider Frost Spa">' +
  '<h2>Öppettider</h2><table><thead><tr><th>18 dec-11 apr</th><th></th></tr></thead><tbody>' +
  row("Alla dagar", "10:00-22:00*") + '</tbody></table><p>*Kvällstid (kl. 19.00–22.00) är spa-området öppet för vuxna (16+).</p></div></main>';

test("Frost Spa accepts the still-current winter column when SkiStar removes its expired introduction", () => {
  const section = parse(frost, frostWinter);
  assert.deepEqual(section.hours.map(g => [g.validFrom, g.validTo]), [["2026-12-18", "2027-04-11"]]);
  assert.deepEqual(spans(section, reviewed), [[600, 1320]]);
  assert.equal(slots(section).length, 0);
  assert.throws(() => parse(frost, frostWinter.replace("11 apr", "10 apr")), /Missing Frost Spa/u);
  assert.throws(() => parse(frost, frostWinter, { today: "2027-12-30" }), /Missing Frost Spa/u);
  assert.throws(() => parse(frost, frostWinter.replace("22:00*", "25:00*")), /Invalid published hours/u);
});

test("Frost Spa labels the day pass separately from the adult-only evening", () => {
  const calendar = '<link rel="canonical" href="' + venue(frost).hoursCalendarUrl + '"><main><h1>Frost Spa Access</h1>' +
    '<p>Mellan 10.00-19.00 är hela familjen välkommen att återhämta sig och samla ny energi på Frost Spa under två timmar.</p>' +
    '<p>inne och utomhuspool</p><li>Entré till Spa 2 h</li><p>Boka Frost Spa Access</p></main>';
  const section = parse(frost, frostWinter, { calendar });
  assertPass(section, 7);
  assert.equal(section.sources.booking.url, venue(frost).hoursCalendarUrl);
  const [day, evening] = on(section, reviewed);
  assert.equal(day.publicBookable, true);
  assert.equal(day.end, 1140);
  assert.equal(evening.publicBookable, undefined);
  assert.equal(evening.restricted, true);
  assert.match(evening.note, /16\+/u);
  assert.throws(() => parse(frost, frostWinter, { calendar: calendar.replace("2 h", "1 h") }), /does not match/u);
});

const vanaProduct = (id, action, content, title = "Spaentré", extra = "") => {
  const v = venue(id);
  const anchor = v.booking[0].url.split("#")[1];
  return canonical(id) + '<main><h1>' + v.requiredSourceHeading + '</h1><p>' + v.requiredText + '</p>' +
    '<div class="spa-page__info-cta"><button id="' + anchor + '">' + action + '</button></div>' + extra +
    '<h3 class="accordion-item__heading"><button id="heading-00" data-accordion-button aria-expanded="false" aria-controls="content-00">' +
    title + '</button></h3><div id="content-00" role="region" aria-labelledby="heading-00" aria-hidden="true">' +
    '<div class="spa-service-block__inner"><h3>' + title + '</h3><p>150</p><p>Min</p><p>fr.</p><p>395</p>' +
    '<p>SEK</p><button>Boka</button></div></div><section id="spaSectionFour"><div class="accordion-block__text">' +
    '<h4>Öppettider</h4>' + content + '</div></section></main>';
};
const eskilstuna = "vana-spa-eskilstuna";
const eskilstunaNotice = vanaProduct(eskilstuna, "Boka dagsspa",
  "<p>Måndag-tisdag: 16.30-21.30<br>Onsdag: 09.00-21.30<br>Torsdag: 16.30-21.30<br>Fredag-lördag: 09.00-21.30<br>Söndag: 09.00-19.00</p>" +
  "<p><strong>Avvikande öppettider<br></strong>23/12: 09.00-19.00<br>24/12: 09.00-14.00<br>25/12: 11.30-21.30<br>31/12: 09.00-21.30<br>1/1: Stängt</p>");

test("Eskilstuna accepts the corrected New Year's Eve row without retaining the withdrawn January date", () => {
  const previous = parse(eskilstuna, eskilstunaNotice.replace("31/12:", "31/1:"));
  assert.deepEqual(spans(previous, "2027-01-31"), [[540, 1290]]);
  const section = parse(eskilstuna, eskilstunaNotice, { previous });
  assert.deepEqual(spans(section, "2026-12-31"), [[540, 1290]]);
  assert.deepEqual(spans(section, "2027-01-01"), []);
  assert.equal(on(section, "2027-01-31"), null);
  assert.throws(() => parse(eskilstuna, eskilstunaNotice.replace("31/12: 09.00-21.30<br>", ""), { previous }),
    /Missing previously confirmed/u);
});

test("Vana Eskilstuna links its non-resident entry product to both ordinary and exceptional booking windows", () => {
  const section = parse(eskilstuna, eskilstunaNotice);
  assertPass(section, 7);
  assert.equal(on(section, "2026-12-31")[0].publicBookable, true);
  assert.equal(slots(parse(eskilstuna, eskilstunaNotice.replace("Boka dagsspa", "Boka rum"))).length, 0);
});

test("Vana Karlstad requires a priced spa entrance behind a visible, correctly paired day-spa control", () => {
  const id = "vana-spa-karlstad";
  const html = vanaProduct(id, "Boka Dagspa", "<p>Måndag-söndag 09.00-21.30</p>");
  const section = parse(id, html);
  assertPass(section, 7);
  assert.deepEqual(spans(section, reviewed), [[540, 1290]]);
  for (const broken of [html.replace('id="content-00"', 'id="content-01"'), html.replace("395", "0"),
    html.replace('role="region"', 'role="region" hidden'), html.replace('aria-labelledby="heading-00"', 'aria-labelledby="heading-01"')]) {
    assert.equal(slots(parse(id, broken)).length, 0);
  }
});

test("Saltsjöqvarn uses its separately sold spa and gym entry and excludes the hotel-only child product", () => {
  const id = "vana-spa-saltsjoqvarn";
  const html = vanaProduct(id, "Boka spaentré", "<p>Måndag-fredag: 06.30-22.00<br>Lördag: 07.00-00.30<br>Söndag: 07.00-20.00</p>" +
    "<h4>Barntider</h4><p>08:00-09:30 helger lör-sön och skollov</p><p>Endast för hotellgäster & VANA SPA-medlemmar.</p>",
    "Spa- & gymentré", '<section id="spaSectionOne"><p>Spaentré – 2,5 timmars avkoppling med tillgång till</p>' +
    "<ul><li>Pool och traditionellt hamam med ångbastu och upplevelsedusch</li></ul></section>");
  const section = parse(id, html);
  assertPass(section, 8);
  assert.deepEqual(spans(section, "2027-01-03"), [[0, 30], [420, 1200]]);
  assert.equal(slots(parse(id, html.replaceAll("Spa- & gymentré", "Hotellgäst"))).length, 0);
});

test("Snäckviken uses the published visitor sessions and carries the late booking across midnight", () => {
  const id = "vana-spa-snackviken";
  const html = vanaProduct(id, "Boka dagsspa",
    "<p>Måndag-torsdag: 13.00-22.00<br>Fredag: 13.00-01.00<br>Lördag: 10.00-01.00<br>Söndag: 10.00-19.00</p>" +
    "<h4>Slottider</h4><p>10.00–12.45, 13.00–15.45, 16.00–18.45, 19.00–21.45, 22.00-01.00</p>" +
    "<h4>Barn och ungdomar 0-15 år</h4><p>Lördag-söndag: 08.30-10.00</p><h4>Ungdomar från 16 år</h4>" +
    "<p>Ungdomar från 16 år är välkomna under alla våra öppettider i målsmans sällskap. Detta gäller både hotellgäster och externa gäster.</p>");
  const section = parse(id, html);
  assertPass(section, 26);
  assert.deepEqual(spans(section, reviewed), [[780, 945], [960, 1125], [1140, 1305]]);
  assert.deepEqual(spans(section, "2027-01-03"), [[0, 60], [600, 765], [780, 945], [960, 1125]]);
  assert.match(on(section, "2027-01-03")[0].note, /22.00–01.00/u);
  assert.equal(slots(parse(id, html.replace(" och externa gäster", ""))).length, 0);
});

const kivikId = "kiviks-hotell-spa";
const kivikPasses = canonical(kivikId) + '<main><div class="e-con-inner"><div data-id="00f0a3a"><h2>Dag Spa</h2></div>' +
  '<p>Inträde i Spa med tillgång till pool, jacuzzi, torrbastu samt relaxrum med frukt och vatten.</p><p>Lån av badrock och handduk.</p>' +
  '<p>Måndag – Torsdag, 395 kr/person.<br>9.00-12.00 eller 12.00-15.00</p><p>Fredag – Söndag, 495 kr/person<br>9.00-12.00 eller 12.00-15.00</p>' +
  '<a href="https://boka.kivikshotell.se/extras?channelid=4e10b6c5-f596-403d-a125-c289ebb4e435&amp;category=0b59b643-dad9-4f75-88d5-1bfa12933bbc">Boka</a></div>' +
  '<div class="e-con-inner"><div data-id="1246088"><h2>Morgon-sim</h2></div><p>Morgon-sim alla dagar 7.00-9.00</p>' +
  '<p>Pris 150 kr/person. Köp 10-kort och få en gång gratis!</p><p>Tillgång till pool och jacuzzi.</p></div></main>';

test("Kiviks keeps its two three-hour spa admissions separate on both weekday and weekend tariffs", () => {
  const section = parse(kivikId, kivikPasses);
  assertPass(section, 14);
  assert.equal(section.hours[0].weeklyBookingSlots, true);
  assert.deepEqual(spans(section, "2027-01-03"), [[540, 720], [720, 900]]);
  assert.equal(slots(parse(kivikId, kivikPasses.replace("4e10b6c5", "00000000"))).length, 0);
});

test("Kiviks identifies paid morning swimming independently of the later spa package", () => {
  const section = parse(kivikId, kivikPasses.replace("4e10b6c5", "00000000"));
  assertPass(section, 7, 1);
  assert.deepEqual(spans(section, reviewed, 1), [[420, 540]]);
  const noTicket = parse(kivikId, kivikPasses.replace("Tillgång till pool och jacuzzi.", "Endast tillgång till gymmet."));
  assert.equal(slots(noTicket, 1).length, 0);
  assert.equal(slots(noTicket).length, 14);
});

test("Warmbadhuset verifies the Tuesday to Sunday entrance against ordinary opening times", () => {
  const id = "warmbadhuset-vastervik";
  const html = canonical(id) + '<main><div class="o-wysiwyg-content"><p>Från 525 kr per person</p>' +
    '<p>Spaentré&nbsp;kan bokas tisdag – söndag, begränsat antal platser per dag.</p><p>• Epassi gäller endast för Spaentré ordinarie öppettider.</p>' +
    '</div><h2>Öppettider &amp; parkering</h2><table>' + row("Tisdag till torsdag", "13:00 – 20:30*") +
    row("Fredag till Lördag", "09:00 – 20:30*") + row("Söndag", "09:00 – 16:30*") + "</table></main>";
  const section = parse(id, html);
  assertPass(section, 6);
  assert.deepEqual(spans(section, "2026-12-28"), []);
  assert.deepEqual(spans(section, reviewed), [[780, 1230]]);
  assert.equal(slots(parse(id, html.replace("tisdag – söndag", "utvalda dagar"))).length, 0);
});

test("Åkersberg uses four-hour entry slots and keeps conference priority and summer restrictions visible", () => {
  const id = "akersberg-andrum-spa";
  const html = canonical(id) + '<main><a href="https://online.bookvisit.com/extras?channelid=dbde46fd-837d-49a2-b199-4a4816ccdd4e&amp;category=82ac4649-1c8b-49e6-bd0d-a72978d5345c">BOKA DAGSPA</a>' +
    '<div data-id="dc5bcbe"><p>' + weekdays.join("<br>") + '</p></div><div data-id="972ba86"><p>12-19<br>09-19<br>09-19<br>09-19<br>09-22<br>09-22<br>09-16</p></div>' +
    '<div class="elementor-widget-wrap"><div data-id="544791ad"><h6>SLOTTIDER</h6></div><p>09-13<br>12-16<br>15-19 (ej söndag, då stänger vi 16)</p>' +
    '<p>18-22 endast fredagar och lördagar dock inte under sommaren</p>' +
    '<p>Slottiden kl. 15-19 prioriteras till konferensgäster, lediga platser släpps i mån av plats.<br>4h spa ingår alltid, i den tiden ska man även göra sig iordning och duscha.</p></div></main>';
  const section = parse(id, html);
  assertPass(section, 19);
  assert.deepEqual(spans(section, "2027-01-04"), [[720, 960], [900, 1140]]);
  assert.deepEqual(spans(section, "2027-01-03"), [[540, 780], [720, 960]]);
  assert.match(on(section, reviewed)[2].note, /Konferens/u);
  assert.equal(on(section, "2027-01-02").at(-1).publicBookable, undefined);
  assert.equal(slots(parse(id, html.replace("4h spa", "3h spa"))).length, 0);
});

const hogboId = "hogbo-brukshotell-spa";
const hogboHours = canonical(hogboId) + '<main><a href="https://boka.hogbobrukshotell.se/extras?channelid=f2da866e-b245-47e3-a1b3-720f8e236d84&amp;category=692335b2-2a70-43fb-91b1-e441337e48fd">Boka dagspa</a>' +
  '<div id="faq-panel-1"><div class="questions-text"><p>Spaets öppettider:</p><p>Måndag–Torsdag klockan 10:00-20:00</p>' +
  '<p>Fredag–Lördag klockan 09:00-22:00</p><p>Söndag 9:00-20:00</p>' +
  '<p>Höstlov (v. 44), sportlov (v 9), jullov (28/12–10/1) öppnar vi Måndag–Lördag klockan 9.00</p>' +
  '<p>Spabarens öppettider:</p><p>Måndag–Torsdag: Öppet från kl. 12:00</p></div></div>' +
  '<div id="faq-panel-5"><div class="questions-text"><p>Ja, även när du inte bor på hotellet kan du njuta av vårt spa och våra behandlingar. Boka spaentré från 425 kr, en spabehandling eller några av våra andra spaupplevelser över dagen.</p></div></div></main>';

test("Högbo qualifies publicly sold spa entrance without using the bar's opening hours", () => {
  const section = parse(hogboId, hogboHours);
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2027-01-11"), [[600, 1200]]);
  assert.equal(slots(parse(hogboId, hogboHours.replace("inte bor", "bor"))).length, 0);
});

test("Högbo opens an hour earlier during the advertised Christmas holiday", () => {
  const section = parse(hogboId, hogboHours);
  assert.deepEqual(on(section, reviewed), [{ start: 540, end: 1200, restricted: true, publicBookable: true }]);
  assert.deepEqual(spans(section, "2027-01-08"), [[540, 1320]]);
  assert.deepEqual(spans(section, "2027-01-11"), [[600, 1200]]);
  assert.equal(parse(hogboId, hogboHours, { today: "2027-01-11" }).exceptions.length, 0);
});

test("Paloma qualifies the public spa only with its external guest and pre-purchase terms", () => {
  const id = "paloma-pool-club-spa";
  const html = '<title>Spa i Södertälje | Paloma Pool Club & Spa på The Dock öppnar 3 juli 2026</title>' +
    '<p>Öppettider:<br>Måndag–torsdag 15:00–21:00<br>Fredag 13:00–22:00<br>Lördag 10:00–22:00<br>Söndag 10:00–19:00</p>' +
    '<div class="accordion-content"><div class="body-text">Spaentrén ger tillgång till hela spaområdet under den bokade tiden, inklusive pooler, bastur och relax.</div>' +
    '<div class="body-text">Nej, spaet är öppet både för hotellgäster och externa gäster.</div>' +
    '<div class="body-text">Nej. Alla besökare till Paloma Pool Club & Spa behöver förköpa spaentré eller boka i receptionen.</div></div>';
  assertPass(parse(id, html), 7);
  assert.equal(slots(parse(id, html.replace(" och externa gäster", ""))).length, 0);
  assert.equal(slots(parse(id, html.replace('class="accordion-content"', 'class="accordion-content" hidden'))).length, 0);
});

test("Selma City Spa requires adult external admission on both tariff bands for rooftop booking", () => {
  const id = "selma-city-spa-stockholm";
  const band = (period, price) => '<ul class="product-menu__group"><li>' + period + '</li><li>' +
    price + ' sek</li><li>Extern gäst</li><li>195 sek</li><li>Hotellgäst barn</li></ul>';
  const html = canonical(id) + '<main><h1>Dagspa</h1><ul><li>Entré med utomhus pool, bastu, gym &amp; relax</li></ul>' +
    band("Måndag - Torsdag", 445) + band("Fredag - Söndag", 645) + '<a href="' + venue(id).booking[0].url + '">Boka dagspa</a>' +
    '<h2>Öppettider</h2><p>mån - tors 09 - 21<br>fre - lör 09 - 22<br>sön 08 - 21</p></main>';
  const section = parse(id, html);
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2027-01-03"), [[480, 1260]]);
  assert.equal(slots(parse(id, html.replace("Extern gäst", "Hotellgäst"))).length, 0);
});

test("Strömstad links FLOW Spa to the priced pool day product and keeps child hours distinct", () => {
  const id = "stromstad-flow-spa";
  const html = canonical(id) + '<main><h1>Dagspa</h1><div id="column-943--loop-1"><h2>Dagspa</h2><p>425 kr /person</p>' +
    '<p>Växla mellan behagliga bassänger och varma bastur.</p><a href="https://stromstadspa.se/paket/dagspa">Läs mer och boka</a></div>' +
    '<h2>Öppettider</h2><h3>FLOW Spa</h3><ol><li>måndag - torsdag 07 - 21</li><li>fredag - lördag 07 - 23</li><li>söndag 07 - 21</li></ol>' +
    '<h3>Öppettider för barn i spa</h3><ol><li>måndag - söndag 09 - 11</li></ol></main>';
  const section = parse(id, html);
  assertPass(section, 7);
  assert.deepEqual(spans(section, reviewed), [[420, 1260]]);
  assert.equal(slots(parse(id, html.replace("/paket/dagspa", "/paket/logi"))).length, 0);
});

test("The Lamp limits its verified Day Light admission to the advertised package days and times", () => {
  const id = "the-lamp-spa";
  const html = canonical(id) + "<main><p>SPARECEPTION &amp; RELAX 08:00—20:00 Alla dagar</p></main>";
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '"><main><h3>DAY LIGHT<br>08:00 — 16:00</h3>' +
    '<p>Entré till relaxavdelning & gym</p><p>Söndag till fredag 2 095 SEK/person</p>' +
    '<p>Boka ditt spapaket via telefon på 011-12 20 10 eller via e-post på spa@thelamphotel.se</p></main>';
  const section = parse(id, html, { calendar });
  assertPass(section, 6);
  assert.equal(slots(section)[0].end, 960);
  assert.equal(on(section, reviewed)[1].publicBookable, undefined);
  assert.equal(on(section, "2027-01-02")[0].publicBookable, undefined);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("till fredag", "till torsdag") })).length, 0);
});

test("Upper House pairs its two all-week entrance tariffs with spa hours independently of the gym", () => {
  const id = "upper-house-spa";
  const html = canonical(id) + '<main><h1>Våra öppettider</h1><div class="text-column"><h2>Öppettider Spa</h2>' +
    '<p>Måndag-torsdag: 08.00 – 20.00</p><p>Fredag: 08.00 – 21.00</p><p>Lördag: 09.00 – 22.00</p><p>Söndag: 09.00 – 21.00</p></div>' +
    '<p>För våra hotellgäster på Upper House är gymmet öppet 05.30-23.00.</p></main>';
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '"><main><h1>Spaentré</h1>' +
    '<p>Entré till vårt spa under tre timmar.</p><p>Söndag-torsdag 595:-/person<br>Fredag-lördag 795:-/person</p><p>Boka spaentré</p></main>';
  const section = parse(id, html, { calendar });
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2027-01-02"), [[540, 1320]]);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("Fredag-lördag", "Utvalda lördagar") })).length, 0);
});

test("Åkerblads uses the all-days nonresident ticket independently of accommodation packages", () => {
  const id = "akerblads-spa";
  const html = '<title>Fantastiskt spahotell i Tällberg på Åkerblads</title><main><h2>Pool och Spa</h2>' +
    '<p>måndag – torsdag kl. 09.00-21.00</p><p>fredag & lördagar kl. 09.00-22.00</p><p>söndag kl. 09.00-20.00</p></main>';
  const calendar = '<title>Spa-paket utan logi - Åkerblads</title><main><h1>Spa-paket utan logi</h1>' +
    '<h3>Spa med hotellfrukost</h3><p>Bokningsbart alla dagar (storhelger undantaget)</p>' +
    '<h3>Entré till Spa</h3><p>Önskar ni besöka vårt SPA, utan att övernatta hos oss gäller följande entrépriser inkl. lån.</p>' +
    '<p>Bokningsbart alla dagar</p><ul><li>måndag-fredag 295-/person</li><li>lördag & söndag 495:-/person</li><li>röda dagar 495:-/person</li></ul></main>';
  const section = parse(id, html, { calendar });
  assertPass(section, 7);
  assert.deepEqual(spans(section, "2027-01-02"), [[540, 1320]]);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("utan att övernatta", "med övernattning") })).length, 0);
});

test("Hotel 1622 uses the four nonresident slots published in both the BookVisit offer and its revealed segment", () => {
  const id = "hotel-1622-spa";
  const html = '<title>Hotel 1622 | Spa</title><body><p>Vårt spa håller generellt öppet mellan 09.00 - 21.30</p>' +
    '<p>I mån av plats kan man boka dag/kväll-spapaket.</p><p>För daggäster finns omklädningsrum med dusch och toalett.</p></body>';
  const name = "DAY SPA // LATE SPA";
  const rows = ["För er som bara önskar ett par sköna timmar i vårt spa men inte vill spendera natten.",
    "Vänligen observera att endast tillgängliga tider är valbara för bokning.", name, "09.00 - 12.00", "10.00 - 13.00", "14.00 - 17.00", "18.30 - 21.30"];
  const channel = venue(id).hoursCalendarUrl;
  const calendar = '<link rel="canonical" href="' + channel + '"><title>' + name + ' – Hotel 1622</title>' +
    '<script type="application/ld+json">' + JSON.stringify({ "@type": "LodgingBusiness", name: "Hotel 1622", url: channel }) + '</script>' +
    '<script type="application/ld+json">' + JSON.stringify({ "@type": "Product", name, description: rows.join("\r\n") }) + '</script>' +
    '<template id="B:3"></template><div id="S:3" hidden><div><h1>' + name + '</h1>' + rows.join("<br>") +
    '</div></div><script>$RC("B:3","S:3")</script>';
  const section = parse(id, html, { calendar });
  assertPass(section, 28);
  assert.deepEqual(spans(section, reviewed), [[540, 720], [600, 780], [840, 1020], [1110, 1290]]);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("18.30", "18.00") })).length, 0);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("B:3", "B:9") })).length, 0);
  const tomorrow = "2027-01-01";
  for (const inconclusive of [undefined, calendar.replace('script>$RC("B:3","S:3")','script>$XX("B:3","S:3")')]) {
    const retained = parse(id, html, { today: tomorrow, previous: section, calendar: inconclusive });
    assertPass(retained, 28);
    assert.deepEqual(spans(retained, tomorrow), spans(section, reviewed));
    assert.deepEqual(retained.hours[0].source, section.hours[0].source);
    assert.deepEqual(retained.sources.hours, section.sources.hours);
    assert.deepEqual(retained.sources.booking, section.sources.booking);
  }
  const changed = parse(id, html, { today: tomorrow, previous: section,
    calendar: calendar.replaceAll("18.30 - 21.30", "18.00 - 21.00") });
  assertPass(changed, 28);
  assert.deepEqual(spans(changed, tomorrow).at(-1), [1080, 1260]);
  assert.equal(changed.sources.booking.checkedAt, tomorrow + "T04:20:00Z");
  for (const contrary of [
    calendar.replace("18.30", "18.00"),
    calendar.replaceAll(name, "ANOTHER OFFER"),
    calendar.replace(channel, "https://example.test/other"),
  ]) {
    const rejected = parse(id, html, { today: tomorrow, previous: section, calendar: contrary });
    assert.equal(slots(rejected).length, 0);
    assert.equal(rejected.sources.booking, undefined);
  }
  for (const wrong of [html.replace("09.00 - 21.30", "09.00 - 20.30"), html.replace("dag/kväll-spapaket", "endast övernattning")]) {
    assert.equal(slots(parse(id, wrong, { today: tomorrow, previous: section })).length, 0);
  }
  const wrongPrior = structuredClone(section);
  wrongPrior.hours[0].week[0][0].publicBookable = false;
  assert.equal(slots(parse(id, html, { today: tomorrow, previous: wrongPrior })).length, 0);
  const staleWrong = structuredClone(section);
  staleWrong.sources.booking.url = "https://example.test/other";
  assert.equal(slots(parse(id, html, { today: tomorrow, previous: staleWrong })).length, 0);
});

const djuron = "djuronaset";
const djuronWinter = canonical(djuron) + '<main><h1>Dagspa i Stockholms skärgård</h1>' +
  '<div class="prose"><p>Du kan simma i 25-meterspoolen.</p><h3>Dagspa höst, vinter.</h3>' +
  '<p>Förmiddag, måndag-fredag, kl. 08.00-12.00<br>Eftermiddag, måndag-fredag, kl. 13.30-16.30<br>' +
  'Dagspa lördag, kl 10.00-13.00<br>Dagspa söndag inkl brunch, kl 10.30-15.00 &amp; 12.00-16.00</p>' +
  '<p>OBS! Dagspa visas bara de datum vi har ledig kapacitet.</p></div>' +
  '<a href="https://bokning.djuronaset.com/se/standalone-extras">BOKA DAGSPA</a>' +
  '<p>Du behöver inte bo hos oss för ett spabesök.</p></main>';

test("Djurönäset accepts the revised pool name and reads its separate winter passes", () => {
  const section = parse(djuron, djuronWinter);
  assertPass(section, 11);
  assert.deepEqual(spans(section, reviewed), [[480, 720], [810, 990]]);
  assert.deepEqual(spans(section, "2027-01-02"), [[600, 780]]);
  assert.equal(on(section, "2027-01-03"), null);
  assert.equal(on(section, "2027-06-02"), null);
  assert.equal(parse(djuron, djuronWinter.replace("08.00-12.00", "08.00-14.00")).hours.length, 0);
});

test("Djurönäset recovers the actual Sunday baths from the two streamed brunch products", () => {
  const offer = (slug, heading, time) => '<link rel="canonical" href="https://bokning.djuronaset.com/sv/extras/' + slug + '">' +
    '<template id="B:6"></template><div hidden id="S:6"><template id="P:8"></template></div>' +
    '<div hidden id="S:8"><div><h1>Brunch och ' + heading + '</h1><p>Brunchen serveras mellan kl 12.00 - 15.00 på söndagar.</p>' +
    '<p>Ni har tillgång till spa mellan kl ' + time + '. Lån av badrock, handduk och tofflor ingår.</p></div></div>' +
    '<script>$RS("S:8","P:8")</script><script>$RC("B:6","S:6")</script>';
  const calendar = offer("eb77c610-dab6-437b-96e2-70b15092cabf", "förmiddagsspa kl 10.30 - 15.00", "10.30 - 13.00");
  const evening = offer("1a3cf048-ea6c-42bb-b547-4aaf9e96a253", "eftermiddagsspa kl 12.00 - 16.00", "13.30 - 16.00");
  const section = parse(djuron, djuronWinter, { calendar, evening });
  assertPass(section, 13);
  assert.deepEqual(spans(section, "2027-01-03"), [[630, 780], [810, 960]]);
  assert.equal(on(parse(djuron, djuronWinter, { calendar, evening: evening.replace("$RS", "$RJ") }), "2027-01-03"), null);
  assert.throws(() => parse(djuron, djuronWinter, { calendar, previous: section }), /Missing Djurönäset Sunday/u);
});

test("Blommenhof separates breakfast from spa access and excludes the hotel timetable", () => {
  const id = "blommenhof-skogens-ro";
  const html = '<title>Med en känsla av SPA Blommenhof Hotell Nyköping - BLOMMENHOF HOTELL</title><p>Dagspa</p>' +
    '<table><tr><td class="wsite-multicol-col"><h2>Frukostspa</h2><p>Tisdag- fredag kl. 08.30-12.30<br>Börja dagen<br>' +
    'Välj mellan två alternativ<br>Frukost : 08.30-09.30<br>Spaentré: 09.30-12.30<br>Entré till Skogens ro efter frukosten</p></td>' +
    '<td class="wsite-multicol-col"><h2>Eftermiddagsspa</h2><p>Måndag - torsdag + söndag kl. 14.00-17.00<br>' +
    'Entré till Skogens ro</p></td></tr></table><form><label>Frukostspa</label><label>Eftermiddagsspa</label></form>' +
    '<p>För dig som bor på hotellet<br>Lördag–söndag: 09.00–22.00</p>';
  const section = parse(id, html);
  assertPass(section, 4);
  assertPass(section, 5, 1);
  assert.deepEqual(spans(section, reviewed), [[570, 750]]);
  assert.deepEqual(spans(section, "2027-01-03", 1), [[840, 1020]]);
  assert.ok(section.hours.every((_, i) => on(section, "2027-01-02", i) === null));
  assert.equal(parse(id, html.replace("<form>", "<form hidden>")).hours.length, 0);
});

test("Season Spa dates the holiday programme including the two evening closures and shorter family visit", () => {
  const id = "season-spa-ekero";
  const html = canonical(id) + '<h1>Season Spa</h1><p>Du kan boka dagspa utan övernattning</p>' +
    '<a href="' + venue(id).booking[0].url + '">Boka dagspa</a>' +
    '<p>Season Spa är stängt den 24 &amp; 25 december kl. 17.00–20.00 båda dagarna.</p>' +
    '<div class="sp-faq"><details><div class="sp-answer">' +
    '<p>18-årsgräns gäller i spa. Gäster från 14 år är välkomna i målsmans sällskap.</p>' +
    '<p>Barn 4–13 år är välkomna med förälder lördag och söndag.</p>' +
    '<p>Jul och nyår 2026/2027: Barn är välkomna kl. 08.00–17.00 den 14 december 2026–10 januari 2027. ' +
    'På nyårsafton gäller kl. 08.00–11.00 för barn. Under perioden är kvällstiden kl. 17.00–20.00 från 18 år.</p>' +
    '</div></details></div>';
  const section = parse(id, html);
  assertPass(section, 14);
  assert.deepEqual(spans(section, "2026-12-24"), [[480, 1020]]);
  assert.deepEqual(spans(section, "2026-12-31"), [[480, 660], [1020, 1200]]);
  assert.match(on(section, reviewed)[1].note, /18 år/u);
  assert.equal(on(section, "2027-01-11"), null);
  assert.equal(parse(id, html.replace("08.00–11.00", "08.00–10.00")).hours.length, 0);
  const remaining = html.replace("<p>Season Spa är stängt den 24 &amp; 25 december kl. 17.00–20.00 båda dagarna.</p>", "");
  const rolled = parse(id, remaining, { today: "2026-12-31" });
  assertPass(rolled, 14);
  assert.equal(on(rolled, "2026-12-25"), null);
  assert.deepEqual(spans(rolled, "2026-12-31"), [[480, 660], [1020, 1200]]);
  assert.deepEqual(spans(rolled, "2027-01-10"), [[480, 1020], [1020, 1200]]);
  assert.equal(on(rolled, "2027-01-11"), null);
  assert.equal(parse(id, remaining, { today: "2026-12-24" }).hours.length, 0);
});

test("Mösseberg pairs separate day admission with the spa week without certifying the private pool", () => {
  const id = "mossebergs-kurort-spa";
  const html = '<title>Dagspa paket / Mössebergs Kurort</title><main><p>Dagspa förmiddag</p><div class="block">' +
    '<h1>Spaentré</h1><p>I spaentrén ingår tillgång till SPA Mösseberg, gymentré samt lån av badrock, handduk och tofflor.</p>' +
    '<p>Välkommen att boka på 0515-432 00!</p><p>BOKA</p></div></main>';
  const facts = '<title>VÅRT SPA / Mössebergs Kurort</title><main><div class="text">Ordinarie öppettider:<br>' +
    'Måndag-torsdag 09:00 - 20:00<br>Fredag-lördag 09:00 - 21:00<br>Söndag 09:00-18:00<br>' +
    '*Stora blå kan vara abonnerad vissa tider under vardagarna, se schema nedan.<br>' +
    'Övriga tider är poolen öppen för våra boende och daggäster.</div></main>';
  const section = parse(id, html, { facts });
  assertPass(section, 7);
  assert.equal(section.sources.hours.url, venue(id).factsUrl);
  assert.equal(section.sources.booking.url, venue(id).url);
  assert.deepEqual(spans(section, "2027-01-02"), [[540, 1260]]);
  assert.deepEqual(spans(section, "2027-01-03"), [[540, 1080]]);
  assert.equal(parse(id, html, { facts: facts.replace("och daggäster", "enbart") }).hours.length, 0);
});

test("Marstrand distinguishes the spa day programme from reception and requires the actual sale", () => {
  const id = "marstrands-havshotell-kontrasternas-spa";
  const html = '<link rel="canonical" href="https://booking.marstrands.se/sv/extras">' +
    '<a href="/se/extras/38ada265-e593-4f1d-b8e3-364eeefac9ac"><h2>Kontrasternas Dagspa</h2><p>Från 545</p></a>';
  const facts = '<link rel="canonical" href="https://marstrands.se/kontrasternas-spa"><main><h1>Kontrasternas Spa</h1>' +
    '<p>Öppettider:<br>Söndag-torsdag 06.00–21.00<br>Fredag &amp; lördag 06.00–22.00<br>' +
    'Receptionen är bemannad från 08.00<br>Åldersgräns: 12 år</p></main>';
  const section = parse(id, html, { facts });
  assertPass(section, 7);
  assert.equal(section.sources.hours.url, venue(id).factsUrl);
  assert.deepEqual(spans(section, reviewed), [[360, 1260]]);
  assert.deepEqual(spans(section, "2027-01-02"), [[360, 1320]]);
  assert.equal(parse(id, html.replace("<a href", "<a hidden href"), { facts }).hours.length, 0);
  const card=html.slice(html.indexOf("<a href"));
  const nested=html.slice(0,html.indexOf("<a href"))+'<main><template id="B:7"></template></main>'+
    '<div hidden id="S:7"><template id="P:8"></template></div><div hidden id="S:8">'+card+'</div>'+
    '<script>$RS("S:8","P:8")</script><script>$RC("B:7","S:7")</script>';
  assertPass(parse(id,nested,{facts}),7);
  assert.equal(parse(id,nested.replace('$RS("S:8","P:8")','$RS("S:8","P:9")'),{facts}).hours.length,0);
});

test("Metropoolen accepts the holiday table that replaced the poster without opening the teaching pool", () => {
  const ordinary = weekdays.map(day => row(day, "09:00-20:00")).join("");
  const changed = ["06:00-21:00", "10:00-21:00", "10:00-21:00", "10:00-21:00", "06:00-20:00", "10:00-17:00", "10:00-17:00"];
  const holidays = row("Öppettider under jullovet", "21 december-17 januari") +
    weekdays.map((day, i) => row(day, changed[i])).join("") + row("Avvikande öppettider", "") +
    row("Onsdag 23/12", "10:00-17:00") + row("Julafton 24/12", "06:00-09:00") + row("Juldagen 25/12", "Stängt") +
    row("Nyårsafton 31/12", "Stängt") + row("Nyårsdagen 1/1", "Stängt") + row("Trettondedag jul 6/1", "10:00-17:00");
  const html = '<link rel="canonical" href="https://avesta.se/gora-och-uppleva/metropoolen/">' +
    '<main class="page-content-main"><h1>Metropoolen</h1><table>' + ordinary + '</table>' +
    '<div class="faq" aria-label="Information"><div class="collapsible-header">Öppettider Jullov 21/12-17/01</div>' +
    '<div class="collapsible-body"><table>' + holidays + '</table></div></div><p>Senast granskad 21 december 2026.</p></main>';
  const section = parse("metropoolen", html);
  assert.deepEqual(spans(section, reviewed), [[600, 1260]]);
  assert.deepEqual(spans(section, "2026-12-31"), []);
  assert.deepEqual(spans(section, "2027-01-06"), [[600, 1020]]);
  assert.deepEqual(spans(section, "2027-01-11"), [[360, 1260]]);
  assert.deepEqual(spans(section, "2027-01-18"), [[540, 1200]]);
  assert.equal(hoursFor(section, { ...section.hours[0], label: "Undervisningsbassängen" }, reviewed), null);
  assert.throws(() => parse("metropoolen", html.replace("31/12", "30/12")), /Incomplete Metropoolen/u);
});

test("Hannabadet accepts the poster-only revision and qualifies previously booked pool time", () => {
  const id = "hannabadet";
  const asset = "/images/200.473ad08f1a22b6cf1446485d/1796718449105/Badtider%20jul26.jpeg";
  const html = canonical(id) + '<main><h1>Hannabadet</h1><img src="' + asset + '"></main>' +
    '<span><strong>Senast uppdaterad: </strong> 21 december 2026 08:03</span>';
  const section = parse(id, html, { calendar: true });
  assert.equal(section.sources.hours.url, new URL(asset, venue(id).url).href);
  assert.deepEqual(spans(section, reviewed), [[720, 960], [960, 1080], [1080, 1170]]);
  assert.equal(on(section, reviewed)[1].restricted, true);
  assert.deepEqual(spans(section, "2027-01-02"), [[750, 960]]);
  assert.deepEqual(spans(section, "2027-01-05"), []);
  assert.equal(on(section, "2027-01-07"), null);
  assert.throws(() => parse(id, html, { calendar: false }), /Missing Hannabadet/u);
  assert.throws(() => parse(id, html.replace("21 december", "22 december"), { calendar: true }), /Missing Hannabadet/u);
});

const asele = "asele-simhall";
const aselePoster = "/media/jxvp2tbn/julens-oppettider-simhallen.png?width=640&height=905&format=webp&v=1dd910ef634ad80";
const aseleWinter = canonical(asele) + '<main><h1>Simhall</h1><div class="article__text"><div class="rte-block">' +
  '<h2>Jullovets öppettider</h2><img class="rte-image" src="' + aselePoster + '"></div>' +
  '<h3>Ordinarie öppettider från v.2 2027:</h3><p>Måndag: Allmänhetens bad kl. 17:00–19:30.<br>' +
  'Motionssim från 16 år kl. 19:30–20:30<br>Onsdag: Allmänhetens bad kl. 17:00–19:30.<br>' +
  'Motionssim från 16 år kl. 19:30–20:30.<br>Fredag: Plask och lek för föräldralediga med barn kl. 08:00–10:00.<br>' +
  'Allmänhetens bad kl. 10:00–16:00.<br>Lördag: Allmänhetens bad kl. 10:00–13:00.</p>' +
  '<p>Undervisningsbassängen</p></div></main>';

test("Åsele uses the verified Christmas poster without filling the unlisted January weekend", () => {
  const section = parse(asele, aseleWinter, { calendar: true });
  assert.deepEqual(spans(section, reviewed), [[600, 840]]);
  assert.deepEqual(spans(section, "2026-12-31"), []);
  assert.deepEqual(spans(section, "2027-01-06"), []);
  assert.deepEqual(spans(section, "2027-01-08"), [[600, 840]]);
  assert.ok(section.hours.every((_, i) => on(section, "2027-01-09", i) === null));
  assert.throws(() => parse(asele, aseleWinter), /Unverified Åsele/u);
  assert.throws(() => parse(asele, aseleWinter.replace("1dd910", "1de910"), { calendar: true }), /Unverified Åsele/u);
});

test("Åsele starts its public term in ISO week two and preserves age and parent sessions", () => {
  const section = parse(asele, aseleWinter, { today: "2027-01-11" });
  assert.equal(section.hours[0].validFrom, "2027-01-11");
  assert.deepEqual(spans(section, "2027-01-11"), [[1020, 1170], [1170, 1230]]);
  assert.equal(on(section, "2027-01-13")[1].restricted, true);
  assert.equal(on(section, "2027-01-15")[0].restricted, true);
  assert.equal(on(section, "2027-01-15")[1].restricted, undefined);
  assert.deepEqual(spans(section, "2027-01-16"), [[600, 780]]);
  assert.throws(() => parse(asele, aseleWinter.replace("19:30–20:30", "19:00–20:30"), { today: "2027-01-11" }), /Overlapping Åsele/u);
});

test("Gullringen recognises the corrected week 52 poster and the week 3 reopening", async () => {
  const id = "gullringens-simhall";
  const asset = "https://impro.usercontent.one/appid/oneComWsb/domain/gullringenssimhall.eu/media/gullringenssimhall.eu/onewebmedia/20261223_075941_v1.jpg?etag=W%2F%2218bbd5-1a2a1b5adc0%22&sourceContentType=image%2Fjpeg&rotate=270&ignoreAspectRatio&resize=569%2B427&extract=0%2B37%2B569%2B389&quality=85";
  const html = canonical(id) + '<h2>Välkomna till Gullringens Simhall</h2><p>Hemsidan uppdaterades 21 December 2026</p>' +
    '<img src="' + asset + '"><div><p>Ordinarie Öppertider</p><p>Gå upp ur bassängen senast 30 minuter innan stängning</p>' +
    '<p>Månd 14,00 - 18:00 Vuxensim &amp; Crawl</p><p>18,00 - 19,00 Vattengympa</p>' +
    '<p>Tisd 08,00- 11,00 Bad och motionssim</p><p>Onsd 13:00 - 18:00 Bad och motionssim</p>' +
    '<p>Torsd 13,00- 14,00 Bad och motionssim</p><p>Fred 13,00- 19:00 Bad och motionssim</p>' +
    '<p>Lörd 09,00 - 13,00 Bad och motionssim</p><p>Sönd STÄNGT</p></div>';
  assert.equal(parse(id, html).hours[0].validFrom, "2027-01-18");
  assert.throws(() => parse(id, html.replace("21 December", "15 December")), /reviewed ordinary/u);
  await assert.rejects(() => gullringens.fetchGullringenOpening(venue(id).hoursUrl, async (url, mode) => {
    if (mode !== "bytes") return html;
    assert.equal(url, asset);
    return new Uint8Array(27_800);
  }), /Unreviewed Gullringen/u);
  const updated = gullringens.gullringenRevisedHours({ url: asset, checkedAt: reviewed + "T06:19:00Z" }, "2026-12-21");
  const section = { ...parse(id, html), hours: updated };
  assert.deepEqual(spans(section, "2026-12-23"), [[540, 750]]);
  assert.equal(on(section, reviewed, 1), null);
  assert.deepEqual(spans(section, "2027-01-05", 2), [[480, 870]]);
  assert.deepEqual(spans(section, "2027-01-06", 2), []);
  assert.equal(on(section, "2027-01-10", 2), null);
});

function osthammarBoard(id, title, end, today, text) {
  const ordinary = weekdays.map(day => "<dt>" + day + "</dt><dd>09:00-17:00 Allmänt bad</dd>").join("");
  const heading = '<h2>Avvikande öppettider</h2>';
  const entries = [];
  for (let d = today; d <= end; d = addDays(d, 1)) {
    const day = Number(d.slice(8)) + "/" + Number(d.slice(5, 7));
    entries.push("<dt>" + day + "</dt><dd>" + (d === today ? text : "Stängt") + "</dd>");
  }
  const linkLabel = " - Öppettider under jul och nyår 23/12-" + Number(end.slice(8)) + "/1";
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '"><main><a href="' + venue(id).url +
    '#96217">' + title + linkLabel + '</a></main>';
  const panel = list => heading + "<dl>" + list.join("") + "</dl>";
  const html = (a = entries, b = entries) => canonical(id) + "<main><h1>" + title + "</h1>" + panel(a) + panel(b) +
    "<h2>Ordinarie öppettider</h2><dl>" + ordinary + "</dl></main>";
  return { calendar, html, entries };
}

test("Gimo accepts both rolling layouts after Christmas but still requires every remaining date", () => {
  const id = "gimo-simhall";
  const { calendar, html, entries } = osthammarBoard(id, "Gimo simhall", "2027-01-08", reviewed,
    "07:00-08:30 Motionssim obevakat<br>08:30-14:00 Allmänt bad S/U");
  const section = parse(id, html(), { calendar });
  assert.deepEqual(spans(section, reviewed), [[420, 510], [510, 840]]);
  assert.deepEqual(spans(section, reviewed, 1), [[510, 840]]);
  assert.equal(section.exceptions.length, 20);
  assert.equal(parse(id, html(entries.slice(1), entries.slice(1)), { calendar }).exceptions.length, 0);
});

test("Österbybruk refreshes the rolling public swim separately from unstaffed lap time", () => {
  const id = "osterbybruks-simhall";
  const { calendar, html, entries } = osthammarBoard(id, "Österbybruks simhall", "2027-01-10", reviewed,
    "06:30-09:00 Motionssim obevakat<br>09:00-14:00 Allmänt bad");
  const section = parse(id, html(), { calendar });
  assert.deepEqual(spans(section, reviewed), [[390, 540]]);
  assert.deepEqual(spans(section, reviewed, 2), [[540, 840]]);
  assert.equal(section.exceptions.length, 36);
  const conflict = entries.map(row => row.replace("09:00-14:00", "09:00-16:00"));
  assert.equal(parse(id, html(entries, conflict), { calendar }).exceptions.length, 0);
});

test("Örkelljunga tolerates the added gym tag heading without applying its 05–24 hours to swimming", () => {
  const id = "orkelljunga-simhall";
  const block = (...pairs) => "<table>" + pairs.map(([day, value]) => row(day, "<p>" + value + "</p>")).join("") + "</table>";
  const html = canonical(id) + "<h3>Öppettider Simhall</h3><h3>17 augusti - 19 december</h3>" +
    block(["Måndag-lördag", "16-20"]) + "<p>Uppstigning ur bassäng 30 min innan stängning.</p>";
  const special = '<link rel="canonical" href="' + venue(id).exceptionsUrl + '">' +
    "<h1>Öppettider Jul &amp; Nyår 2026/2027</h1><h1>Simhall/Bowling/Sol/Gym (utan tagg)</h1>" +
    "<h1>Träning med tagg alla dagar kl 05-24</h1><h1>21 dec - 9 jan</h1>" +
    "<h3>21-26 dec</h3><h3>vecka 52</h3>" + block(["Mån-tis", "16-19"], ["Ons-lör", "Stängt God jul!"]) +
    "<h3>28 dec-2 jan</h3><h3>vecka 53</h3>" + block(["Mån-ons", "10-19 Lekbad m Bläckis till kl 15,30"],
      ["Tors-fre", "Stängt Gott nytt år"], ["Lördag", "10-15"]) +
    "<h3>4 jan-9 jan</h3><h3>vecka 1</h3>" + block(["Måndag", "10-19"], ["Tis-ons", "Stängt"], ["Tors-lör", "10-19"]) +
    "<h2>Happenings Jullov</h2>";
  const section = parse(id, html, { special });
  assert.deepEqual(spans(section, reviewed, 1), [[600, 1110]]);
  assert.deepEqual(spans(section, "2026-12-31"), []);
  assert.equal(on(section, "2027-01-03"), null);
  assert.equal(parse(id, html, { special: special.replace("Träning med tagg", "Simhallen") }).exceptions.length, 0);
});

const loka = "loka-brunn-vattensalongen";
const lokaWinter = canonical(loka) + '<meta property="article:modified_time" content="2026-12-18T10:35:24+00:00">' +
  '<article><div><p>Från och med den 8 januari återgår vi till våra ordinarie öppettider.</p>' +
  '<h5>Hotellreception</h5><ul><li>6 januari: 08.00-15.00</li></ul>' +
  '<h5>Spa – Vattensalongen</h5><ul><li>22 december &amp; 6 januari: Stängt.</li>' +
  '<li>27 december &amp; 3 januari: Stänger kl. 16.00.</li><li>28 december &amp; 4 januari: Öppnar kl. 12.00.</li></ul></div>' +
  '<h2>Vattensalongen</h2><p>Spareceptionens öppettider:</p><p>Måndag 12.00-19.30<br>' +
  'Tisdag-torsdag 8.00-19.30<br>Fredagar-lördagar 8.00-20.00<br>Söndagar 8.00-16.30<br>' +
  '(poolområdet stängs 30 minuter innan spareceptionen).</p>' +
  '<p>Om spa inte ingår i din vistelse kan du, i mån av plats, lösa spaentré i receptionen.<br>' +
  'Möjliga entréperioder är; 8.00–12.00, 12.30–16.00 och 16.30–19.00.</p></article>';

test("Loka Brunn closes Vattensalongen on Epiphany even though hotel reception is staffed", () => {
  const section = parse(loka, lokaWinter);
  assert.deepEqual(spans(section, "2027-01-06"), []);
  assert.deepEqual(spans(section, "2027-01-03"), [[480, 960]]);
  assert.deepEqual(spans(section, "2027-01-04"), [[720, 1140]]);
  assert.throws(() => parse(loka, lokaWinter.replace("6 januari: Stängt", "6 januari: Öppet")), /holiday hours/u);
});

test("Loka Brunn reconciles the two separately sold meal-free tickets with the pool cutoff", () => {
  const calendar = '<link rel="canonical" href="https://boka.lokabrunn.se/sv/extras">' +
    '<a href="/sv/extras/f2f9e931-7ed3-4bae-8f5d-f263f1a6024c"><h2>Entré till spa 8-12.00</h2>' +
    '<p>Njut av bastubad, varma pooler och träna på gymmet.</p><p>Ingen måltid ingår.</p></a>' +
    '<a href="/sv/extras/d120b6d4-9f33-48f7-b17f-6e60d68eeb32"><h2>Entré till spa 12.30-16.00</h2>' +
    '<p>Njut av bastu, varma pooler och träna på gymmet.</p><p>Ingen måltid ingår.</p></a>';
  const section = parse(loka, lokaWinter, { calendar });
  assertPass(section, 13);
  assert.deepEqual(spans(section, reviewed), [[480, 720], [750, 960]]);
  assert.deepEqual(spans(section, "2027-01-04"), [[750, 960]]);
  assert.deepEqual(spans(section, "2027-01-06"), []);
  assert.equal(slots(parse(loka, lokaWinter, { calendar: calendar.replace("8-12.00", "8-13.00") })).length, 0);
});

test("Smögen recognises the weekday and weekend public bath ticket separately from staying guests", () => {
  const id = "smogens-hafvsbad";
  const html = canonical(id) + "<p>Smögens Hafvsbads spaavdelning har öppet sön-tors mellan kl 07.00 och 22.00, " +
    "fre &amp; lör 07.00- 23.00<br>Sommaren v 27- v 32 Alla dagar 07:00-23:00</p>";
  const facts = '<link rel="canonical" href="https://www.smogenshafvsbad.se/faq/">' +
    '<p>Kan man besöka Erat spa om man inte bor på hotellet?<br>Det går jättebra att besöka vårt spa som dagspa-gäst, i mån av plats.</p>';
  const calendar = '<link rel="canonical" href="https://www.smogenshafvsbad.se/spa/dagspa/"><h1>Dagspa</h1>' +
    '<p>Det går även att boka enbart entré till spa måndag-torsdag 295:-,<br>fredag-söndag (samt röd dag + dag innan helgdag) 345:-<br>' +
    'Bokningsbart i mån av plats. Helger bokas endast med kort varsel.</p>';
  const section = parse(id, html, { facts, calendar });
  assertPass(section, 7);
  assert.equal(section.hours[0].poolKind, undefined);
  assert.equal(on(section, "2027-07-12")[0].publicBookable, true);
  assert.equal(slots(parse(id, html, { facts, calendar: calendar.replace("fredag-söndag", "fredag") })).length, 0);
});

test("Pachanga preserves both publicly sold start times without treating the whole building as one pass", () => {
  const id = "jacyz-pachanga-pool-club";
  const html = canonical(id) + '<main><h1>Pachanga Pool Club</h1><p>Öppettider:<br>08:45 – 22:30</p>' +
    '<div class="fusion-panel"><h3>Måste jag boka en övernattning för att få tillgång till spa?</h3>' +
    '<p>Nej, det behöver du inte. Självklart är du välkommen även utan hotellövernattning!</p>' +
    '<a href="https://booking.jacyzhotel.com/se/extras">Boka spaentré</a></div></main>';
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '"><div>' +
    '<h1>ENTRÉ POOL CLUB &amp; SPA – från 195kr</h1>Välkommen till Pachanga Pool Club &amp; Spa.' +
    '<p>ENTRÉ MORNING<br>• Pool Club &amp; Spa från kl. 08:00 till 10:30 eller 08:15 - 10:45</p>' +
    '<p>ENTRÉ LUNCH<br>• Pool Club &amp; Spa kl. 11:30 - 14:45 eller 11:45 - 15:00 - lunch inkluderat*</p>' +
    '<p>ENTRÉ DAY<br>• Pool Club &amp; Spa kl. 15:30 - 18:30 eller 15:45 - 18:45</p>' +
    '<p>ENTRÉ EVENING<br>• Pool Club &amp; Spa kl. 19:00 - 22:15 eller 19:15 - 22:30</p><p>18 års åldersgräns</p></div>';
  const section = parse(id, html, { calendar });
  assertPass(section, 21);
  assertPass(section, 21, 1);
  assert.deepEqual(spans(section, reviewed), [[690, 885], [930, 1110], [1140, 1335]]);
  assert.deepEqual(spans(section, reviewed, 1), [[705, 900], [945, 1125], [1155, 1350]]);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("15:45", "17:45") })).length, 0);
});

test("Starby links the All Times three-hour pass to the published spa FAQ with an active control", () => {
  const id = "starby-spa";
  const html = canonical(id) + '<button id="q1" class="starby-faq__question" aria-controls="a1" aria-expanded="false">' +
    'Vad har ni för öppettider?</button><div class="starby-faq__answer" aria-labelledby="q1" id="a1" hidden>' +
    '<p>Spa<br>Söndag – måndag: 09.00-19.00<br>Tisdag – torsdag: 12.00-19.00<br>Fredag – lördag: 09.00-21.00</p></div>';
  const calendar = '<link rel="canonical" href="https://boka.starbyhotell.se/sv/extras">' +
    '<a href="/se/extras/a5b09fbe-6042-4934-b04c-9d813d8c6daa?category=6f034d12-bb50-450e-9c0b-c628736bab24">' +
    '<h2>Spaentré - Alla tider</h2><p>Välj vilken tid ni vill börja spa. Från vald starttid har ni tillgång till Starby Spa i tre timmar.</p></a>';
  const facts = '<link rel="canonical" href="https://starbyhotell.se/spa/"><p>Dagspa ger dig tillgång till hela spaanläggningen under en dag.</p>';
  const section = parse(id, html, { facts, calendar });
  assertPass(section, 7);
  assert.match(section.hours[0].notes[0], /tre timmar/u);
  assert.equal(slots(parse(id, html.replace('aria-controls="a1"', 'aria-controls="a2"'), { facts, calendar })).length, 0);
});

test("Carlia requires both a weekday and a weekend Lagoon daypass and ignores the overnight package", () => {
  const id = "carlia-spa-club-lagoon";
  const html = canonical(id) + '<main><h1>Escape, Explore, Enjoy</h1><div class="cms-text-content">' +
    '<p>SPA CLUB</p><h3>Spa Club Lagoon Entré</h3><p>Ta en paus och smit iväg till Carlia över dagen.</p>' +
    '<a href="https://booking.carlia.com/extras/2cab25c4-7f83-4bea-a1e9-88517ce76903">BOKA</a></div>' +
    '<div class="cms-text-content"><h3>Öppettider</h3><p>Alla dagar</p><p>Kl. 15.00–21.00</p><p>BOKA SPA CLUB</p></div></main>';
  const calendar = '<link rel="canonical" href="https://booking.carlia.com/sv/extras">' +
    '<a href="/extras/976ece7c-2232-4fe0-85b3-c35d212218c7"><h2>Entré Spa Club Lagoon Daypass Weekday</h2></a>' +
    '<a href="/extras/2cab25c4-7f83-4bea-a1e9-88517ce76903"><h2>Entré Spa Club Lagoon Daypass Weekend</h2></a>';
  const section = parse(id, html, { calendar });
  assertPass(section, 7);
  assert.deepEqual(spans(section, reviewed), [[900, 1260]]);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("Daypass Weekend", "Stay Weekend") })).length, 0);
});

test("Falkenberg Strandbad reads the actual weekday and weekend day passes through the evening cutoff", () => {
  const id = "falkenberg-strandbad";
  const html = canonical(id) + '<main><p>Öppettider: 09:00 – 00:00.</p><a href="' + venue(id).hoursCalendarUrl + '">Boka Dagspa</a></main>';
  const offer = (name, days, time) => '<p>' + name + '<br>• Bokningsbart ' + days + '<br>• Pool Club access kl. ' + time + '</p>';
  const weekends = "lördag, söndag &amp; lovdagar";
  const calendar = '<link rel="canonical" href="https://booking.strandbaden.se/sv/extras/ce28ff6e-b410-44d5-8947-f49caae5c38e">' +
    '<div><h1>ENTRÉ TILL RETREAT CLUB</h1>Vill du besöka oss utan att övernatta så är det något utav våra Day pass du ska ha!' +
    offer("MORNING RETREAT HELG", weekends, "9:00 - 12:00") + offer("DAY RETREAT", "måndag - fredag", "9:00 - 15:00") +
    offer("DAY RETREAT HELG", weekends, "13:00 - 16:00") + offer("AFTERNOON RETREAT", "måndag - torsdag", "16:00 - 19:00") +
    offer("EVENING RETREAT", "måndag - söndag", "19:00 - 23:30") + '<p>*Retreat Club har 16 års åldersgräns, men:</p></div>';
  const section = parse(id, html, { calendar });
  assertPass(section, 20);
  assert.deepEqual(spans(section, reviewed), [[540, 900], [960, 1140], [1140, 1410]]);
  assert.deepEqual(spans(section, "2027-01-02"), [[540, 720], [780, 960], [1140, 1410]]);
  assert.equal(slots(parse(id, html, { calendar: calendar.replace("16:00 - 19:00", "16:00 - 19:30") })).length, 0);
});

test("Badpalatset Hassela reads the winter pool board after the numbered premiere weekends", () => {
  const id = "hassela-badpalatset";
  const facts = '<link rel=canonical href="' + venue(id).url + '"><main><div class="pricelist-wrapper">' +
    '<div class="pre-title">Prislista Badpalatset Vintern 2026-2027</div></div></main>';
  const html = canonical(id) + '<main><h1>Öppettider vintern 2026/27</h1><div class="pricelist-wrapper">' +
    "<table>" + row("Liftar", "Dag", "Klockan") + row("23 dec-9 jan", "Alla dagar", "09.00-15.30") + "</table>" +
    "<table>" + row("Badpalatset &amp; SPA", "Dag", "Klockan") + row("23 dec-9 jan", "Alla dagar", "12.00-19.00") +
    row("24 dec", "Julafton", "12.00-16.00") + row("31 dec", "Nyårsafton", "12.00-17.00") +
    row("10 jan-13 feb", "Sön-ons", "12.00-17.00") + row("10 jan-13 feb", "Tors-lör", "12.00-19.00") +
    row("14 feb-13 mar", "Alla dagar", "12.00-19.00") + row("14-17 mar", "Sön-ons", "12.00-17.00") +
    row("18 mar-3 apr", "Alla dagar", "12.00-19.00") + row("4 apr", "Sön", "12.00-16.00") + "</table></div></main>";
  const section = parse(id, html, { facts });
  const window = date => section.hours.flatMap((group, i) => group.kind === "swim" &&
    date >= group.validFrom && date <= group.validTo ? spans(section, date, i) : []);
  for (const [date, end] of [["2026-12-24", 960], [reviewed, 1140], ["2026-12-31", 1020], ["2027-01-01", 1140],
    ["2027-01-10", 1020], ["2027-01-14", 1140], ["2027-03-17", 1020], ["2027-04-04", 960]]) {
    assert.deepEqual(window(date), [[720, end]], date);
  }
  assert.deepEqual(window("2027-04-05"), []);
  assert.throws(() => parse(id, html.replace("4 apr", "5 apr"), { facts }), /Hassela/u);
  assert.throws(() => parse(id, html.replace("Tors-lör", "Sön-ons"), { facts }), /Hassela/u);
  assert.throws(() => parse(id, html.replace("2026/27", "2025/26"), { facts }), /Hassela/u);
});

test("Kungsholmstorg keeps verified family bookings when Parkmöllan lists only courses", async () => {
  const { schedule, facilities } = structuredClone(trampoolinSample);
  const family = "Familjesim Öppen simning 1 timme";
  const malmo = "Friskis & Svettis Malmö";
  schedule[0] = schedule[0].filter(r => r.facility !== malmo || r.course !== family);
  const read = () => collectTrampoolinSessions(async url => url === trampoolinFacilitiesUrl ? facilities : schedule,
    "2026-12-11T13:05:00Z");
  const sessions = await read();
  assert.equal(sessions.has(49), false);
  assert.deepEqual(sessions.get(120).sessions.map(row => row.id), [90117, 90514]);
  for (const row of schedule[0]) if (row.course === family) row.wait_only = true;
  await assert.rejects(read(), /family activities missing/u);
  schedule[0] = schedule[0].filter(r => r.facility !== malmo);
  await assert.rejects(read(), /schedules missing/u);
});

const ystadId = "ystad-saltsjobad";
const ystadList = "https://booking.ysb.se/se/standalone-extras";
const ystadCreek = "https://booking.ysb.se/se/extras/b049c3a4-df18-4873-87be-5a4461f027ad";
const ystadParty = "https://booking.ysb.se/se/extras/65b167c3-7293-448d-9b22-f62d74fb10a3";
const ystadHtml = canonical(ystadId) + '<article><h1>Dagspa på Ystad Saltsjöbad</h1><a href="' + ystadList + '">Boka dagspa</a></article>';
const ystadTitle = "The Creek Experience Day 10:00 - 16:00";
const ystadNight = "New Year's - Pool Club Edition";
const ystadPage = (url, html) => '<link rel=canonical href="' + url.replace("/se/", "/sv/") + '">' + html;
const ystadCalendar = {
  list: ystadPage(ystadList, '<a href="' + new URL(ystadCreek).pathname + '"><h2>' + ystadTitle + '</h2></a>' +
    '<a href="' + new URL(ystadParty).pathname + '"><h2>' + ystadNight + "</h2></a>"),
  creek: ystadPage(ystadCreek, "<main><h1>" + ystadTitle + "</h1><p>• Lido Club &amp; Spa kl. 10:00 - 16:00. " +
    "(Utomhuspoolen på innergården inkluderas inte under sommarperioden 16 Juni till 17 augusti.)</p>" +
    "<p>• Bokningsbart måndag-söndag.</p><p>På Lido Club &amp; Spa är det 16-årsgräns.</p>" +
    "<p>För garanterad plats förboka ditt besök.</p></main>"),
  newYear: ystadPage(ystadParty, "<main><h1>" + ystadNight + "</h1><p>Cheers to 2027!</p>" +
    "<p>- Lido Club &amp; Spa klockan 20:30-00:30</p><p>- Endast tillgänglig : Nyårsafton / kvällsspa</p>" +
    "<p>På Lido Club &amp; Spa är det 16-årsgräns.</p><p>Det är ej möjligt att ta emot drop in-gäster.</p></main>"),
};

test("Ystad accepts only the listed Creek package with explicit Monday to Sunday spa access", () => {
  const section = parse(ystadId, ystadHtml, { calendar: ystadCalendar });
  assertPass(section, 7);
  assert.deepEqual(spans(section, reviewed), [[600, 960]]);
  assert.equal(section.sources.hours.url, ystadCreek);
  for (const change of [{ creek: ystadCalendar.creek.replace("måndag-söndag", "utvalda dagar") },
    { list: ystadCalendar.list.replace(ystadTitle, "Endast för hotellgäster") },
    { list: ystadCalendar.list.replace("<a ", "<a hidden ") }]) {
    const changed = parse(ystadId, ystadHtml, { calendar: { ...ystadCalendar, ...change } });
    assert.deepEqual(changed.hours, []);
  }
});

test("Ystad keeps the 2026 New Year booking separate and disallows a new arrival after midnight", () => {
  const section = parse(ystadId, ystadHtml, { calendar: ystadCalendar });
  assertPass(section, 1, 1);
  assert.deepEqual(spans(section, "2026-12-31", 1), [[1230, 1440]]);
  assert.deepEqual(spans(section, "2027-01-01", 1), [[0, 30]]);
  assert.equal(on(section, "2027-01-01", 1)[0].publicBookable, undefined);
  assert.equal(section.hours[1].source.url, ystadParty);
  assert.equal(on(section, "2027-01-07", 1), null);
  const old = { ...ystadCalendar, newYear: ystadCalendar.newYear.replace("2027", "2026") };
  assert.equal(parse(ystadId, ystadHtml, { calendar: old }).hours.length, 1);
  assert.equal(parse(ystadId, ystadHtml, { calendar: ystadCalendar, today: "2027-01-02" }).hours.length, 1);
});

const vidaId = "sodra-berget-vida-spa";
const vidaPage = '<link rel=canonical href="https://www.sodraberget.se/spa/">' +
  "<title>VIDA Spa &amp; Relax | Hotell Södra Berget Sundsvall</title><main>" +
  '<a href="' + venue(vidaId).booking[0].url + '">Boka VIDA Spa</a>' +
  "<section><h2>Öppettider jul &amp; nyår</h2><p>Vi har lite förändrade öppettider på spa under jul och nyår.</p>" +
  "<p>Nyårsafton 31 december11.00 – 01.00</p><p>Söndag 3 januari11.00 – 22.00</p>" +
  "<p>Övriga dagar gäller ordinarie öppettider.</p></section>" +
  "<section><p>Dagspa</p><h2>Entrépriser</h2><p>Slottider</p><h2>Våra slottider på spa</h2>" +
  "<p>Måndag – lördag</p><ul><li>11.00 – 15.00</li><li>15.00 – 19.00</li><li>19.00 – 22.00</li></ul>" +
  "<p>Fredag &amp; lördag till 23.00. På måndagar är barn välkomna under tiderna 11.00 – 15.00 och 15.00 – 19.00 (Minimys).</p>" +
  "<p>Söndag</p><ul><li>11.00 – 14.00</li><li>14.00 – 17.00</li></ul>" +
  "<p>Spaentré ingår ej i hotellbokning där du endast bokar logi.</p></section>" +
  "<section><h2>Öppettider</h2><div><span>Måndag – Torsdag</span><span>11.00 – 22.00</span>" +
  "<span>Fredag – Lördag</span><span>11.00 – 23.00</span><span>Söndag</span><span>11.00 – 17.00</span>" +
  "<span>Nyårsafton 31 december</span><span>11.00 – 01.00</span><span>Söndag 3 januari</span><span>11.00 – 22.00</span>" +
  "</div></section></main>";

test("VIDA follows the current spa page and renders only the verified blank application shell", async () => {
  const title = "Hotell Södra Berget | Spa &amp; Konferens i Sundsvall";
  const shell = "<head><title>" + title + '</title><script type=module src="/assets/index.js"></script></head><body><div id=root></div></body>';
  const url = "https://www.sodraberget.se/spa/";
  const read = async (target, source) => {
    assert.equal(target, url);
    assert.equal(source.title, "Våra slottider på spa");
    assert.equal(source.contentApi, "https://c--aa9a80bc-45c7-4f47-a288-fd834462352f-prod.lovable.cloud/rest/v1/site_content");
    return vidaPage;
  };
  assert.equal(venue(vidaId).hoursUrl, url);
  assert.equal(await hotelSpaBrowserSource(url, shell, read), vidaPage);
  assert.equal(hotelSpaBrowserSource(url, shell.replace(title, "Stängt"), read), undefined);
  assert.equal(hotelSpaBrowserSource(url, shell.replace("</div>", "<p>Underhåll</p></div>"), read), undefined);
  assert.equal(hotelSpaBrowserSource(url + "?preview", shell, read), undefined);
});

test("VIDA separates three day-spa slots, the late Friday and Saturday finish and shorter Sundays", () => {
  const section = parse(vidaId, vidaPage);
  assertPass(section, 20);
  assert.equal(section.hours[0].weeklyBookingSlots, true);
  assert.deepEqual(spans(section, reviewed), [[660, 900], [900, 1140], [1140, 1320]]);
  assert.deepEqual(spans(section, "2027-01-02"), [[660, 900], [900, 1140], [1140, 1380]]);
  assert.deepEqual(spans(section, "2027-01-10"), [[660, 840], [840, 1020]]);
  assert.throws(() => parse(vidaId, vidaPage.replace("15.00 – 19.00", "16.00 – 19.00")), /VIDA/u);
  assert.throws(() => parse(vidaId, vidaPage.replace("till 23.00", "till 22.00")), /VIDA/u);
});

test("VIDA checks both New Year notices before extending past midnight and reopening on Friday", () => {
  const section = parse(vidaId, vidaPage);
  assert.deepEqual(spans(section, "2026-12-31"), [[660, 1440]]);
  assert.deepEqual(spans(section, "2027-01-01"), [[0, 60], [660, 900], [900, 1140], [1140, 1380]]);
  assert.equal(on(section, "2027-01-01")[0].publicBookable, undefined);
  assert.deepEqual(spans(section, "2027-01-03"), [[660, 1320]]);
  assert.throws(() => parse(vidaId, vidaPage.replace("11.00 – 01.00", "11.00 – 23.00")), /holiday hours/u);
  const remaining=vidaPage.replace("<p>Nyårsafton 31 december11.00 – 01.00</p>","").replace("<span>Nyårsafton 31 december</span><span>11.00 – 01.00</span>","");
  const current=parse(vidaId,remaining,{today:"2027-01-02"});
  assert.deepEqual(spans(current,"2027-01-02"),[[660,900],[900,1140],[1140,1380]]);
  assert.deepEqual(spans(current,"2027-01-03"),[[660,1320]]);
  assert.ok(!current.exceptions.some(r=>r.from==="2026-12-31"||r.from==="2027-01-01"));
  assert.throws(()=>parse(vidaId,remaining,{today:"2027-01-01"}),/holiday hours/u);
  assert.throws(()=>parse(vidaId,remaining.replace("Söndag 3 januari11.00 – 22.00","Söndag 3 januari11.00 – 19.00"),{today:"2027-01-02"}),/holiday hours/u);

});

test("Burgsvik reads the three common Wednesday public sauna sessions without guessing the Sunday season", () => {
  const id = "burgsviks-havsbastu";
  const html = canonical(id) + "<div>" + ["Nya allmänna bastutider gäller från 10/5", "Lågsäsong", "Onsdag Söndag",
    "Dam 17-18.30 Herr 17-18.30", "Mix 18.30-20 Mix 18.30-20", "Herr 20-21 Dam 20-21",
    "Högsäsong (sommar + storhelger)", "Onsdag Söndag", "Dam 17-18.30 Familj 16-17", "Mix 18.30-20 Mix 17-18.30",
    "Herr 20-21 Herr 18.3", "Dam 20 - 21", "Familjetid har kommit till utifrån önskemål från föräldrar"]
    .map(t => "<p><span>" + t + "</span></p>").join("") + "</div><table>" + row("PRISER") + row("Vuxna", "60 kr") + "</table>";
  const section = parse(id, html);
  assert.deepEqual(section.hours.map((group, i) => [group.label, ...spans(section, reviewed, i)]), [
    ["Dambastu", [1020, 1110]], ["Mixbastu", [1110, 1200]], ["Herrbastu", [1200, 1260]],
  ]);
  assert.ok(section.hours.every(group => group.week[6] === null));
  assert.throws(() => parse(id, html.replace("17-18.30 Herr", "16-18.30 Herr")), /Burgsvik/u);
  assert.throws(() => parse(id, html.replace("Vuxna", "Medlemmar")), /Burgsvik/u);
});

test("Ulricehamns Kallbadhus reads the association’s moved year-round bath and card-entry page", () => {
  const id = "ulricehamns-kallbadhus";
  const url = "https://ulricehamnskallbad.se/kallbadhuset/";
  const html = '<link rel=canonical href="' + url + '"><main><article><div class="entry-content">' +
    "<h1>Välkommen till kallbadhuset</h1><p>Kallbadhuset är öppet för alla, året runt, varje dag kl. 06.00–22.00.</p>" +
    "<p>Du behöver inte vara medlem för att besöka oss. Vid entrén finns en kortläsare där du enkelt får tillträde " +
    "med årskort, förbetalt badkort eller vanligt betalkort.</p><p>Alla dagar, året runt. Kl. 06.00–22.00.</p></div></article></main>";
  const section = parse(id, html);
  assert.equal(section.sources.hours.url, url);
  assert.deepEqual(spans(section, reviewed), [[360, 1320]]);
  assert.deepEqual(spans(section, "2027-01-01"), [[360, 1320]]);
  assert.throws(() => parse(id, html.replace("06.00–22.00", "06.00–17.00")), /Ulricehamn/u);
  assert.throws(() => parse(id, html.replace("inte vara medlem", "vara medlem")), /Ulricehamn/u);
});

test("Högby imports the replacement Badpaket date picker and skips the full morning and holiday dates", () => {
  const id = "hogby-spa", company = "e88abf60-5239-4159-9fb2-61c04f9ed6b1";
  const page = (from, to, times) => ({
    url: "https://api.bookmore.com/services/123418/availabletimes?" + new URLSearchParams({
      CompanyId: company, From: from + "T23:00:00.000Z", To: to + "T22:59:59.999Z", Duration: "210",
    }), status: 200, data: { CompanyId: company, ServiceId: 123418, TimesFreeTextSingle: "plats kvar",
      TimesFreeTextMultiple: "platser kvar", Times: times.map(([date, start, end, seats]) => ({
        From: date + "T" + start + ":00", To: date + "T" + end + ":00", Free: seats, FreeSpots: seats,
        ExceptionTexts: seats ? [] : [{ Reason: "" }],
      })) },
  });
  const calendar = [
    page("2026-12-29", "2027-01-03", [[reviewed, "09:30", "13:00", 0], [reviewed, "13:00", "16:30", 17],
      ["2026-12-31", "09:30", "13:00", 0]]),
    page("2027-01-03", "2027-01-31", [["2027-01-19", "09:30", "13:00", 18], ["2027-01-19", "13:00", "16:30", 20]]),
  ];
  const section = parse(id, "<main><h1>Boka spadag</h1></main>", { calendar });
  assertPass(section, 1);
  assert.deepEqual(spans(section, reviewed), [[780, 990]]);
  assert.match(on(section, reviewed)[0].note, /telefon eller mejl/u);
  assert.equal(on(section, "2026-12-31"), null);
  assert.deepEqual(spans(section, "2027-01-19", 1), [[570, 780], [780, 990]]);
  assert.equal(section.hours[1].bookingSlots, true);
  for (const edit of [pages => pages[0].data.ServiceId++, pages => pages[0].data.Times[1].FreeSpots--,
    pages => pages[1].url = pages[1].url.replace("2027-01-31", "2027-01-24"), pages => pages.shift()]) {
    const changed = structuredClone(calendar);
    edit(changed);
    assert.throws(() => parse(id, "<main></main>", { calendar: changed }), /Högby/u);
  }
});

test("Grinda and the other verified booking sites use the same BookVisit queue as Ystad", () => {
  const aliases = [
    "boka.grinda.se", "bokning.badhotellet.com", "book.slottsholmen.com", "boka.farnaherrgard.se",
    "boka.hogbobrukshotell.se", "boka.lovik.se", "boka.villaforesta.se", "booking.willowhotel.se",
    "boka.mossbylund.se", "boka.hooksherrgard.se", "boka.trosastadshotell.se", "staying.hotelrivierastrand.se",
  ];
  for (const host of aliases) {
    assert.equal(sourceResponse.sourceDownloadGroup(new URL("https://" + host + "/sv/extras")),
      sourceResponse.sourceDownloadGroup(new URL(ystadCreek)), host);
  }
  assert.equal(sourceResponse.sourceDownloadGroup(new URL("https://grinda.se/")), "grinda.se");
  assert.equal(sourceResponse.sourceDownloadGroup(new URL("https://boka.grinda.se.example.org/")), "boka.grinda.se.example.org");
});

test("An operator's longer Retry-After pauses Maryhill and its queued siblings within the Swedish import budget", async () => {
  let now = Date.parse("2026-12-30T04:08:00Z");
  const started = now;
  const times = [];
  const pace = sourceResponse.bookVisitPacing(() => now, async ms => { now += ms; });
  const url = "https://booking.maryhillestate.com/sv/extras/0c8b4412-406c-4435-b395-e1e835188c41";
  for (let i = 0; i < 116; i++) {
    await pace.beforeRequest(url);
    times.push(now);
    if (i === 83) pace.throttle(sourceResponse.retryAfterMilliseconds("60", now));
    if (i === 91) pace.throttle();
  }
  assert.equal(times[84] - times[83], 60_000);
  assert.equal(times[92] - times[91], 30_000);
  assert.ok(times.every((value, i) => !i || value - times[i - 1] >= 3_250));
  assert.ok(now - started < 540_000);
  const end = now;
  pace.throttle(240_000);
  await assert.rejects(pace.beforeRequest(url), /later retry/u);
  await assert.rejects(pace.beforeRequest(ystadCreek), /later retry/u);
  assert.equal(now, end);
  // One date lookup, two month reads and the simultaneous HTML queue all
  // observe the same start spacing, even when a pause arrives mid-wait.
  let calls = 0;
  const concurrent = sourceResponse.bookVisitPacing(() => now, async ms => {
    now += ms;
    if (++calls === 1) concurrent.throttle(30_000);
  });
  const starts = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    await concurrent.beforeRequest(url);
    starts.push(now - end);
  }));
  assert.deepEqual(starts, [0, 33_250, 36_500, 39_750]);
});

const nordmalingId = "hammarhallens-simhall";
const nordmalingChristmasPage = '<main><div class="sv-text-portlet-content">' +
  ["Öppentider jullov", "Tisdag 22/12 13-18 allmänhet 18-20 vuxensim", "Onsdag 23/12 11-15 gratisbad för alla (julkul med gott)",
    "Torsdag 24/12 (julafton) Stängt", "Fredag 25/12 Stängt", "Lördag 26/12 Stängt", "Söndag 27/12 Stängt",
    "Måndag 28/12 13-20 allmänhet", "Tisdag 29/12 13-20 allmänhet", "Onsdag 30/12 11-15 allmännhet",
    "Torsdag 31/12 Stängt", "1/1 Fredag Stängt", "2/1 Lördag 9-15 allmänheten", "3/1 Söndag Stängt"]
    .map(t => "<p>" + t + "</p>").join("") +
  "</div><h2>Öppettider 2026</h2><table>" + row("Dag", "Tid", "Typ av bad") +
  row("Måndag", "11.00-13.00", "Allmänhetens bad") + row("", "15.00-15.45", "Vattengympa - Drop in") +
  row("Tisdag", "16.00-18.00", "Allmänhetens bad") + row("", "18.00-20.00", "Vuxensim") +
  row("Onsdag", "06.00-08.00", "Morgonsim") + row("", "11.00-13.00", "Allmänhetens bad") +
  row("", "15.00-20.00", "Allmänhetens bad") + row("Torsdag", "13.00-20.00", "Allmänhetens bad (30 grader)") +
  row("Lördag", "09.00-15.00", "Allmänhetens bad") + "</table></main>";

test("Hammarhallen reads the holiday board through January without repeating its ordinary Wednesday hours", () => {
  const section = parse(nordmalingId, nordmalingChristmasPage);
  assert.deepEqual(spans(section, reviewed), [[660, 900]]);
  assert.deepEqual(on(section, "2026-12-31"), []);
  assert.deepEqual(on(section, "2027-01-01"), []);
  assert.deepEqual(spans(section, "2027-01-02"), [[540, 900]]);
  assert.equal(on(section, "2027-01-04"), null);
  assert.equal(on(section, "2026-12-23")[0].note, "Gratisbad för alla.");
  assert.equal(on(section, "2026-12-17")[0].note, "Allmänhetens bad (30 grader)");
  assert.throws(() => parse(nordmalingId, nordmalingChristmasPage.replace("2/1 Lördag", "2/1 Fredag")), /holiday table/u);
  assert.throws(() => parse(nordmalingId, nordmalingChristmasPage.replace("Öppentider jullov", "Meny"),
    { previous: section }), /previously verified/u);
});

test("Hammarhallen retains the holiday adult-only lane and withdraws superseded lane and class times", () => {
  const section = parse(nordmalingId, nordmalingChristmasPage);
  assert.deepEqual(spans(section, "2026-12-22", 1), [[1080, 1200]]);
  assert.equal(on(section, "2026-12-22", 1)[0].restricted, true);
  assert.deepEqual(on(section, "2026-12-29", 1), []);
  assert.deepEqual(on(section, reviewed, 1), []);
  assert.ok(!section.visit?.notes?.some(note => note.includes("Vattengympa med drop-in")));
  assert.ok(parse(nordmalingId, nordmalingChristmasPage, { today: "2026-12-21" }).visit.notes.some(note => note.includes("15.00–15.45")));
});

test("Jörn closes its three listed public swim dates without projecting an undated week into January", () => {
  const id = "jorns-badhus";
  const html = canonical(id) + '<main><article id="post-50"><div class="entry-content"><div class="wp-block-column">' +
    "<p>Jörns bad &amp; sport – en friskvårdsanläggning med möjlighet till lek, träning och avkoppling.</p>" +
    "<div><p>Måndag:<br>Allmäntbad, kl. 15-19<br>Vattengympa kl. 18:30</p>" +
    "<p>Tisdag:<br>Vattengympa kl. 9:30<br>Allmäntbad kl. 15-19<br>Core träning kl. 18.30</p>" +
    "<p>Fredag:<br>Vattengympa kl. 14.00<br>Allmäntbad kl. 15-19</p></div>" +
    "<p><strong>25/12 stängt<br>1/1 stängt<br>5/1 stängt</strong></p><p>Gymmet har öppet alla dagar.</p></div></div></article></main>";
  const facts = "<p>16 meter lång simbassäng</p>";
  const section = parse(id, html, { facts });
  for (const date of ["2026-12-25", "2027-01-01", "2027-01-05"]) assert.deepEqual(on(section, date), []);
  assert.deepEqual(spans(section, "2026-12-29"), [[900, 1140]]);
  const next = parse(id, html, { facts, previous: section, today: "2027-01-04" });
  assert.equal(on(next, "2027-01-04"), null);
  assert.deepEqual(on(next, "2027-01-05"), []);
  assert.equal(on(next, "2027-01-08"), null);
  assert.throws(() => parse(id, html.replace("<strong>", "<strong hidden>"), { facts }), /Jörn holiday/u);
  assert.throws(() => parse(id, html.replace("1/1 stängt", "1/1 öppet"), { facts }), /Jörn holiday/u);
});

const torebodaSchoolYear = "<main><h3>Höstterminen 2026</h3><p>Onsdag 19 augusti–tisdag 22 december</p>" +
  "<h3>Vårterminen 2027</h3><p>Tisdag 12 januari–torsdag 10 juni</p></main>";
const torebodaTimetable = canonical("toreboda-simhall") + "<main><h2>Öppettider höstterminen 2026</h2><ul>" +
  "<li>Tisdag: 15.00–17.30 lek och motion och 17.30–19.30 motionssim.*</li>" +
  "<li>Onsdag: 13.30–15.00 pensionärsbad. 16/12 är sista gången för i år. Startar igen 20/1.</li>" +
  "<li>Torsdag: 15.00–17.30 lek och motion och 17.30–19.30 motionssim.*</li>" +
  "<li>Fredag: 13.00–19.00 lek och motion.</li></ul>" +
  "<p>Kassan stänger 30 minuter före badtidens slut. *Åldersgräns 15 år. Simhallen har stängt alla aftnar, helgdagar och röda dagar.</p>" +
  "<h2>Avvikande öppettider vecka 51-1</h2><ul><li>16/12-13/1 inget pensionärsbad</li><li>23/12-28/12 stängt</li>" +
  "<li>29/12 öppet 09.00-13.00 lek och motion</li><li>30/12-6/1 stängt</li></ul></main>";

test("Töreboda reads the holiday closures, the single play session and its earlier admission deadline", () => {
  const options = { today: "2026-12-23", calendar: torebodaSchoolYear };
  const section = parse("toreboda-simhall", torebodaTimetable, options);
  assert.deepEqual(spans(section, "2026-12-29", 1), [[540, 780]]);
  assert.deepEqual(spans(section, "2026-12-29"), [[540, 750]]);
  for (const date of ["2026-12-23", "2026-12-28", "2026-12-30", "2027-01-04", "2027-01-06"]) {
    assert.deepEqual(on(section, date), []);
    assert.deepEqual(on(section, date, 1), []);
  }
  assert.equal(on(section, "2027-01-07", 1), null);
  for (const broken of ["<li hidden>30/12-6/1 stängt", "<li>30/12-5/1 stängt"]) {
    assert.throws(() => parse("toreboda-simhall", torebodaTimetable.replace("<li>30/12-6/1 stängt", broken), options), /winter/u);
  }
});

test("Töreboda preserves the pensioner restriction on the named restart without inferring the spring term", () => {
  const section = parse("toreboda-simhall", torebodaTimetable, { calendar: torebodaSchoolYear });
  assert.deepEqual(spans(section, "2027-01-20", 1), [[810, 900]]);
  assert.ok(on(section, "2027-01-20", 1)[0].restricted);
  assert.deepEqual(spans(section, "2027-01-20"), [[810, 870]]);
  assert.equal(on(section, "2027-01-27", 1), null);
  const conflict = parse("toreboda-simhall", torebodaTimetable, { today: "2026-12-16", calendar: torebodaSchoolYear });
  assert.equal(on(conflict, "2026-12-16", 1), null);
  assert.throws(() => parse("toreboda-simhall", torebodaTimetable.replace("igen 20/1", "igen 27/1"),
    { calendar: torebodaSchoolYear }), /winter/u);
});

const stromDates = [
  ["2026-12-23", "Onsdag 23 december", "06.30-15.00"],
  ["2026-12-24", "Julafton Torsdag 24 december"],
  ["2026-12-25", "Juldagen Fredag 25 december"],
  ["2026-12-26", "Annandag jul Lördag 26 december"],
  ["2026-12-31", "Nyårsafton Torsdag 31 december"],
  ["2027-01-01", "Nyårsdagen Fredag 1 januari"],
  ["2027-01-05", "Tisdag 5 januari", "06.30-16.00", "12.00-15.00", "08.00 – 11.00"],
  ["2027-01-06", "Trettondedag jul Onsdag 6 januari", "06.30-16.00"],
];
const stromClosed = '<span aria-label="Stängt">–</span>';
const stromMobile = (heading, field) => "<h4>" + heading + "</h4><dl>" +
  stromDates.filter((_, n) => field !== 4 || n !== 0 && n !== 3).map(row =>
    (field === 4 ? "<div>" : '<div data-date="' + row[0] + '">') +
    "<dt>" + row[1] + "</dt><dd>" + (row[field] ?? stromClosed) + "</dd></div>").join("") + "</dl>";
const stromBoard = '<link rel="canonical" href="https://stromstad-bad.se/kontakt-oppettider">' +
  '<main><h1>Kontakta oss</h1><section id="oppettider"><div><h3 id="jul-och-nyar">Öppettider jul &amp; nyår</h3>' +
  "<table><caption>Öppettider jul &amp; nyår: Bad, Träning och Kallbadhus</caption>" +
  "<thead><tr><th>Dag</th><th>Bad</th><th>Träning</th><th>Kallbadhus</th></tr></thead><tbody>" +
  stromDates.map(([date, label, bath, cold]) => '<tr data-date="' + date + '"><th>' + label +
    "</th><td>" + (bath ?? stromClosed) + "</td><td>06.00-16.00</td><td>" + (cold ?? stromClosed) + "</td></tr>").join("") +
  "</tbody></table>" + stromMobile("Bad", 2) + stromMobile("Kallbadhus", 3) +
  "</div><p>Övriga dagar öppet som vanligt.</p></section></main>";
const stromWeek = (slots, wide) => slots.map((slot, i) => {
  const name = weekdays[i][0].toUpperCase() + weekdays[i].slice(1);
  return wide ? '<tr data-day="' + i + '"><th scope="row">' + name + "</th><td>" + slot + "</td></tr>" :
    '<div data-day="' + i + '"><dt>' + name + "</dt><dd>" + slot + "</dd></div>";
}).join("");

test("Strömstad cold bathing uses its own shortened January session and confirmed holiday closures", () => {
  const id = "stromstads-kallbadhus";
  const html = '<link rel="canonical" href="https://stromstad-bad.se/kallbadhus">' +
    "<title>Kallbadhus i Strömstad – Strömstads Badanstalt</title><main><h1>Kallbadhus</h1>" +
    '<section aria-labelledby="oppettider-priser-rubrik"><div><h3>Sommarbad</h3><p>Öppet juni – juli – augusti</p>' +
    "<ul><li>Mån–fre 09.00–19.00</li><li>Lördag 10.00–16.00</li><li>Söndag 10.00–17.00</li></ul><p>Fri entré!</p></div>" +
    "<div><h3>Vinterbad med bastu</h3><p>Uppehåll under juni – juli – augusti</p><p>Bastu med salta bad!</p><p>Alkoholförbud råder.</p>" +
    "<ul><li>Tisdagar kl. 15.00–20.00</li><li>Torsdagar kl. 15.00–20.00</li><li>Söndagar kl. 11.00–16.00</li></ul>" +
    "<p>Pris: 60 kr / Alt. årskort 1200 kr</p></div></section></main>";
  const section = parse(id, html, { calendar: stromBoard });
  assert.deepEqual(spans(section, "2027-01-05", 1), [[720, 900]]);
  assert.deepEqual(on(section, "2026-12-31", 1), []);
  assert.deepEqual(spans(section, "2027-01-03", 1), [[660, 960]]);
  assert.equal(on(section, "2027-01-05"), null);
  assert.throws(() => parse(id, html, { calendar: stromBoard.replace("12.00-15.00", "12.00-18.00") }), /Conflicting/u);
  assert.throws(() => parse(id, html, { calendar: stromBoard.replace("Kallbadhus</th>", "Bastu</th>") }), /Incomplete/u);
});

test("Strömstad main pool no longer promises its weekday schedule on New Year and Epiphany", () => {
  const id = "stromstads-badanstalt";
  const week = ["06.30-19.00 (Vuxensim kl: 18-19)", "06.30-18.00", "06.30-19.00", "06.30-18.00", "08.00-19.00", "08.00-16.00", "12.00-17.00"];
  const html = '<link rel="canonical" href="https://stromstad-bad.se/simhall"><main><h1>Simhall med saltvatten</h1>' +
    '<section aria-labelledby="oppettider-rubrik"><table><tbody>' + stromWeek(week, true) +
    "</tbody></table><dl>" + stromWeek(week, false) + "</dl></section></main>";
  const section = parse(id, html, { calendar: stromBoard });
  assert.deepEqual(on(section, "2026-12-31"), []);
  assert.deepEqual(on(section, "2027-01-01"), []);
  assert.deepEqual(spans(section, "2027-01-05"), [[390, 960]]);
  assert.deepEqual(spans(section, "2027-01-06"), [[390, 960]]);
  assert.equal(on(section, "2027-01-04")[1].restricted, true);
  assert.throws(() => parse(id, html, { calendar: stromBoard.replace("2027-01-06", "2028-01-06") }), /Conflicting/u);
});

test("Strömstad rehab keeps its holiday morning restricted and suppresses regular swimming on closed dates", () => {
  const id = "stromstads-rehabbassang";
  const html = '<link rel="canonical" href="https://stromstad-bad.se/rehabbassang"><main><h1>Rehabbassäng</h1>' +
    "<section><h2>Välkommen till Rehabbassängen!</h2><p>Bassängen är tillgänglig för dig med särskilda behov " +
    "av vattenträning och rehabilitering.</p></section><section><div><h3>Öppettider:</h3><dl>" +
    stromWeek(["08.00–11.00", "15.00–18.00", "08.00–11.00", "13.00–16.00", "08.00–11.00"], false) +
    "</dl><div>" + stromMobile("Jul &amp; nyår", 4) + "</div><p>Övriga dagar öppet som vanligt.</p></div></section></main>";
  const section = parse(id, html);
  assert.deepEqual(spans(section, "2027-01-05"), [[480, 660]]);
  assert.equal(on(section, "2027-01-05")[0].restricted, true);
  assert.deepEqual(on(section, "2027-01-06"), []);
  assert.throws(() => parse(id, html.replace("Stängt", "Okänt")), /slot/u);
});

const hjortvikenMain = "hjortviken-pool-club";
const hjortvikenOutside = "hjortviken-pool-club-utomhus";
const hjortvikenProduct = id => "https://booking.hjortviken.se/extras/" + id + "?category=POOL+CLUB+SESSION";
const hjortvikenDay = { date: reviewed, url: hjortvikenProduct("a0fc6c24-4f71-4486-92db-8fe43f955bc2"), rows: [
  "Pool Club Morning 09:00 - 11:30", "Pool Club Day 12:00 - 16:00", "Pool Club Evening 18:00 - 22:30",
] };
const hjortvikenParty = { date: "2026-12-31", url: hjortvikenProduct("9a53de04-9e43-4a85-92e1-82cf24413b3c"), rows: [
  "NYE Breakfast Session Dayspa (09:00-11:30)", "NYE Morningsession & Lunch Dayspa (09:00-11:30)",
  "NYE Dayspa & Lunch (12:00-16:00)", "NYE Eveningsession with bubbles (19:00-00:30)",
] };
const hjortvikenDescription = '<link rel="canonical" href="https://booking.hjortviken.se/sv/extras/a0fc6c24-4f71-4486-92db-8fe43f955bc2">' +
  "<div><h1>DAYSESSION POOL CLUB 2026</h1><br>inomhus- och utomhuspooler<br>13:00–16:00<br>" +
  "Boka din session i förväg.<br>OBS 16-årsgräns gäller i Pool Club.</div>";

test("Hjortviken uses the offered date’s sessions instead of five generic marketing times", () => {
  const section = parse(hjortvikenMain, hjortvikenDescription, { calendar: [hjortvikenDay] });
  assert.equal(section.hours.length, 1);
  assert.equal(section.hours[0].validFrom, reviewed);
  assert.equal(section.hours[0].validTo, reviewed);
  assert.deepEqual(spans(section, reviewed), [[540, 690], [720, 960], [1080, 1350]]);
  assert.ok(on(section, reviewed).every(s => s.restricted && s.publicBookable && s.note === "Från 16 år."));
  assert.equal(on(section, "2026-12-31"), null);
  assert.ok(!section.visit.notes.some(t => t.includes("13:00–16:00")));
  assert.throws(() => parse(hjortvikenMain, hjortvikenDescription,
    { calendar: [{ ...hjortvikenDay, date: "2026-12-31" }] }), /Wrong Hjortviken/u);
});

test("Hjortviken separates the adult-only NYE product and counts its two morning meal options as one swim", () => {
  const section = parse(hjortvikenOutside, hjortvikenDescription, { calendar: [hjortvikenDay, hjortvikenParty] });
  assert.equal(section.hours.length, 2);
  assert.deepEqual(spans(section, "2026-12-31", 1), [[540, 690], [720, 960], [1140, 1440]]);
  assert.match(on(section, "2026-12-31", 1)[2].note, /18 år.*00.30/u);
  assert.equal(section.booking[1].url, hjortvikenParty.url);
  assert.equal(on(section, "2027-01-01", 1), null);
  for (const bad of [{ rows: ["Dinner (19:00-22:30)"] }, { date: "2027-01-01" }, { url: "https://example.test/" }]) {
    assert.throws(() => parse(hjortvikenOutside, hjortvikenDescription,
      { calendar: [{ ...hjortvikenParty, ...bad }] }), /Hjortviken/u);
  }
});

const hogevallEdition = '<link rel="canonical" href="/hogevall/oppettider-priser-och-kontakt/oppettider-pa-hogevall">' +
  '<h1 id="h-OppettiderpaHogevall">Öppettider på Högevall</h1>' +
  '<h2 id="h-Oppettiderjulochnyar202621decembertill10januari">Öppettider jul och nyår 2026 (21 december till 10 januari)</h2>';
const hogevallRows = groups => "<table><tbody>" + groups.map(([date, times]) => row(date,
  times.split(",").map(value => "<p>" + value + "</p>").join(""))).join("") + "</tbody></table>";

test("Högevall reads the revised diving days separately when 22 December only permits a late session", () => {
  const ordinary = "11.00–11.40,12.30–14.00,16.00–17.00";
  const html = hogevallEdition + '<h3 id="h-Hopptornet">Hopptornet</h3>' + hogevallRows([
    ["21 december", ordinary], ["22 december", "16.00-18.00"], ["23 december", ordinary],
    ["24 december (julafton)", "9.00–12.00"], ["25 december (juldagen)", "11.00–11.40,12.30–14.00"],
    ["26–30 december", ordinary], ["31 december (nyårsafton)", "9.00–12.00"],
    ["1 januari 2027 (nyårsdagen)", "12.30–14.00,16.00–17.00"], ["2–6 januari 2027", ordinary], ["9–10 januari 2027", ordinary],
  ]) + '<h3 id="h-Oppettiderforhopptornet">Öppettider för hopptornet</h3>' +
    "<p>Hopptornet finns vid tävlingsbassängen. Hopptornet och bassängen är öppen för allmänheten på tiderna nedan.</p>";
  const results = parseHogevallHolidayDiving(html, "2026-12-21");
  assert.equal(results.length, 19);
  assert.match(results[1].text, /kl. 16.00–18.00[.]$/u);
  assert.equal(results.some(r => r.from === "2027-01-08"), false);
  assert.throws(() => parseHogevallHolidayDiving(html.replace("22 december", "21 december"), reviewed), /date/u);
});

test("Högevall refreshes the 75–80 cm combination pool family board under its new full holiday heading", () => {
  const html = hogevallEdition + '<h3 id="h-Familjetiderikombibassangen">Familjetider i kombibassängen</h3>' +
    "<p>Djup 75-80 cm</p>" + hogevallRows([
      ["21–22 december", "8.30–18.00"], ["23 december", "9.00–18.00"], ["24 december (julafton)", "8.30–12.00"],
      ["25 december (juldagen)", "9.00–15.00"], ["26–27 december", "8.30–15.00"], ["28–29 december", "8.30–18.00"],
      ["30 december", "9.00–18.00"], ["31 december (nyårsafton)", "9.00–12.00"],
      ["1 januari 2027 (nyårsdagen)", "12.00–18.00"], ["2–3 januari 2027", "8.30–15.00"], ["4–5 januari 2027", "8.30–18.00"],
      ["6 januari 2027", "9.00–15.00"], ["7 januari 2027", "8.30–18.00"], ["8 januari 2027", "9.00–15.00"],
      ["9–10 januari 2027", "8.30–15.00"],
    ]);
  const results = parseHogevallHolidayFamily(html, reviewed);
  assert.equal(results.length, 12);
  assert.match(results[0].text, /09.00–18.00.*75–80 cm/u);
  assert.match(results[2].text, /12.00–18.00/u);
  assert.throws(() => parseHogevallHolidayFamily(html.replace("till 10 januari", "till 12 januari"), reviewed), /edition/u);
});

test("Maserhallen Relax refreshes from the shorter dated board with 29 December and Epiphany Eve closed", () => {
  const rows = [
    "29/12 STÄNGT", "30/12 Onsdag: 09.00-13.00", "31/12 Nyårsafton 08.00-12.00",
    "1/1 Nyårsdagen STÄNGT", "2/1 Lördag 10.00-17.00", "3/1 Söndag: 10.00-17.00", "4/1 Måndag: 09.00-13.00",
    "5/1 Trettondagsafton STÄNGT", "6/1 Trettondedag jul: 10.00-17.00", "7/1 Torsdag 13:00-20:00",
    "8/1 Fredag: 08.00-20.00", "9/1 Lördag 10.00-17.00", "10/1 Söndag: 10.00-17.00",
  ];
  const html = '<link rel="canonical" href="' + venue("maserhallen").exceptionsUrl + '"><main><h2 id="h-Relax">Relax</h2>' +
    rows.map(line => "<p>" + line + "</p>").join("") + "</main>";
  const days = parseMaserhallenRelaxHoliday(html, reviewed);
  assert.equal(days.length, 13);
  assert.deepEqual(days[0].windows, []);
  assert.deepEqual(days.find(d => d.date === "2027-01-05").windows, []);
  assert.deepEqual(days.find(d => d.date === "2027-01-07").windows, [{ start: 780, end: 1200 }]);
  assert.throws(() => parseMaserhallenRelaxHoliday(html.replace("29/12 STÄNGT", "29/12 09.00-13.00"), reviewed), /Unreadable/u);
  assert.throws(() => parseMaserhallenRelaxHoliday(html.replace("5/1 Trettondagsafton", "4/1 Trettondagsafton"), reviewed), /Ambiguous/u);
});

test("TanumStrand retires the removed Christmas URL while keeping the New Year and Nightspa programmes", () => {
  const id = "tanumstrand-spa-horisont";
  assert.equal(venue(id).exceptionsUrl, undefined);
  const html = canonical(id) + '<main id="content"><h1>Öppettider &amp; Priser</h1>' +
    "<p>SPA Horisont är öppet året om. Vi tar emot drop in i mån av plats, men vi rekommenderar varmt att du förbokar din SPA-entré innan ankomst.</p>" +
    '<div class="elementor-widget-container"><p>Öppettider alla dagar om året:</p>' +
    "<p>Kl 9.00-11.30</p><p>Kl. 11.30-14.00</p><p>Kl 14.30-17.00</p><p>Kl 17.30-20.00</p>" +
    "<p>Fre och lör från 1 oktober 2026 till 18 juni 2027 – Nightspa kl 17.30-23.00</p></div></main>";
  const calendar = '<link rel="canonical" href="' + venue(id).hoursCalendarUrl + '">' +
    "<h3>Välkommen att fira in 2027 med oss på TanumStrand!</h3><h6>Alla dagar:</h6>" +
    "<ul><li>SPA Horisont öppet 09.00-20.00 och på nyårsdagen till 23.00 – Drop in eller förboka för spa.</li></ul>";
  const section = parse(id, html, { calendar, facts: "<p>Ingår alltid i alla dagSPA paket</p>" });
  assert.equal(on(section, "2027-01-01"), null);
  assert.deepEqual(spans(section, "2027-01-02").at(-1), [1050, 1380]);
  assert.throws(() => parse(id, html, { calendar: calendar.replace("2027", "2026") }), /New Year/u);
});

test("Bullsjön replaces the unavailable campsite domain without attributing another beach’s contact details to the pool", async () => {
  const camp = "https://malungscamping.com/";
  const directory = "https://malung-salen.se/kultur-och-fritid/badplatser";
  const listing = '<main><div class="sv-text-portlet-content"><h2>Badplats</h2><a href="tel:028099999">0280-99 999</a></div>' +
    '<div class="sv-text-portlet-content"><h2 id="h-BullsjonsbassangpaMalungsCamping">Bullsjöns bassäng på Malungs Camping</h2>' +
    '<p>Öppet: Alla dagar 11–19</p><p>Kontakt: 0280-220 44</p><p>Facebook: <a href="https://www.facebook.com/campingmalung">Malungs camping</a></p></div></main>';
  const footer = '<footer>Malungs Camping<p>Bullsjövägen 1</p><p>Tel: +46 (0)280-22044</p><p>Mail: info@malungscamping.com</p></footer>';
  const collect = async (operator, previous = []) => {
    const fetch = async url => {
      if (url === directory) return listing;
      if (url === camp && operator) return operator;
      throw new Error("Unavailable source");
    };
    const scoped = async (name, check) => {
      if (!["Bullsjöns bassäng", directory, camp].includes(name)) return;
      if (name === camp && !operator) return;
      return check();
    };
    const [facility] = await importRegistered(fetch, scoped, { facilities: previous }, reviewed + "T08:13:00Z", reviewed);
    return facility;
  };
  const verified = await collect(footer);
  const [pool] = verified.sections;
  assert.equal(pool.website, camp);
  assert.equal(pool.sources.facts.url, directory);
  assert.deepEqual(pool.contact, { phone: "+46 (0)280-22044", email: "info@malungscamping.com",
    facebook: "https://www.facebook.com/campingmalung", source: directory, phoneSource: camp, emailSource: camp });
  assert.match(pool.visit.notes[0], /11:00–19:00/u);
  assert.equal(pool.closure.to, "2027-04-30");
  const unavailable = await collect(undefined, [verified]);
  assert.deepEqual(unavailable.sections[0].contact, pool.contact);
  const changed = await collect(footer.replace("Bullsjövägen 1", "Annan camping"), [verified]);
  assert.equal(changed.sections[0].contact?.email, undefined);
});

test("KlosterSPA's newly published NYE sell-out and distinct 2027 summer/autumn programmes remain scoped",()=>{
  const updated=klosterWinter.replace("<p>Tisdag till torsdag 11.00 till 19.00</p>",
    "<p>Torsdag 31 december, nyårsafton, har vi öppet 10.00 till 00.00. Dagen är fullbokad, och kvar att boka är midnattsspat 19.00 till 00.00.</p><p>Tisdag till torsdag 11.00 till 19.00</p>")
    .replace("<p>1 juni till 5 oktober</p><p>Alla dagar 14.00 till 19.00</p>","<p>1 juni till 29 augusti</p><p>Alla dagar 14.00 till 19.00</p>"+
      "<p>30 augusti till 23 september</p><p>Måndag till torsdag 14.00 till 19.00</p><p>Fredag till söndag 10.00 till 19.00</p>"+
      "<p>Från 24 september</p><p>Måndag 14.00 till 18.00 (ingen lunchservering)</p><p>Tisdag till torsdag 11.00 till 18.00</p>"+
      "<p>Fredag 11.00 till 22.00</p><p>Lördag 09.00 till 22.00</p><p>Söndag 10.00 till 17.00</p>")
    .replace("<p>Vill du hellre komma spontant","<p>Kommer ni som konferens eller med ett eget sällskap har vi öppet för er också efter ordinarie stängning. Konferensgäster har vanligtvis spat kl. 17.30 till 19.00, och det är alltid tiden i er bokning som gäller.</p><p>Har du bokat ett paket står din spatid i bekräftelsen. Vi rekommenderar alltid att du bokar din plats i förväg, eftersom tiden du önskar kan bli fullbokad. Vill du hellre komma spontant");
  const facility=parseRegistered(venue(kloster),updated,updated,"2026-12-31","2026-12-31T04:20:00Z");
  const section=facility.sections[0],nyt=on(section,"2026-12-31");
  assert.deepEqual(nyt,[{start:1140,end:1440,restricted:true,publicBookable:true,
    note:"Dagen är fullbokad. Midnattsspa: förboka och kontrollera lediga platser."}]);
  assert.equal(isCatalogue({version:1,generatedAt:"2026-12-31T04:20:00Z",directories:[],facilities:[facility]}),true);
  assert.deepEqual(section.hours.map(g=>[g.validFrom,g.validTo]),[["2026-12-28","2026-12-31"],["2027-01-01","2027-05-31"],["2027-06-01","2027-08-29"],["2027-08-30","2027-09-23"],["2027-09-24","2027-12-31"]]);
  assert.deepEqual(spans(section,"2027-09-03",3),[[600,1140]]);
  assert.deepEqual(spans(section,"2027-09-24",4),[[660,1320]]);
  assert.throws(()=>parse(kloster,updated.replace("23 september","24 september"),{today:"2026-12-31"}),/Unrecognized KlosterSPA/u);
});
