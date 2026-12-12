import assert from "node:assert/strict";
import test from "node:test";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { parseSerenaPool, serenaPool } from "../scripts/serena-pool-hours.mjs";

// Minimal serenafi opening-hours-water page: identity chrome + the
// exact legend/season lines the parser pins (checked 2026-12-12).
const pageLines = [
  "Avoinna: 11:00-19:00", "Suljettu", "Avoinna: 11:00-20:00",
  "Pääsymaksullinen K-20 tapahtuma*",
  "Serena-retkeä ei tarvitse varata etukäteen! Voit kuitenkin ostaa lippusi nettikaupasta ennakkoon.",
  "Tarkistathan päiväkohtaiset aukioloajat ennen vierailuasi. Muutokset aukioloaikoihin ovat mahdollisia.",
  "Valkoinen taustaväri = aukioloaikoja ei ole vielä julkaistu kyseiselle ajalle.",
  "Harmaa taustaväri = vesipuisto suljettu.",
  "Vesipuisto avoinna:",
  "Talvi-kevätkausi 2026-2027:",
  "Avoinna viikonloppuisin la-su klo 11-19. Poikkeukset alla:",
  "Lomasesonkeina avoinna laajennetusti:",
  "Joululomat 26.12.26-6.1.27: avoinna joka päivä klo 11-19",
  "Talvilomaviikot 8-9: avoinna joka päivä 20.2.-7.3.27 klo 11-19",
  "Pääsiäinen: avoinna joka päivä pe-ma 26.–29.3.27 klo 11-19",
  "*Erillismaksullinen K-20 tapahtuma 12.-13.3.27. Tarkemmat tiedot:",
  "Pe 12.3. Hard Paradise https://hardparadise.fi/",
  "La 13.3. Waterland https://waterland.fi/",
  "Vesipuisto ei avoinna muulle yleisölle la-su 13.-14.3.27.",
  "Kevätkausi päättyy su 2.5.27. Huoltotauko 3.5.-4.6.27: vesipuisto suljettu",
  "Kesäkausi alkaa la 5.6.",
  "Avoinna 5.-30.6. joka päivä klo 11-19",
  "Avoinna 1.7.-1.8. joka päivä klo 11-20",
  "Avoinna 2.-15.8. joka päivä klo 11-19",
  "Kesäkausi päättyy su 15.8.27. Huoltotauko 16.8.-15.10.27",
  "Syyskausi alkaa la 16.10.27",
  "Syyslomat: avoinna päivittäin 16.-24.10.27 klo 11-19",
  "Tämän jälkeen avoinna viikonloppuisin la-su klo 11-19",
  "Hiihtokeskus on avoinna oman aukiolokalenterinsa mukaisesti. Ravintolapisteiden aukiolosta lisätietoa ravintolat-osiosta. Altaiden ja liukumäkien aukiolotiedot löytyvät kalenterin alta.",
  "Kesäkaudella (kesä-elokuu) lipunmyynti avautuu 15 min ennen puiston avautumista ja suljetaan 1 h ennen puiston sulkemista. Tämän jälkeen voit vielä ostaa lipun myymälästä.",
  "Liukumäet sekä vesipuiston ulkoaltaat suljetaan 30 minuuttia ennen puiston sulkemista.",
  "Sisäaltaat ja saunaosasto suljetaan 15 minuuttia ennen puiston sulkemista.",
  "Vesipuistosta tulee poistua viimeistään sulkemisaikaan.",
  "Sisä- ja ulkovesipuisto ovat kummatkin avoinna kesäkaudella.",
];
const html = `<!doctype html><html><head>
<title>Vesipuiston aukioloajat - Serena</title>
<link rel="canonical" href="https://serena.fi/vesipuisto/vesipuiston-aukioloajat/"></head>
<body class="wp-singular page-template page-template-page-opening-hours-water"><main>
<h1>Vesipuiston aukioloajat</h1>
<ul><li>Serena</li><li>Vesipuisto</li><li>Vesipuiston aukioloajat</li></ul>
<div class="calendar-container"><div id="calendar-days-water"></div></div>
${pageLines.map(line => `<p>${line}</p>`).join("\n")}
</main></body></html>`;

// Real calendar ranges from the review date (2026-12-12) to the last
// published day (2027-10-31), as [from, to, colour, title?].
const ranges = [
  ["2026-12-12", "2026-12-13", "#0098c8"],
  ["2026-12-14", "2026-12-18", "#a8a8a8"],
  ["2026-12-19", "2026-12-20", "#0098c8"],
  ["2026-12-21", "2026-12-25", "#a8a8a8"],
  ["2026-12-26", "2027-01-06", "#0098c8"],
  ["2027-01-07", "2027-01-08", "#a8a8a8"],
  ["2027-01-09", "2027-01-10", "#0098c8"],
  ["2027-01-11", "2027-01-15", "#a8a8a8"],
  ["2027-01-16", "2027-01-17", "#0098c8"],
  ["2027-01-18", "2027-01-22", "#a8a8a8"],
  ["2027-01-23", "2027-01-24", "#0098c8"],
  ["2027-01-25", "2027-01-29", "#a8a8a8"],
  ["2027-01-30", "2027-01-31", "#0098c8"],
  ["2027-02-01", "2027-02-05", "#a8a8a8"],
  ["2027-02-06", "2027-02-07", "#0098c8"],
  ["2027-02-08", "2027-02-12", "#a8a8a8"],
  ["2027-02-13", "2027-02-14", "#0098c8"],
  ["2027-02-15", "2027-02-19", "#a8a8a8"],
  ["2027-02-20", "2027-03-07", "#0098c8"],
  ["2027-03-08", "2027-03-11", "#a8a8a8"],
  ["2027-03-12", "2027-03-13", "#dd3333", "Waterland Festival"],
  ["2027-03-14", "2027-03-19", "#a8a8a8"],
  ["2027-03-20", "2027-03-21", "#0098c8"],
  ["2027-03-22", "2027-03-25", "#a8a8a8"],
  ["2027-03-26", "2027-03-29", "#0098c8"],
  ["2027-03-30", "2027-04-02", "#a8a8a8"],
  ["2027-04-03", "2027-04-04", "#0098c8"],
  ["2027-04-05", "2027-04-09", "#a8a8a8"],
  ["2027-04-10", "2027-04-11", "#0098c8"],
  ["2027-04-12", "2027-04-16", "#a8a8a8"],
  ["2027-04-17", "2027-04-18", "#0098c8"],
  ["2027-04-19", "2027-04-23", "#a8a8a8"],
  ["2027-04-24", "2027-04-25", "#0098c8"],
  ["2027-04-26", "2027-04-30", "#a8a8a8"],
  ["2027-05-01", "2027-05-02", "#0098c8"],
  ["2027-05-03", "2027-06-04", "#a8a8a8"],
  ["2027-06-05", "2027-06-30", "#0098c8"],
  ["2027-07-01", "2027-08-01", "#fee700"],
  ["2027-08-02", "2027-08-15", "#0098c8"],
  ["2027-08-16", "2027-10-15", "#a8a8a8"],
  ["2027-10-16", "2027-10-24", "#0098c8"],
  ["2027-10-25", "2027-10-29", "#a8a8a8"],
  ["2027-10-30", "2027-10-31", "#0098c8"],
];
const ddmmyyyy = iso => iso.split("-").reverse().join("/");
const calendar = JSON.stringify(ranges.map(([from, to, color, title]) => ({
  title: title ?? "Opened", start: ddmmyyyy(from), end: ddmmyyyy(to), color,
})));
const at = iso => ({ url: serenaPool.url, checkedAt: iso });
const dec = at("2026-12-12T01:35:00.000Z");
const blocks = out => out.hours.map(h => [
  h.validFrom, h.validTo,
  h.week.map((day, i) => (day.length ? "MTWTFSS"[i] : "-")).join(""),
  h.week.find(day => day.length)[0].start, h.week.find(day => day.length)[0].end,
]);

test("Serena wired once with water-calendar extraUrl", () => {
  assert.equal(finnishPools.filter(e => e.id === serenaPool.id).length, 1);
  assert.equal(serenaPool.extraUrl, "https://serena.fi/wp-json/water/v1/opening-hours-water/");
});

test("2026-12-12..2027-10-31: 12 swim programmes, 15-min rule, K-20 closed", () => {
  const out = parseSerenaPool(html, dec, serenaPool.id, calendar);
  assert.deepEqual(blocks(out), [
    ["2026-12-12", "2026-12-20", "-----SS", 660, 1125],
    ["2026-12-26", "2027-01-06", "MTWTFSS", 660, 1125],
    ["2027-01-09", "2027-02-14", "-----SS", 660, 1125],
    ["2027-02-20", "2027-03-07", "MTWTFSS", 660, 1125],
    ["2027-03-20", "2027-03-21", "-----SS", 660, 1125],
    ["2027-03-26", "2027-03-29", "M---FSS", 660, 1125],
    ["2027-04-03", "2027-05-02", "-----SS", 660, 1125],
    ["2027-06-05", "2027-06-30", "MTWTFSS", 660, 1125],
    ["2027-07-01", "2027-08-01", "MTWTFSS", 660, 1185],
    ["2027-08-02", "2027-08-15", "MTWTFSS", 660, 1125],
    ["2027-10-16", "2027-10-24", "MTWTFSS", 660, 1125],
    ["2027-10-30", "2027-10-31", "-----SS", 660, 1125],
  ]);
  assert.deepEqual(out.exceptions, []);
  assert.ok(out.hours.every(h => h.kind === "swim" && h.facilityOnly && h.week.length === 7));
});

test("text/calendar drift, gaps and edition end all fail closed", () => {
  assert.throws(() => parseSerenaPool(
    html.replace("26.12.26-6.1.27", "26.12.27-6.1.28"), dec, serenaPool.id, calendar));
  assert.throws(() => parseSerenaPool(
    html.replace("</main>", "<p>Vesipuisto suljettu 1.7.2027 huollon vuoksi</p></main>"),
    dec, serenaPool.id, calendar), /competing/u);
  const cal = JSON.parse(calendar);
  // Dropped range (gap), recoloured July, unknown colour, extension
  // past the published calendar, missing calendar.
  assert.throws(() => parseSerenaPool(html, dec, serenaPool.id,
    JSON.stringify(cal.filter(e => e.start !== "14/12/2026"))), /gap/u);
  assert.throws(() => parseSerenaPool(html, dec, serenaPool.id,
    JSON.stringify(cal.map(e => e.start === "01/07/2027" ? { ...e, color: "#0098c8" } : e))), /stated/u);
  assert.throws(() => parseSerenaPool(html, dec, serenaPool.id,
    JSON.stringify(cal.map(e => e.start === "12/12/2026" ? { ...e, color: "#00ff00" } : e))), /colour/u);
  assert.throws(() => parseSerenaPool(html, dec, serenaPool.id,
    JSON.stringify([...cal, { title: "Opened", start: "01/11/2027", end: "07/11/2027", color: "#a8a8a8" }])), /ends/u);
  assert.throws(() => parseSerenaPool(html, dec, serenaPool.id, ""));
  // Edition bounds and wrong id.
  assert.throws(() => parseSerenaPool(html, at("2026-12-11T08:00:00.000Z"), serenaPool.id, calendar), /edition/u);
  assert.throws(() => parseSerenaPool(html, at("2027-11-01T08:00:00.000Z"), serenaPool.id, calendar), /edition/u);
  parseSerenaPool(html, at("2027-07-15T08:00:00.000Z"), serenaPool.id, calendar);
  assert.throws(() => parseSerenaPool(html, dec, "fi-puuhamaan-vesipuisto", calendar));
});
