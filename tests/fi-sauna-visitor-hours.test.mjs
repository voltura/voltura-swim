import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { saunaDocument } from "../scripts/fi-sauna-hours.mjs";
import { saunaVisitorReviews, visitorSaunaHours, finnishSaunaVisitorHours } from "../scripts/fi-sauna-visitor-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";

const checkedAt = "2026-12-30T14:30:00.000Z";
const byId = id => saunaVisitorReviews.find(item => item.id === id);
const bodom = byId("fi-bodom-bar-sauna");
const harkon = byId("fi-harkon-sauna-tohmajarvi");
const rovaniemi = byId("fi-rovaniemi-sauna-world");
const guide = body => "<title>Visitor guide</title><main>" + body + "</main>";
const proof = html => saunaDocument(html).digest;
const source = item => ({ url: item.url, checkedAt });

function profile(url, name, bio) {
  const title = name + " • Instagram photos and videos";
  return '<title>' + title + '</title><link rel="canonical" href="' + url + '">' +
    '<meta property="og:url" content="' + url + '"><meta property="og:type" content="profile">' +
    '<meta property="og:title" content="' + title + '"><meta name="description" content="16K Followers, ' +
    '42 Following, 12 Posts - ' + name + ' on Instagram: &quot;' + bio + '&quot;"><body></body>';
}

// Keep the real operator biography fingerprints. Only the regional guide
// and Rovaniemi articles are shortened for the fixture.
const espoo = profile(bodom.url, "Children Of Bodom (@bodombar)",
  "BODOM BAR & SAUNA Merituulentie 35, 02200 Espoo Mon-Thu 16-24 Fri 14-02 Sat 12-02 Sun (Select Sauna Sundays only) 14-22");
const karelia = profile(harkon.url, "Harkon Sauna - avantosauna (@harkonsauna)",
  "💎 The Secret Place North Karelia 💎 Ihana avantosauna kaukana idässä Avoinna lauantaisin klo 18-21 📍Harkontie 33, Tohmajärvi");
const sessions = guide("Rovaniemi Sauna World. Daily sessions at 12:00, 14:30 and 17:00, each 90 minutes.") +
  '<div id="page"></div>';
const fixtures = [
  [bodom, espoo, guide("Bodom Bar & Sauna. Walk-in public sauna until 23:00, selected Sundays until 20:00.")],
  [harkon, karelia, guide("Harkon public winter sauna. Check the operator profile for times.")],
  [rovaniemi, sessions, guide("Rovaniemi Sauna World noon to 19:00. Winter activities from December through March.")],
];

function fixture(item) {
  const [, primary, extra] = fixtures.find(([record]) => record === item);
  const review = {
    ...item, proof: item === rovaniemi ? proof(primary) : item.proof,
    supplement: { ...item.supplement, proof: proof(extra) },
  };
  const entry = visitorSaunaHours(review);
  const parse = (main = primary, supplement = extra, at = checkedAt) =>
    entry.parse(main, { url: item.url, checkedAt: at }, entry.id, supplement);
  return { entry, parse, primary, extra };
}

test("Bodom sauna hours stop before bar closing, with no assumption about Sundays or holiday hours", () => {
  const { entry, parse } = fixture(bodom);
  const { hours: [sauna, entryTime], exceptions } = parse();
  assert.equal(sauna.facilityOnly, true);
  assert.deepEqual(sauna.week.map(day => day?.map(i => [i.start, i.end]) ?? null),
    [[[960, 1380]], [[960, 1380]], [[960, 1380]], [[960, 1380]], [[840, 1380]], [[720, 1380]], null]);
  assert.deepEqual(entryTime.week, Array(7).fill(null));
  assert.deepEqual(exceptions.find(date => date.from === "2027-01-01").intervals, []);
  for (const date of ["2026-12-31", "2027-01-06"]) {
    assert.equal(exceptions.find(x => x.from === date).unconfirmed, true);
  }
  assert.equal(entry.visitor().sources.hoursExceptions.checkedAt, "2026-12-30T13:25:36.587Z");
  assert.throws(() => parse(espoo.replace("Select Sauna Sundays only", "Every Sunday")));
  assert.throws(() => parse(espoo.replace("14-02", "15-02")));
});

test("Harkon confirms Saturday winter sessions without extending the private rate or last admission", () => {
  const { parse } = fixture(harkon);
  const { hours: [sauna, entry] } = parse(karelia.replace("16K Followers", "812 Followers"));
  assert.deepEqual(sauna.week, [[], [], [], [], [], [{ start: 1080, end: 1260 }], []]);
  assert.equal(sauna.validTo, "2027-02-28");
  assert.ok(sauna.facilityOnly);
  assert.deepEqual(sauna.notes, []);
  assert.deepEqual(entry.week, Array(7).fill(null));
  assert.throws(() => parse(karelia.replace("lauantaisin", "sunnuntaisin")));
  assert.throws(() => parse(karelia.replace("18-21", "18-20")));
  assert.throws(() => parse(karelia.replace("Harkontie 33", "Harkontie 23")));
});

test("only the correct public sauna profile and unchanged tourism guide can confirm a weekly programme", () => {
  for (const item of [harkon, bodom]) {
    const { parse, primary, extra } = fixture(item);
    assert.throws(() => parse(primary.replace(item.url, "https://www.instagram.com/other/")));
    assert.throws(() => parse(primary.replace('content="profile"', 'content="article"')));
    assert.throws(() => parse(primary.replace('name="description"', 'name="other"')));
    assert.throws(() => parse(primary.replace("<body>", '<meta name="description" content="Closed"><body>')));
    assert.throws(() => parse(primary.replace("<body>", "<body>Cancelled")));
    assert.throws(() => parse(primary, extra.replace("<main>", "<main>Private only ")));
    assert.throws(() => parse(primary, ""));
  }
});

test("Rovaniemi uses the three daily 90-minute sessions and requires the separate park season", () => {
  const { parse, extra } = fixture(rovaniemi);
  const { hours: [sauna, entry], hoursSupplement, exceptions } = parse();
  for (const day of sauna.week) assert.deepEqual(day, [
    { start: 720, end: 810 }, { start: 870, end: 960 }, { start: 1020, end: 1110 },
  ]);
  assert.equal(sauna.validTo, "2027-03-31");
  assert.deepEqual(entry.week, Array(7).fill(null));
  assert.equal(hoursSupplement.url, rovaniemi.supplement.url);
  assert.ok(exceptions.some(x => x.from === "2027-01-01" && x.unconfirmed));
  assert.throws(() => parse(sessions.replace("17:00", "16:00")));
  assert.throws(() => parse(sessions, extra.replace("March", "January")));
  assert.throws(() => parse(sessions, ""));
  assert.throws(() => parse(sessions.replace("<main>", '<main><div role="alert">Closed</div>')));
  const notice = '<section class="s-announcement-section"><div role="alert">' +
    'Notification was closed. Undo </div><a href="https://laplandwinterpark.com/special-offers/">' +
    'IN DECEMBER: ADDITIONAL ACTIVITIES SELL OUT FAST! Please book your additional activities in advance to avoid disappointment.' +
    '</a></section>';
  const announced = sessions.replace("</div>", notice + "</div>");
  assert.deepEqual(parse(announced), parse());
  assert.throws(() => parse(announced.replace("IN DECEMBER", "CLOSED")));
  const doubleNotice=notice.replace("special-offers/","experiences/").replace("</section>",
    ' <div role="alert">Notification was closed. Undo </div><a href="https://laplandwinterpark.com/opening-times/">We are open from 11:00 AM to 6:00 PM and Rovaniemi Sauna World 12 AM - 7 PM.</a></section>');
  const current=sessions.replace("</div>",doubleNotice+"</div>");
  assert.deepEqual(parse(current),parse());
  assert.throws(()=>parse(current.replace("12 AM - 7 PM","12 AM - 5 PM")));
  assert.throws(()=>parse(current.replace("opening-times/","other/")));

});

test("registered sauna collectors preserve unrelated venues, newer evidence and changed exceptions", () => {
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  for (const entry of finnishSaunaVisitorHours) {
    const facility = seed.facilities.find(f => f.id === entry.id);
    const section = facility.sections[0];
    assert.equal(finnishPools.find(x => x.id === entry.id), entry);
    assert.ok(entry.matches(facility, section));
    assert.equal(entry.matches(facility, { ...section, address: "Moved" }), false);
    assert.equal(entry.matches({ ...facility, operator: "Other" }, section), false);
    const { parse, primary, extra } = fixture(byId(entry.id));
    const replacement = parse();
    assert.ok(entry.ownsPrevious(section, replacement, checkedAt));
    const edited = structuredClone(section);
    edited.exceptions.push({ from: "2027-01-03", to: "2027-01-03", intervals: [] });
    assert.equal(entry.ownsPrevious(edited, replacement, checkedAt), false);
    assert.equal(entry.ownsPrevious(section, replacement, "2026-01-01T00:00:00Z"), false);
    assert.throws(() => parse(primary, extra, "2027-04-01T00:00:00Z"));
    assert.throws(() => entry.parse(primary, source(entry), "other", extra));
  }
});
