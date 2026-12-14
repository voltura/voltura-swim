import assert from "node:assert/strict";
import test from "node:test";
import { collectHagastrandBookings, hagastrandCalendarUrl, parseHagastrandWeek } from "../scripts/swedish-hagastrand-bookings.mjs";
import { addDays, availability, publicHoursFor } from "../src/availability.ts";

const site = "https://www.hagastrand.se/spa/dagspa";
const calendar = "https://spa.hagastrand.se/courses/category/";
const dates = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const stamp = "2026-12-13T16:30:00Z";
const first = "2026-12-07";
const second = "2026-12-14";
const note = "courses-calendar__calendar__row__cell__course__note";
const headline = '<h1>Dagspa i Stockholm vid Brunnsviken</h1><p>Dagspat är öppet för alla, utan hotellbokning.</p><a href="' + calendar + '">Boka</a>';
const page = (monday, { enabled = true, corrupt = false, foreign = false } = {}) => {
  const headers = dates.map((day, i) => {
    const date = addDays(monday, i);
    return '<th><span class="font-headline">' + day + '</span><span class="courses-calendar__calendar__row__date">' +
      date.slice(8) + "." + date.slice(5, 7) + ".</span></th>";
  }).join("");
  const table = [10, 13, 16, 19].map(start => '<tr>' + dates.map((_, i) => {
    const date = addDays(monday, i), id = (i + 1) * 100 + start;
    const classes = !enabled || start === 16 && i === 2 ? "is-in-past" : "";
    const prefix = foreign && i === 1 && start === 19 ? "https://wrong.example" : "";
    const timeWitness = corrupt && i === 1 && start === 13 ? "14" : String(start);
    return '<td class="courses-calendar__calendar__row__cell"><a class="' + classes + '" href="' +
      prefix + '/courses/template/' + (i >= 4 ? "645" : "644") + '/?date=' + date + "T" + timeWitness +
      ':00:00.000Z&amp;persons=1&amp;end=2027-01-31&amp;class=' + id + '"><div class="courses-calendar__calendar__row__cell__course"><div>' +
      start + ":00 - " + (start + 3) + ':00</div><div class="' + note + '">Entry 3h DG</div></div></a></td>';
  }).join("") + "</tr>").join("");
  return { articles: '<table class="courses-calendar__calendar"><thead><tr data-date="' + monday + '"><th colspan="7">Month</th>' +
    '</tr><tr data-date="' + monday + '">' + headers + '</tr></thead><tbody>' + table + '</tbody></table>' };
};
const fresh = () => ({ id:"hagastrand-spa", address:"Frösundaviks allé 15", website:site, reservationOnly:true, booking:[{ url:calendar }],
  sources:{ hours:{ url:site, checkedAt:stamp } }, hours:[], exceptions:[], holidays:[] });
const trySource = async (_, fetch) => { try { return await fetch(); } catch { return undefined; } };

test("Hagastrand separates the four local day-spa slots, and excludes sold out offers", () => {
  const rows = parseHagastrandWeek(page(second), second);
  assert.deepEqual(rows.get("2026-12-14").map(row => [row.start,row.end]), [[600,780],[780,960],[960,1140],[1140,1320]]);
  assert.deepEqual(rows.get("2026-12-16").map(row => row.start), [600,780,1140]);
  assert.equal(parseHagastrandWeek(page(second, { enabled:false }), second).get("2026-12-14").length, 0);
  assert.throws(() => parseHagastrandWeek(page(second, { corrupt:true }), second), /date, clock/u);
  assert.throws(() => parseHagastrandWeek(page(second, { foreign:true }), second), /product/u);
  assert.throws(() => parseHagastrandWeek(page(first), second), /Wrong Hagastrand week/u);
  assert(hagastrandCalendarUrl("2027-01-04").includes("date%5Bmonth%5D=0"));
});

test("Hagastrand publishes booking-only dates, retains original evidence if unavailable, and withdraws sold-out dates", async () => {
  const s = fresh(), calls = [];
  const official = async (url, format) => {
    calls.push(url);
    if (url === site) return headline;
    assert.equal(format, "json");
    if (url === hagastrandCalendarUrl(first)) return page(first);
    assert.equal(url, hagastrandCalendarUrl(second));
    return page(second);
  };
  await collectHagastrandBookings(s, undefined, official, trySource, stamp);
  assert.equal(calls.length, 3);
  assert.equal(s.hours.length, 8);
  assert(s.hours.every(x => x.bookingSlots && x.facilityOnly && x.validFrom === x.validTo));
  assert.deepEqual(s.hours[0].week[6].map(x => x.start), [1140]);
  assert.equal(availability({ sections:[s] }, new Date(stamp), true).kind, "booking");
  assert(publicHoursFor(s, s.hours[0], "2026-12-13").every(slot => slot.restricted));
  const retained = fresh();
  await collectHagastrandBookings(retained, s, async () => { throw Error("offline"); }, trySource, "2026-12-14T08:00:00Z");
  assert(!retained.hours.some(g => g.validTo === "2026-12-13"));
  assert.equal(retained.sources.hours.checkedAt, stamp);
  const updated = fresh();
  await collectHagastrandBookings(updated, s, async url => url === site ? headline :
    page(url === hagastrandCalendarUrl(first) ? first : second, { enabled:false }), trySource, stamp);
  assert.deepEqual(updated.hours, []);
  const independent = fresh();
  independent.hours = [{ label:"Hotel hours", source:{ url:site } }];
  await collectHagastrandBookings(independent, s, official, trySource, stamp);
  assert.equal(independent.hours[0].label, "Hotel hours");
});
