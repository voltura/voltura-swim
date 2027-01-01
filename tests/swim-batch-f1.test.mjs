import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});

const { hoursFor } = await import("../src/availability.ts");

// Batch F1 (2026-12-10): new and changed parsers for 23 long-tail venues.
// Fixtures are minimal representative excerpts of the published pages, not
// full pages. The spaDayHours configs for the other nine venues in the batch
// were verified against the real saved pages with the same parser and are
// covered by the driver run, not by a fixture here.

const operator = (id, name, url, format, groups, extra = {}) => ({
  id, name, operator: "Batch F1 fixture operator", municipalityCode: "1480",
  format, url, groups, reservationOnly: true, ...extra,
});

test("Actic timetables read a closed day when the day and Stängt share no whitespace", () => {
  const venue = operator("actic-compact-closed-fixture", "Arena Grosvad", "https://www.actic.se/hitta-gym/finspang/grosvad/bad/",
    "acticCarousel", [
      { heading: "Bad", label: "Bad", kind: "swim", poolKind: "lap", poolLength: 25 },
      { heading: "Äventyrsbad", label: "Äventyrsbad", kind: "swim", poolKind: "leisure" },
    ]);
  const list = (label, rows) => "<div class=\"list-opening-hours\"><li><span>Öppettider " + label + "</span></li>"
    + rows.map(([day, time]) => "<li><span>" + day + "</span><span>" + time + "</span></li>").join("") + "</div>";
  const html = "<main>" + list("Bad", [["Måndag", "Stängt"], ["Tisdag", "06.00-20.00"], ["Onsdag", "06.00-20.00"],
    ["Torsdag", "06.00-20.00"], ["Fredag", "06.00-18.00"], ["Lördag", "Stängt"], ["Söndag", "Stängt"]])
    + list("Äventyrsbad", [["Måndag", "Stängt"], ["Tisdag", "10.00-19.30"], ["Onsdag", "10.00-19.30"],
      ["Torsdag", "10.00-19.30"], ["Fredag", "10.00-18.00"], ["Lördag", "Stängt"], ["Söndag", "Stängt"]]) + "</main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  const bad = section.hours.find(group => group.label === "Bad");
  const adventure = section.hours.find(group => group.label === "Äventyrsbad");
  assert.deepEqual(hoursFor(section, bad, "2026-12-14"), []);
  assert.deepEqual(hoursFor(section, bad, "2026-12-15"), [{ start: 360, end: 1200 }]);
  assert.deepEqual(hoursFor(section, bad, "2026-12-18"), [{ start: 360, end: 1080 }]);
  assert.deepEqual(hoursFor(section, adventure, "2026-12-15"), [{ start: 600, end: 1170 }]);
  assert.deepEqual(hoursFor(section, adventure, "2026-12-19"), []);
});

test("Loka Brunn swim uses spa reception, not spa-lounge clocks, and subtracts the cutoff once", () => {
  const url = "https://lokabrunn.se/allman-gastinformation/";
  const venue = operator("loka-brunn-vattensalongen", "Loka Brunn Vattensalongen", url,
    "lokaBrunnSpa", [{ label: "Vattensalongen", kind: "swim" }]);
  const html = `<link rel="canonical" href="${url}"><article><div><h2>Vår spa lounge</h2><p>Våra öppettider<br>Måndag 12.00-19.00
  <br>Tisdag-torsdag 08.00-19.00<br>Fredag-lördag 08.00-19.30<br>Söndag 08.00-16.00</p></div>
  <div><h2>Vattensalongen</h2><p><strong>Spareceptionens öppettider:</strong></p><p>Måndag 12.00-19.30
  <br>Tisdag-torsdag 8.00-19.30<br>Fredagar-lördagar 8.00-20.00<br>Söndagar 8.00-16.30
  <br><em>(poolområdet stängs 30 minuter innan spareceptionen).</em></p></div></article>`;
  const parse = html => parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  const section = parse(html), [group] = section.hours;
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), [{ start: 720, end: 1140 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-15"), [{ start: 480, end: 1140 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-18"), [{ start: 480, end: 1170 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 480, end: 960 }]);
  assert.throws(() => parse(html.replace(/<em>\(poolområdet[^<]*<\/em>/u, "")), /Missing Loka Brunn pool closing note/u);
  assert.throws(() => parse(html.replace("Vattensalongen</h2>", "Lounge</h2>")), /Missing Loka Brunn spa reception block/u);
  assert.throws(() => parse(html.replace(url,"https://lokabrunn.se/vart-spa/")), /Wrong Loka Brunn spa reception source/u);
});

test("Åkersberg Andrum zips the weekday column with the bare hour-range column", () => {
  const venue = operator("akersberg-andrum-spa", "Åkersberg Andrum", "https://akersberg.se/andrum/",
    "akersbergSpa", [{ label: "Andrum", kind: "swim" }]);
  const html = "<main><div data-id=\"dc5bcbe\"><p>Måndag<br />Tisdag<br />Onsdag<br />Torsdag<br />Fredag<br />Lördag<br />Söndag</p></div>"
    + "<div data-id=\"972ba86\"><p>12-19<br />09-19<br />09-19<br />09-19<br />09-22<br />09-22<br />09-16</p></div></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  const [group] = section.hours;
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), [{ start: 720, end: 1140 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-15"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-18"), [{ start: 540, end: 1320 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 540, end: 960 }]);
});

test("Falkenberg Strandbad reads a midnight closing time as 24:00", () => {
  const venue = operator("falkenberg-strandbad", "Falkenberg Strandbad", "https://www.strandbaden.se/pool-club-spa/",
    "falkenbergStrandbad", [{ label: "Retreat Club", kind: "swim" }]);
  const html = "<main><div><p>Öppettider: 09:00 – 00:00.</p></div>"
    + "<div><p>Vilka tider har vi tillgång till Retreat Club?</p><p>Öppettider: kl. 09:00 – 00:00</p></div></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  const [group] = section.hours;
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), [{ start: 540, end: 1440 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 540, end: 1440 }]);
});

test("Ellery Beach House uses the FAQ split for the Indoor Pool, including midnight on Friday and Saturday", () => {
  const venue = operator("ellery-beach-house", "Ellery Beach House – Coco Beach Club", "https://www.ellerybeachhouse.com/beach-club/",
    "elleryBeachHouse", [{ label: "Indoor Pool", kind: "swim" }]);
  const html = "<main><h2>Frågor &amp; Svar</h2><p>Vilka öppettider har poolerna och bastun på Coco Beach Club?</p>"
    + "<p>Pink Roof Pool</p><p>Måndag–torsdag: 09.00–21.00</p><p>Fredag–söndag: 08.00–23.00</p>"
    + "<p>Courtyard Pool</p><p>Varje dag: 08.00–22.00</p>"
    + "<p>Indoor Pool</p><p>Söndag–torsdag: 08.00–23.00</p><p>Fredag–lördag: 08.00–00.00</p>"
    + "<p>Utomhuspool &amp; bastu</p><p>Varje dag: 09.00–23.00</p></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  const [group] = section.hours;
  assert.deepEqual(hoursFor(section, group, "2026-12-17"), [{ start: 480, end: 1380 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-18"), [{ start: 480, end: 1440 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 480, end: 1380 }]);
});

test("Hotel Tylösand keeps last admission as a separate entry group", () => {
  const venue = operator("hotel-tylosand-spa", "Hotel Tylösand – The Spa", "https://www.tylosand.se/spa-traning/spa/om-the-spa",
    "tylosandSpa", [{ label: "The Spa", kind: "swim" }]);
  const html = "<main><div><h2>ÖPPET ALLA DAGAR</h2><p><strong>ÖPPETTIDER</strong></p>"
    + "<p>Måndag-torsdag och söndag klockan 6-21 (entré till klockan 20).</p>"
    + "<p>Fredag-lördag klockan 6-23 (entré till klockan 22).</p></div></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  const swim = section.hours.find(group => group.kind === "swim");
  const entry = section.hours.find(group => group.kind === "entry");
  assert.equal(entry.label, "Insläpp");
  assert.deepEqual(hoursFor(section, swim, "2026-12-14"), [{ start: 360, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-18"), [{ start: 360, end: 1380 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-14"), [{ start: 360, end: 1200 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-18"), [{ start: 360, end: 1320 }]);
});

test("Frost Spa reads the two dated seasons from the opening-hours table", () => {
  const venue = operator("frost-spa-hundfjallet", "Frost Pool & Sauna", "https://www.skistar.com/sv/boende/hotel-lodge/skistar-lodge-hundfjallet/frost-pool-sauna/",
    "frostSpa", [{ label: "Spa", kind: "swim" }]);
  const html = "<main><div data-campaign-id=\"Öppettider Frost Spa\"><h2>Öppettider</h2><div><table>"
    + "<thead><tr><th><span>11-17 dec</span></th><th></th></tr></thead>"
    + "<tbody><tr><td><span>Alla dagar</span></td><td><span>10:00-19:00</span></td></tr></tbody>"
    + "<tbody><tr><th><span><strong>18 dec-11 apr</strong></span></th><th></th></tr></tbody>"
    + "<tbody><tr><td><span>Alla dagar</span></td><td><span>10:00-22:00*</span></td></tr></tbody>"
    + "</table></div><p>*Kvällstid (kl. 19.00–22.00) är spa-området öppet för vuxna (16+).</p></div></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-11", "2026-12-11T12:00:00Z").sections[0];
  assert.equal(section.hours.length, 2);
  const early = section.hours.find(group => group.validFrom === "2026-12-11");
  const winter = section.hours.find(group => group.validFrom === "2026-12-18");
  assert.equal(winter.validTo, "2027-04-11");
  assert.deepEqual(hoursFor(section, early, "2026-12-11"), [{ start: 600, end: 1140 }]);
  assert.deepEqual(hoursFor(section, winter, "2026-12-20"), [{ start: 600, end: 1320 }]);
  assert.throws(() => parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z"),
    /Unrecognized published spa timetable/u);
});

test("Skrea Camping pool turns the dated 2027 list into per-date exceptions and a seasonal closure", () => {
  const venue = operator("skrea-camping-pool", "Skrea Camping", "https://www.skreacamping.se/Om",
    "datedSkreaPool", [{ label: "Pool", kind: "swim" }], { reservationOnly: undefined });
  const html = "<main><h2>Poolen – öppettider 2027</h2><p>Försäsong – maj och juni</p><p>Kl. 11.00–16.00:</p>"
    + "<p>6–8 maj, 15 maj, 17 maj, 22 maj, 29 maj, 5 juni och 12 juni.</p><p>Kl. 09.00–12.00:</p><p>9 maj och 16 maj.</p>"
    + "<p>Sommar och högsäsong</p><p>Öppettider</p><p>14–23 juni</p><p>11.00–16.00, dagligen</p>"
    + "<p>24 juni–15 augusti</p><p>10.00–19.30, dagligen</p><p>16–22 augusti</p><p>11.00–16.00, dagligen</p>"
    + "<p>Eftersäsong</p><p>28 augusti, 4 september och 11 september</p><p>Kl. 11.00–16.00.</p>"
    + "<p>Poolen är stängd övriga dagar och stänger för säsongen efter den 11 september.</p>"
    + "<p>Öppettiderna kan ändras vid dåligt väder eller särskilda evenemang.</p>"
    + "<h2>Sweet – glass och godis</h2></main>";
  const before = parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  assert.deepEqual(before.closure, { from: "2026-12-10", to: "2027-05-05", text: "Stängt för säsongen", url: "https://www.skreacamping.se/Om" });
  assert.equal(before.exceptions.filter(row=>row.intervals.length).length, 17);
  const [group] = before.hours;
  assert.deepEqual(group.notes, ["Öppettiderna kan ändras vid dåligt väder eller särskilda evenemang."]);
  assert.deepEqual(hoursFor(before, group, "2027-05-06"), [{ start: 660, end: 960 }]);
  assert.deepEqual(hoursFor(before, group, "2027-05-09"), [{ start: 540, end: 720 }]);
  assert.deepEqual(hoursFor(before, group, "2027-07-01"), [{ start: 600, end: 1170 }]);
  assert.deepEqual(hoursFor(before, group, "2027-09-11"), [{ start: 660, end: 960 }]);
  const during = parseRegistered(venue, html, undefined, "2027-07-01", "2027-07-01T12:00:00Z").sections[0];
  assert.equal(during.closure, undefined);
  assert.deepEqual(hoursFor(during, during.hours[0], "2027-05-10"), []);
  assert.deepEqual(hoursFor(during, during.hours[0], "2027-06-13"), []);
  assert.deepEqual(hoursFor(during, during.hours[0], "2027-08-23"), []);
  assert.deepEqual(hoursFor(during, during.hours[0], "2027-09-12"), []);
  assert.equal(hoursFor(during, during.hours[0], "2028-01-01"), null);
  const after = parseRegistered(venue, html, undefined, "2027-09-12", "2027-09-12T12:00:00Z").sections[0];
  assert.deepEqual(after.closure, { from: "2027-09-12", to: "2027-12-31", text: "Stängt för säsongen", url: "https://www.skreacamping.se/Om" });
});

test("Tofta Beach Club remains facts-only without a confirmed season edition", async () => {
  const { readFile } = await import("node:fs/promises");
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "tofta-beach-club");
  assert.equal(venue.format, "factsOnly");
  assert.equal(venue.hoursUrl, undefined);
  const html = "<main><p>Drop-in gäller.</p><p>Poolen öppnar på midsommardagen den 22 juni och håller öppet dagligen 10.00-18.00 varje dag fram till 13 augusti.</p></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  assert.deepEqual(section.hours, []);
  assert.equal(section.closure, undefined);
});

test("spaDayHours reads a daily line, split day ranges and multi-slot days", () => {
  const elisefarm = operator("elisefarm-spa", "Elisefarm Spa", "https://elisefarm.se/dagspa/", "spaDayHours",
    [{ label: "Spa", kind: "swim" }], { spaDayHours: { selector: "main", match: "Våra öppettider",
      week: [{ from: 0, to: 6, pattern: "^Alla dagar\\s+(\\d{1,2}:\\d{2}\\s*[–-]\\s*\\d{1,2}:\\d{2})$" }] } });
  const elisefarmHtml = "<main><div><p>Våra öppettider</p><p>Alla dagar</p><p>Alla dagar 08:30 – 22:00</p></div></main>";
  const elisefarmSection = parseRegistered(elisefarm, elisefarmHtml, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  assert.deepEqual(hoursFor(elisefarmSection, elisefarmSection.hours[0], "2026-12-14"), [{ start: 510, end: 1320 }]);
  assert.deepEqual(hoursFor(elisefarmSection, elisefarmSection.hours[0], "2026-12-20"), [{ start: 510, end: 1320 }]);

  const lognas = operator("lognas-gard-spa", "Lögnäs Gård Spa", "https://www.lognasgard.se/spa/spa-oversikt", "spaDayHours",
    [{ label: "Spa", kind: "swim" }], { spaDayHours: { selector: "main", match: "Öppettider SPA",
      week: [
        { from: 0, to: 1, pattern: "^Måndag–tisdag:\\s*(\\d{1,2}[.:]\\d{2}[–-]\\d{1,2}[.:]\\d{2})" },
        { from: 2, to: 3, pattern: "^Onsdag\\s*[–-]\\s*torsdag:\\s*(\\d{1,2}[.:]\\d{2}[–-]\\d{1,2}[.:]\\d{2})" },
        { from: 4, to: 5, pattern: "^Fredag\\s*-\\s*lördag:\\s*(\\d{1,2}[.:]\\d{2}[–-]\\d{1,2}[.:]\\d{2})" },
        { from: 6, to: 6, pattern: "^Söndag:\\s*(\\d{1,2}[.:]\\d{2}[–-]\\d{1,2}[.:]\\d{2})" },
      ] } });
  const lognasHtml = "<main><h2>Öppettider SPA</h2><p>Måndag–tisdag:</p><p>09.00–18.00</p>"
    + "<p>Onsdag – torsdag: 09.00–22.00</p><p>Fredag - lördag: 09.00–23.00</p><p>Söndag: 09.00–14.30</p></main>";
  const lognasSection = parseRegistered(lognas, lognasHtml, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  assert.deepEqual(hoursFor(lognasSection, lognasSection.hours[0], "2026-12-14"), [{ start: 540, end: 1080 }]);
  assert.deepEqual(hoursFor(lognasSection, lognasSection.hours[0], "2026-12-16"), [{ start: 540, end: 1320 }]);
  assert.deepEqual(hoursFor(lognasSection, lognasSection.hours[0], "2026-12-19"), [{ start: 540, end: 1380 }]);
  assert.deepEqual(hoursFor(lognasSection, lognasSection.hours[0], "2026-12-20"), [{ start: 540, end: 870 }]);

  const slots = (heading) => heading + ":\\s+kl\\.\\s+(\\d{1,2}\\.\\d{2}-\\d{1,2}\\.\\d{2})\\s+kl\\.\\s+(\\d{1,2}\\.\\d{2}-\\d{1,2}\\.\\d{2})\\s+kl\\.\\s+(\\d{1,2}\\.\\d{2}-\\d{1,2}\\.\\d{2})\\s+kl\\.\\s+(\\d{1,2}\\.\\d{2}-\\d{1,2}\\.\\d{2})\\s+kl\\.\\s+(\\d{1,2}\\.\\d{2}-\\d{1,2}\\.\\d{2})";
  const allegria = operator("allegria-spa-retreat", "Allegria Spa & Retreat", "https://hotelfratelli.se/spa/", "spaDayHours",
    [{ label: "Spa", kind: "swim" }], { spaDayHours: { selector: "main", match: "Slottider söndag-torsdag:",
      week: [
        { from: 0, to: 3, pattern: slots("Slottider söndag-torsdag") },
        { from: 4, to: 5, pattern: slots("Slottider fredag-lördag") + "\\s+kl\\.\\s+(\\d{1,2}\\.\\d{2}-\\d{1,2}\\.\\d{2})" },
        { from: 6, to: 6, pattern: slots("Slottider söndag-torsdag") },
      ] } });
  const daySlots = ["kl. 08.30-10.30", "kl. 11.00-13.00", "kl. 13.30-15.30", "kl. 16.00-18.00", "kl. 18.30-20.30"]
    .map(slot => "<p>" + slot + "</p>").join("");
  const allegriaHtml = "<main><h2>Öppettider</h2><p>Slottider söndag-torsdag:</p>" + daySlots
    + "<p>Slottider fredag-lördag:</p>" + daySlots + "<p>kl. 21.00-23.00</p></main>";
  const allegriaSection = parseRegistered(allegria, allegriaHtml, undefined, "2026-12-10", "2026-12-10T12:00:00Z").sections[0];
  const expected = [{ start: 510, end: 630 }, { start: 660, end: 780 }, { start: 810, end: 930 }, { start: 960, end: 1080 }, { start: 1110, end: 1230 }];
  assert.deepEqual(hoursFor(allegriaSection, allegriaSection.hours[0], "2026-12-14"), expected);
  assert.deepEqual(hoursFor(allegriaSection, allegriaSection.hours[0], "2026-12-18"), [...expected, { start: 1260, end: 1380 }]);
  assert.deepEqual(hoursFor(allegriaSection, allegriaSection.hours[0], "2026-12-20"), expected);
});
