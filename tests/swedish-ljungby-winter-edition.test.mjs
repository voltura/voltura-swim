import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { ljungbyWinterEdition } from "../scripts/ljungby-winter-edition.mjs";

const url = "https://www.ljungby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/ljungby-simhall-och-aventyrsbad";
const venue = { id: "ljungby-simhall" };
const day = "2026-12-12";
const time = (start, end) => ({ start, end });
const week = row => [row,row,row,row,row,row,row];
const hours = [
  { label: "Simhall", kind: "swim", week: week([{ ...time(360,480), restricted: true }, time(480,1200)]) },
  { label: "Äventyrsdel", kind: "swim", week: week([time(780,1200)]) },
];
const rows = [
  "22 december: stängt mellan kl. 8.00 och 11.00.", "23 december: öppet kl. 6.00-18.00", "24 december: stängt",
  "25 december stängt", "26 december: öppet kl. 11.00-16.00", "30 december: öppet kl. 6.00-18.00",
  "31 december: stängt", "1 januari: stängt", "5 januari: öppet kl. 8.00-18.00", "6 januari: öppet kl. 11.00-16.00",
  "Torsdagar följande veckor öppnar badet kl.9.30: vecka 2, 10 och 18 2027.",
];
const html = '<link rel="canonical" href="' + url + '"><meta name="rek:moddate" content="2026-12-10T08:56:25.000Z">' +
  '<main><h1>Ljungby simhall och äventyrsbad</h1><div id="svid12_39b9eecc18df28a9e454b54d"><div class="sv-text-portlet-content">' +
  "<h2>Avvikande öppettider/information</h2><p>Följande datum har ändrade öppettider. Du hittar ordinarie öppettider längre ner på sidan.</p>" +
  "<ul>" + rows.map(row => "<li>" + row + "</li>").join("") + "</ul></div></div></main>";

function parse(source = html, today = day, facility = venue, priorNotices) {
  const exceptions = [], notices = [];
  const matched = ljungbyWinterEdition(load(source), facility, { url }, today, hours, exceptions, notices, priorNotices);
  return { matched, exceptions, notices };
}

test("Ljungby handles partial interruptions and never extends a pool or promotes restricted hours", () => {
  const { matched, exceptions, notices } = parse();
  assert.equal(matched, true);
  assert.equal(notices.length, 13);
  const values = (date, label) => exceptions.find(e => e.from === date && e.label === label).intervals;
  assert.deepEqual(values("2026-12-22", "Simhall"), [{ ...time(360,480), restricted: true }, time(660,1200)]);
  assert.deepEqual(values("2026-12-22", "Äventyrsdel"), [time(780,1200)]);
  assert.deepEqual(values("2026-12-23", "Simhall"), [{ ...time(360,480), restricted: true }, time(480,1080)]);
  assert.deepEqual(values("2026-12-23", "Äventyrsdel"), [time(780,1080)]);
  assert.deepEqual(values("2026-12-24", "Simhall"), []);
  assert.deepEqual(values("2026-12-25", "Äventyrsdel"), []);
  assert.deepEqual(values("2027-01-14", "Simhall"), [time(570,1200)]);
  assert.deepEqual(values("2027-05-06", "Äventyrsdel"), [time(780,1200)]);
});
test("Ljungby fails closed on changed scope or incomplete current dates", () => {
  assert.throws(() => parse(html.replace("22 december", "25 december")), /Conflicting/u);
  assert.throws(() => parse(html.replace("<li>22 december", "<li hidden>22 december")), /Incomplete/u);
  assert.throws(() => parse(html.replace("11.00.", "sent.")), /Unrecognized/u);
  assert.throws(() => parse(html.replace("Ljungby simhall och äventyrsbad", "Ljungby gym")), /Missing/u);
  assert.equal(parse(html, "2027-05-07").matched, false);
  assert.equal(parse(html, day, { id: "lidhults-simhall" }).matched, false);
});
test("Ljungby's Wibit activity notices do not change the swimming timetable", () => {
  const activity = '<div class="sv-text-portlet-content"><p>Under december finns hinderbanan (Wibitbanan) i simhallens stora bassäng.</p>' +
    '<p>Banan är öppen följande tider i december:</p><ul>' +
    ["21 december kl. 12.00-16.00", "28 december kl. 11.00-15.00", "30 december kl. 12.00-16.00", "2 december kl. 12.00-16.00",
      "29 december kl. 12.00-16.00", "27 december kl. 12.00-16.00"].map(row => `<li>${row}</li>`).join("") + '</ul></div>';
  const source = html.replace("2026-12-10T08", "2026-12-15T08").replace("</main>", activity + "</main>");
  const latest = parse(source,"2026-12-16");
  const upcoming = result => result.notices.filter(n => n.text.startsWith("Wibit-"));
  assert.deepEqual(upcoming(latest).map(n => n.from), ["2026-12-21", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30"]);
  assert.deepEqual(latest.exceptions, parse(html,"2026-12-16").exceptions);
  assert.deepEqual(upcoming(parse(source.replace("2 december kl.", "22 december kl."),"2026-12-16")), []);
  assert.deepEqual(upcoming(parse(source,"2026-12-31",venue,latest.notices)), []);
  const partial = parse(source.replace("<li>21 december kl. 12.00-16.00</li>", ""), "2026-12-22", venue, latest.notices);
  assert.deepEqual(upcoming(partial), upcoming(latest).filter(notice => notice.from > "2026-12-21"));
  assert.deepEqual(partial.exceptions, parse(html, "2026-12-22").exceptions);
  const updated = parse(source.replace("21 december kl. 12.00-16.00", "21 december kl. 13.00-16.00"),
    "2026-12-16", venue, latest.notices);
  assert.match(upcoming(updated)[0].text, /13[.]00–16[.]00/u);
});
