import test from "node:test";
import assert from "node:assert/strict";
import { almungeEventIndex, almungeEvent, collectAlmungeEvents } from "../scripts/almunge-naturist-events.mjs";

const domain = "https://www.naturism.se";
const path = "/event/almunge-simhall/";
const date = "2027-04-11", today = "2026-12-12", stamp = "2026-12-12T15:05:03Z";
const series = domain + "/serie/almunge-simhall/", url = domain + path + date + "/";
const page = (u, body) => '<link rel="canonical" href="' + u + '">' + body;
const index = page(series, '<h2 class="textheading2">Almunge Simhall</h2><article><a class="tribe-events-pro-summary__event-title-link" href="' + url +
  '">Almunge Simhall</a><time class="tribe-events-pro-summary__event-datetime" datetime="' + date + '">11:00 - 13:00</time></article>');
const schema = { "@type": "Event", url, name: "Almunge Simhall",
  eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  startDate: date + "T11:00:00+02:00", endDate: date + "T13:00:00+02:00", organizer: { name: "NF Nakenkultur" },
  location: { name: "Almunge Simhall", address: { streetAddress: "Almungeberg 10", addressLocality: "Almunge", postalCode: "741 97" } },
};
const event = (overrides = {}, desc = "") => page(url, '<h1 class="tribe-events-single-event-title">Almunge Simhall</h1>' +
  '<script type="application/ld+json">' + JSON.stringify({ ...schema, ...overrides }) + "</script>" +
  '<div class="tribe-events-single-event-description">' +
  (desc || "<p>Men i bassängen badar vi gemensamt och klädfritt.</p><p>Alla är välkomna att bada med oss, inget medlemskap krävs. Pris 100 kr per person Barn och ungdom 0-20 ingen avgift.</p><p>Man behöver inte anmäla sig, men kom i tid.</p>") + "</div>");
const info = { id: "almunge-simhall", website: "https://www.uppsala.se/example/", reservationOnly: true, hours: [], notices: [],
  sources: { hours: { url: "https://www.uppsala.se/example/", checkedAt: "" } }, booking: ["retained private hire"],
};
const trySource = async (_, fn) => { try { return await fn(); } catch { return undefined; } };

test("Almunge event needs exact series, real facility identity, Stockholm wall clock and public entry terms", () => {
  const [row] = almungeEventIndex(index, today);
  assert.throws(() => almungeEventIndex(index.replace(url, "https://other.invalid/bad"), today), /Ambiguous/);
  assert.throws(() => almungeEventIndex(index + index, today), /Unrecognized/);
  assert.deepEqual(almungeEventIndex(index, "2027-04-12"), []);
  const valid = almungeEvent(event(), row, stamp);
  assert.deepEqual(valid.hours.week[6], [{ start: 660, end: 780 }]);
  assert(valid.hours.week.slice(0, 6).every(x => x === null));
  assert.equal(valid.hours.facilityOnly, true);
  assert.equal(valid.hours.validFrom, date);
  assert.equal(valid.hours.validTo, date);
  assert.equal(valid.hours.source.url, url);
  assert.match(valid.notice.text, /100 kr.*0–20 år/u);
  assert.throws(() => almungeEvent(event({ startDate: date + "T11:00:00+01:00" }), row, stamp), /public clothes-free/);
  assert.throws(() => almungeEvent(event({ organizer: { name: "Unrelated" } }), row, stamp), /venue identity/);
  assert.throws(() => almungeEvent(event({}, "<p>Medlemskap krävs.</p>"), row, stamp), /public clothes-free/);
  assert.equal(almungeEvent(event({ eventStatus: "https://schema.org/EventCancelled" }), row, stamp), null);
});

test("Almunge keeps private hire, last verified public dates, and original timestamps on an outage", async () => {
  const read = async u => u === series ? index : event();
  const a = await collectAlmungeEvents(info, undefined, today, stamp, read, trySource);
  assert.deepEqual(a, await collectAlmungeEvents(info, a, today, stamp, read, trySource));
  assert.equal(a.reservationOnly, undefined);
  assert.deepEqual(a.booking, info.booking);
  assert.deepEqual(a, await collectAlmungeEvents(info, a, today, "2026-12-12T15:35:03Z",
    async () => { throw new Error("offline"); }, trySource));
  const canceled = await collectAlmungeEvents(info, a, today, stamp, async u => u === series ? index :
    event({ eventStatus: "https://schema.org/EventCancelled" }), trySource);
  assert.equal(canceled.reservationOnly, true);
  assert.deepEqual(canceled.hours, []);
  assert.deepEqual(canceled.notices, []);
  const expired = await collectAlmungeEvents(a, a, "2027-04-12", stamp,
    async () => { throw new Error("offline"); }, trySource);
  assert.equal(expired.reservationOnly, true);
  assert.deepEqual(expired.hours, []);
  assert.deepEqual(expired.notices, []);
});
