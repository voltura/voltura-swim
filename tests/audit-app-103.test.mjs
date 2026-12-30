import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { load } from "cheerio";
import { translate } from "../src/i18n.ts";

registerHooks({
  resolve(specifier, context, next) {
    return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith(".svg")) return { format: "module", source: "export default " + JSON.stringify(url), shortCircuit: true };
    if (url.endsWith("/src/live-catalogue.ts")) return { format: "module-typescript",
      source: "import.meta.env = {};\n" + readFileSync(new URL(url), "utf8"), shortCircuit: true };
    return next(url, context);
  },
});

const { gallery, facilityThumbnails } = await import("../src/photos.ts");
const { facilityDetail, facilityCard, mapAvailabilitySummary } = await import("../src/views.ts");
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const ctx = { t: (key, values) => translate("en", key, values), locale: "en", online: true,
  now: new Date("2026-12-30T09:00:00Z"), units: "metric" };
const date = "2026-12-30";
const source = { url: "https://pool.example/", checkedAt: ctx.now.toISOString() };
const hours = (start, end, extra = {}) => ({ label: "Lap", kind: "swim", notes: [], source,
  week: Array.from({ length: 7 }, () => [{ start, end }]), ...extra });
function section(fields = {}) {
  return { id: "main", name: "Main", environment: "indoor", sources: { hours: source, facts: source },
    hours: [hours(480, 900)], pools: [{ name: "Lap", kind: "lap", length: 25, temperature: [27, 29] }], amenities: {}, holidays: [],
    exceptions: [], notices: [], booking: [], schedules: [], ...fields };
}
const fixture = (...fields) => ({ id: "pool", name: "Pool", municipality: "Stockholm", operator: "Pool",
  sections: fields.length ? fields.map(section) : [section()] });
const detail = (f, tab = "hours", plan, area, context = ctx) => load(facilityDetail(f, [f], tab, context, area, false, plan));
const search = (f, options = {}, point, now = ctx.now) => findFacilities([f], { ...initialFilters(), ...options }, "name", point, now, true);
const card = result => load(facilityCard(result, ctx, new Map(), new Set(), { index: 0, failedThumbnails: new Map() }));
const plan = { date, minute: 600, duration: 30, length: 25, temperature: 27 };

test("drop-in venues retain a published booking option for day visitors", () => {
  const link = { title: "Day guest booking", url: source.url + "guest" };
  const course = { title: "Lessons", url: source.url + "simskola/" };
  const f = fixture({ booking: [link, course] });
  const page = detail(f);
  assert.equal(page('a[href$="/guest"]').text(), link.title);
  assert.equal(page('a[href$="/simskola/"]').length, 0);
  assert.equal(detail(f, "classes")('.classes-panel a[href$="/simskola/"]').length, 1);
  f.operator = "Medley";
  assert.equal(detail(f)('a[href$="/guest"]').length, 0);
});

test("one visitor page can document several independent facts without losing its labels", () => {
  const entries = ["Pool dimensions", "Children's pool depth", "Pool dimensions"];
  const links = entries.map(title => ({ title, url: source.url + "pools" }));
  const page = detail(fixture({ visit: { links, notes: [] } }));
  const link = page('[data-disclosure="visit"] a[href$="/pools"]');
  assert.equal(link.length, 1);
  assert.match(link.text(), /Pool dimensions.*Children's pool depth/u);
  assert.equal(link.text().match(/Pool dimensions/gu).length, 1);
});

test("visit notes identify the affected area without repeating venue-wide advice", () => {
  const visit = note => ({ notes: [note, "Shared policy"], links: [] });
  const page = detail(fixture({ visit: visit("Book at weekends") },
    { id: "training", name: "Training area", visit: visit("Lessons only") }));
  const notes = page('[data-disclosure="visit"] li').map((_, el) => page(el).text()).get();
  assert.equal(notes.length, 3);
  assert.ok(notes.some(line => /Main.*Book at weekends/u.test(line)));
  assert.ok(notes.some(line => /Training area.*Lessons only/u.test(line)));
  assert.ok(notes.includes("Shared policy"));
});

test("the spa name survives when the spa and the facility share their website", () => {
  const f = fixture({ spaName: "Sportium Wellness", spaSource: source.url, website: source.url });
  const page = detail(f);
  assert.match(page(".detail-links").text(), /Sportium Wellness/u);
  assert.equal(page(".detail-links a").length, 1);
});

test("an address shared with an area without a phone remains a shared address", () => {
  const address = "Street 1";
  const page = detail(fixture({ address, contact: { phone: "08-555 55", source: source.url } },
    { id: "training", name: "Training area", address }));
  const addressBlock = page(".contact-section").filter((_, el) => page(el).text().includes(address));
  assert.equal(addressBlock.length, 1);
  assert.equal(addressBlock.find("h3").length, 0);
  assert.equal(page('a[href^="tel:"]').closest(".contact-section").find("h3").text(), "Main");
});

test("school and private programmes cannot advertise a holiday slot as a public booking", () => {
  for (const nonPublicAccess of ["schoolClubOnly", "privateHire"]) {
    const interval = { start: 600, end: 660, restricted: true, publicBookable: true };
    const f = fixture({ nonPublicAccess, reservationOnly: true,
      exceptions: [{ from: date, to: date, kind: "swim", intervals: [interval] }] });
    const text = detail(f)(".holiday dd").text();
    assert.doesNotMatch(text, /Booking required/u);
    assert.match(text, /Restricted access/u);
  }
});

test("holiday exceptions keep differing conditions even for identical clock times", () => {
  const intervals = ["Family swim", "Lane swimming"].map(note => ({ start: 600, end: 660, note }));
  const page = detail(fixture({ exceptions: [{ from: date, to: date, kind: "swim", intervals }] }));
  assert.match(page(".holiday dd").text(), /Family swim/u);
  assert.match(page(".holiday dd").text(), /Lane swimming/u);
});

test("a shared visit identifies its selected length and minimum temperature even if full", () => {
  for (const minute of [600, 920]) {
    const text = detail(fixture(), "hours", { ...plan, minute })(".planned-summary").text();
    assert.match(text, /Pool length\s*25[ \u00a0]m/u);
    assert.match(text, /Water temperature\s*≥ 27 °C/u);
  }
});

test("a plan in a multi-area venue identifies the matched area by name", () => {
  const f = fixture({ hours: [] }, { id: "training", name: "Training area" });
  const page = detail(f, "hours", plan);
  assert.match(page(".planned-summary").text(), /Training area/u);
});

test("a shared visit retains the card’s verified lane count at the selected swim time", () => {
  const f = fixture({ schedules: [{ ...source, length: 25, title: "Lanes", from: date, to: date,
    windows: [{ date, start: 590, end: 650, publicLanes: 4, activities: [] }] }] });
  const [result] = search(f, { plan });
  assert.match(card(result)(".today-line").text(), /4 public lanes shown/u);
  assert.match(detail(f, "hours", plan)(".planned-summary").text(), /4 public lanes shown/u);
});

test("public hours on a walk-in card cannot be lengthened by a separate reservation-only area", () => {
  const reserved = { start: 850, end: 1020, restricted: true, publicBookable: true };
  const f = fixture({}, { id: "spa", name: "Spa", reservationOnly: true,
    hours: [hours(850, 1020, { week: Array.from({ length: 7 }, () => [reserved]) })] });
  const [result] = search(f);
  assert.equal(result.status.kind, "open");
  assert.match(card(result)(".today-line").text(), /08:00–15:00/u);
  assert.doesNotMatch(card(result)(".today-line").text(), /17:00/u);
  const [booked] = search(f, { booking: "bookingRequired" });
  assert.equal(booked.status.kind, "booking");
  assert.match(card(booked)(".badge").text(), /14:10–17:00/u);
});

test("contradictory admission editions cannot certify check-in before a swim starts", () => {
  const gate = hours(570, 630, { label: "Tickets", kind: "entry", validFrom: date, validTo: date });
  const f = fixture({ hours: [hours(630, 780), gate, { ...gate, entryBeforeSwim: true }] });
  assert.equal(search(f, { plan }).length, 0);
  assert.equal(search(f, { open: true }).length, 0);
  f.sections[0].hours[1].entryBeforeSwim = true;
  assert.equal(search(f, { plan }).length, 1);
});

test("a full closure overrides an annual opening rule in holiday details", () => {
  const f = fixture({ closure: { from: "2026-12-31", to: "2027-01-03", text: "Repairs", url: source.url },
    holidays: ["nyårsdagen", "trettondagen"].map(name => ({ name, kind: "cap", start: 540, end: 720 })) });
  const page = detail(f);
  const row = page(".holiday dt").filter((_, node) => page(node).text().includes("Jan 1, 2027"));
  assert.equal(row.next().text(), "Closed");
  assert.match(page(".holiday").text(), /09:00–12:00/u);
});

test("opening within a time window checks amenities on the actual date after midnight", () => {
  const now = new Date("2026-12-30T22:30:00Z");
  const checked = { ...source, checkedAt: now.toISOString() };
  const f = fixture({ hours: [hours(30, 240, { source: checked })], sources: { hours: checked, facts: checked },
    amenities: { sauna: { available: true } }, notices: [{ from: "2026-12-31", to: "2026-12-31",
      unavailableAmenities: ["sauna"], text: "Sauna repairs", url: source.url }] });
  const filters = { amenities: new Set(["sauna"]), open: 60 };
  assert.equal(search(f, filters, undefined, now).length, 0);
  f.sections[0].notices[0].from = f.sections[0].notices[0].to = date;
  const [result] = search(f, filters, undefined, now);
  assert.equal(result.status.date, "2026-12-31");
  const page = load(facilityCard(result, { ...ctx, now }, new Map(), filters.amenities, { index: 0, failedThumbnails: new Map() }));
  assert.match(page(".card-features").text(), /Sauna/u);
});

test("holiday booking labels agree with the weekly public booking label", () => {
  const interval = { start: 600, end: 660, restricted: true, publicBookable: true };
  const page = detail(fixture({ reservationOnly: true,
    exceptions: [{ from: date, to: date, kind: "swim", intervals: [interval] }] }));
  assert.match(page(".holiday dd").text(), /Booking required/u);
  assert.doesNotMatch(page(".holiday dd").text(), /Restricted access/u);
});

test("a visitor who searches by hotel can identify that hotel on the spa page", () => {
  const f = { ...fixture({ spaSource: source.url }), name: "Vana Spa Vasastan", operator: "Vana Spa by Elite Hotels",
    hotel: "Elite Palace Hotel" };
  assert.equal(search(f, { spa: true, query: "Elite Palace Hotel" }).length, 1);
  assert.match(detail(f)(".detail-identity").text(), /Elite Palace Hotel/u);
  f.hotel = f.name;
  assert.equal(detail(f)(".detail-identity").text().match(/Vana Spa Vasastan/gu).length, 1);
});

test("secondary areas retain their own official website even with shared opening hours", () => {
  const other = { id: "summer", name: "Summer pool", website: source.url + "outdoor", environment: "outdoor" };
  const page = detail(fixture({}, other));
  assert.equal(page('[data-detail-section="summer"] a[href$="/outdoor"]').length, 1);
  assert.equal(page('[data-detail-section="main"] a[href$="/outdoor"]').length, 0);
});

test("an area's published name survives a generic indoor or outdoor heading", () => {
  const f = fixture({}, { id: "summer", name: "Bråhögsbadets friluftsbad", environment: "outdoor" });
  for (const tab of ["hours", "pools"]) {
    const title = detail(f, tab)('[data-detail-section="summer"] .panel-title').text();
    assert.match(title, /Outdoor/u);
    assert.match(title, /Bråhögsbadets/u);
    const swedish = detail(f, tab, undefined, undefined, { ...ctx, locale: "sv" });
    assert.match(swedish('[data-detail-section="summer"] .panel-title').text(), /Bråhögsbadets friluftsbad/u);
  }
});

test("a temporary closure does not erase the reservation link for later visits", () => {
  const f = fixture({ reservationOnly: true, closure: { text: "Repairs", url: source.url, from: date, to: "2027-01-15" },
    booking: [{ title: "Day pass", url: source.url + "booking" }] });
  const page = detail(f);
  assert.equal(page(".detail-action .badge.closed").length, 1);
  assert.equal(page('a[href$="/booking"]').text(), "Day pass");
});

test("accessibility guidance remains discoverable when the same page also publishes prices", () => {
  const admission = { ...source, url: source.url + "access", title: "Admission fees", prices: [], terms: [] };
  const links = ["Accessibility information", "Admission fees"].map(title => ({ title, url: admission.url }));
  const page = detail(fixture({ admission: [admission], visit: { links, notes: [] } }));
  const link = page('[data-disclosure="visit"] a[href$="/access"]');
  assert.equal(link.length, 1);
  assert.match(link.text(), /Accessibility information/u);
  assert.equal(link.text().match(/Admission fees/gu).length, 1);
});

test("holiday swimming times keep the water session separate from an earlier admission cutoff", () => {
  const f = fixture({ hours: [hours(480, 900), hours(480, 840, { kind: "entry", label: "Tickets" })],
    exceptions: [{ from: date, to: date, kind: "entry", cap: 720 }] });
  const row = detail(f)(".holiday dd").text();
  assert.match(row, /08:00–15:00/u);
  assert.match(row, /Entry · 08:00–12:00/u);
});

test("the selected visit date remains visible after a long run of holiday overrides", () => {
  const f = fixture({ exceptions: [{ from: date, to: "2027-01-14", kind: "swim", intervals: [{ start: 540, end: 690 }] }] });
  const current = detail(f, "hours");
  assert.equal(current(".holiday dt").length, 7);
  const selected = detail(f, "hours", { ...plan, date: "2027-01-12" });
  assert.match(selected(".holiday").text(), /Jan 12, 2027/u);
});

test("dated and annual holidays share one chronological disclosure", () => {
  const f = fixture({ holidays: ["nyårsdagen"],
    exceptions: [{ from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: [] }] });
  const page = detail(f);
  assert.equal(page(".holiday summary").length, 1);
  assert.match(page(".holiday").text(), /Dec 31, 2026.*Jan 1, 2027/su);
});

test("the admission week distinguishes unconfirmed days from explicitly closed days", () => {
  const tickets = hours(480, 870, { kind: "entry", label: "Tickets" });
  tickets.week[2] = null;
  tickets.week[3] = [];
  const page = detail(fixture({ hours: [hours(480, 900), tickets] }));
  assert.match(page(".entry .is-today dd").text(), /Hours not verified/u);
  assert.equal(page(".entry dt").length, 7);
  assert.equal(page(".entry .is-today").next().find("dd").text(), "Closed");
});

test("the venue's next booking summary retains all separate future windows shown by the card", () => {
  const windows = [{ start: 600, end: 690 }, { start: 840, end: 930 }].map(slot => ({ ...slot, restricted: true, publicBookable: true }));
  const f = fixture({ reservationOnly: true, hours: [hours(600, 930, { week: [[], [], [], windows, [], [], []] })] });
  const [result] = search(f);
  assert.match(card(result)(".badge").text(), /10:00–11:30, 14:00–15:30/u);
  assert.match(detail(f)(".detail-action .badge").text(), /10:00–11:30, 14:00–15:30/u);
});

test("tomorrow's map opening does not relabel an expired timetable as tomorrow's hours", () => {
  const f = fixture({ hours: [hours(480, 540, { week: [[], [], [{ start: 480, end: 540 }], [{ start: 720, end: 900 }], [], [], []] })] });
  const popup = mapAvailabilitySummary(search(f)[0], f.sections[0], ctx);
  assert.match(popup.label, /tomorrow.*12:00/iu);
  assert.ok(popup.hours.includes(ctx.t("todayHours")), popup.hours);
  assert.match(popup.hours, /08:00-09:00/u);
});

test("a planned map window identifies the matched programme and visit day", () => {
  const f = fixture({ hours: [hours(480, 900, { label: "Morning lanes" })] });
  const [result] = search(f, { plan: { ...plan, date: "2026-12-31" } });
  const popup = mapAvailabilitySummary(result, f.sections[0], ctx);
  assert.match(popup.hours, /Morning lanes/u);
  assert.match(popup.hours, /31/u);
  assert.match(popup.hours, /08:00-15:00/u);
});

test("uncaptioned and repeated gallery captions have distinguishable button names", () => {
  const f = fixture({ photos: ["", "", "Pool hall", "Pool hall", "Entrance"].map((caption, index) =>
    ({ caption, url: source.url + index + ".jpg", source: source.url })) });
  const buttons = detail(f, "photos")("button.photo");
  const names = buttons.map((_, button) => button.attribs["aria-label"]).get();
  assert.equal(names.length, 5);
  assert.equal(new Set(names).size, 5);
  assert.match(names[0], /Pool.*1 \/ 5/u);
  assert.match(names[3], /Pool hall.*4 \/ 5/u);
  assert.equal(names[4], "Entrance");
});

test("combining copies of a licensed gallery image keeps its fallback preview", () => {
  const cover = { caption: "Pool", url: source.url + "pool.jpg", source: source.url, preview: source.url + "small.jpg", cover: true };
  const reviewed = { ...cover, credit: "Photographer", cover: false, preview: undefined, license: { name: "CC BY", url: source.url + "license" } };
  for (const photos of [[cover, reviewed], [reviewed, cover]]) {
    const images = gallery(fixture({ photos }));
    assert.equal(images.length, 1);
    assert.deepEqual(images[0], { ...reviewed, preview: cover.preview });
  }
});

test("thumbnail ownership distinguishes original IDs from transformations on additional image endpoints", () => {
  for (const key of ["ImageId", "bildnummer", "url"]) {
    const image = (id, width) => ({ caption: "Simhall", url: source.url + "image?" + key + "=" + id + "&width=" + width, source: source.url });
    const first = { ...image(1, 960), cover: true }, fallback = { ...image(2, 960), url: source.url + "fallback.jpg" };
    const f = fixture({ photos: [first, fallback] });
    const other = id => ({ ...fixture({ id: "secondary", photos: [{ ...image(id, 320), cover: false }] }), id: "other" });
    assert.equal(facilityThumbnails([f, other(2)]).get("main"), first, key);
    assert.equal(facilityThumbnails([f, other(1)]).get("main"), fallback, key);
  }
});

test("a municipal suffix also works when visitors search by hotel plus municipality", () => {
  const f = { ...fixture({ spaSource: source.url }), name: "Vana Spa Vasastan", operator: "Vana Spa by Elite Hotels",
    hotel: "Elite Palace Hotel" };
  const run = query => search(f, { spa: true, query }).length;
  assert.equal(run("Stockholm kommun"), 1);
  assert.equal(run("Elite Palace Hotel Stockholm"), 1);
  assert.equal(run("Elite Palace Hotel Stockholm kommun"), 1);
  assert.equal(run("Different Hotel Stockholm kommun"), 0);
  assert.equal(run("Elite Palace Hotel Uppsala kommun"), 0);
  assert.equal(run("Elite Palace kommun"), 0);
});


test("same-day booking slots are read only once in the map popup", () => {
  const slot = { start: 720, end: 780, restricted: true, publicBookable: true };
  const f = fixture({ reservationOnly: true, hours: [hours(720, 780, { weeklyBookingSlots: true,
    week: Array.from({ length: 7 }, () => [slot]) })] });
  const popup = mapAvailabilitySummary(search(f)[0], f.sections[0], ctx);
  assert.match(popup.label, /12:00–13:00/u);
  assert.equal((popup.label + " " + popup.hours).match(/12:00/gu).length, 1);
});


const tomorrow = "2026-12-31";
const timetable = (length = 25) => ({ ...source, title: length + " m pool", url: source.url + length + ".pdf", length, from: date, to: tomorrow,
  windows: [{ date, start: 540, end: 720, publicLanes: 1, activities: [] },
    { date: tomorrow, start: 600, end: 780, publicLanes: 5, activities: [] }] });

test("opening a shared swim plan selects the visit date in its published lane document", () => {
  const f = fixture({ schedules: [timetable()] });
  const dates = detail(f, "hours", { ...plan, date: tomorrow });
  assert.equal(dates("[data-schedule]").val(), tomorrow);
  assert.match(dates(".lane-grid").text(), /10:00–13:00/u);
  assert.doesNotMatch(dates(".lane-grid").text(), /09:00/u);
  assert.equal(detail(f)("[data-schedule]").val(), date);
});

test("automatically generated PDF titles use the same length units as the swimming pool", () => {
  const f = fixture({ schedules: [timetable()] });
  const page = detail(f, "hours", undefined, undefined, { ...ctx, units: "imperial" });
  assert.match(page(".schedule-source a").text(), /82 ft pool schedule/u);
  assert.match(detail(f)(".schedule-source a").text(), /25 m pool schedule/u);
});

test("independent lane documents have distinguishable date controls and disclosures", () => {
  const page = detail(fixture({ schedules: [timetable(), timetable(50)] }));
  for (const selector of [".schedule summary", ".schedule select"]) {
    const labels = page(selector).map((_, el) => page(el).attr("aria-label") ?? page(el).text()).get();
    assert.equal(new Set(labels).size, 2);
    assert.match(labels[0], /25 m pool/u);
    assert.match(labels[1], /50 m pool/u);
  }
});

test("a future shared visit uses the selected week's swim and admission editions", () => {
  const day = "2027-01-06";
  const editions = (kind, label) => [hours(480, 540, { kind, label, validFrom: date, validTo: "2027-01-03" }),
    hours(600, 720, { kind, label, validFrom: "2027-01-04", validTo: "2027-01-10" })];
  const f = fixture({ hours: [...editions("swim", "Lap"), ...editions("entry", "Tickets"), ...editions("gym", "Gym")] });
  const selected = { ...plan, date: day };
  for (const tab of ["hours", "pools"]) {
    const page = detail(f, tab, selected);
    const weekly = page(".hours-group");
    assert.equal(weekly.length, tab === "hours" ? 2 : 1);
    assert.match(weekly.text(), /10:00–12:00/u);
    assert.doesNotMatch(weekly.text(), /08:00–09:00/u);
    assert.match(weekly.find("dt").text(), /Jan 6/u);
    assert.equal(weekly.find(".is-today").length, 0);
    assert.match(detail(f, tab)(".hours-group .is-today").text(), /08:00–09:00/u);
  }
});

test("the selected week's closure takes precedence in the shared timetable", () => {
  const f = fixture({ closure: { url: source.url, text: "Repairs", from: "2027-01-04", to: "2027-01-10" } });
  const page = detail(f, "hours", { ...plan, date: "2027-01-06" });
  assert.match(page(".week-closed").text(), /Jan 4.*Jan 10/u);
  assert.equal(page(".hours-group .interval").length, 0);
  assert.equal(detail(f)(".week-closed").length, 0);
});

test("the wellness page stays reachable from a direct link to a different area", () => {
  const url = "https://kai.kk.dk/vand/kai-wellness";
  const f = fixture({}, { id: "wellness", name: "KAI Wellness", website: url, spaSource: url, spaName: "KAI Wellness" });
  const page = detail(f, "hours", undefined, "main");
  assert.equal(page('[data-detail-section="wellness"] a[href="' + url + '"]').length, 1);
  assert.equal(detail(f)('.detail-links a[href="' + url + '"]').length, 1);
  assert.equal(detail(f)('[data-detail-section="wellness"] a[href="' + url + '"]').length, 0);
});

test("opening within a time window includes a confirmed lane reopening after the venue opens", () => {
  const closure = { date, start: 540, end: 645, publicLanes: 0, activities: [] };
  const f = fixture({ schedules: [{ ...timetable(), windows: [closure] }] });
  assert.equal(search(f, { length: 25, open: true }).length, 0);
  const [result] = search(f, { length: 25, open: 60 });
  assert.ok(result);
  assert.equal(result.status.kind, "opens");
  assert.equal(result.status.start, 645);
  assert.equal(result.sectionStatuses.get("main").start, 645);
  f.sections[0].hours = [hours(630, 900)];
  assert.equal(search(f, { length: 25, open: 60 })[0].status.start, 645);
  closure.end = 661;
  assert.equal(search(f, { length: 25, open: 60 }).length, 0);
  assert.equal(search(f, { length: 25, open: 90 })[0].status.start, 661);
  f.sections[0].hours.push(hours(480, 660, { kind: "entry", label: "Tickets" }));
  assert.equal(search(f, { length: 25, open: 90 }).length, 0);
});

test("a multi-area card uses the earliest eligible pool after a lane closure", () => {
  const closure = { date, start: 540, end: 645, publicLanes: 0, activities: [] };
  const f = fixture({ schedules: [{ ...timetable(), windows: [closure] }] },
    { id: "other", name: "Other", hours: [hours(655, 720)] });
  const [result] = search(f, { length: 25, open: 60 });
  assert.equal(result.status.start, 645);
  assert.equal(result.sections.length, 2);
  closure.end = 660;
  assert.equal(search(f, { length: 25, open: 60 })[0].status.start, 655);
});


const { languages } = await import("../src/i18n.ts");
const { isCatalogue } = await import("../src/catalogue-schema.mjs");
const registry = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const registered = id => registry.find(venue => venue.id === id);
const poolPage = (id, pools = registered(id).pools, context = ctx) =>
  detail(fixture({ id, pools }), "pools", undefined, undefined, context);

test("pool dimensions stay with their own named basin and preserve ranges, precision and zero", () => {
  const page = poolPage("alnobadet");
  const rows = page(".pool-list > li");
  assert.match(rows.eq(0).text(), /Width 12\.5 m/u);
  assert.match(rows.eq(0).text(), /Depth 0\.9–1\.8 m/u);
  assert.doesNotMatch(rows.eq(1).text(), /Width/u);
  assert.match(rows.eq(1).text(), /Depth 0\.2–0\.4 m/u);
  const small = poolPage("furuboda-simhall")(".pool-list > li").eq(1).text();
  assert.match(small, /4 m × 8 m/u);
  assert.doesNotMatch(small, /Width/u);
  assert.match(poolPage("larslunda-simhall")(".pool-list > li").eq(1).text(), /Depth 0–1\.6 m/u);
  assert.match(poolPage("duveholmshallens-simhall")(".pool-list").text(), /Depth 0\.28 m/u);
  const feet = poolPage("duveholmshallens-simhall", undefined, { ...ctx, units: "imperial" });
  assert.match(feet(".pool-list").text(), /Depth 0\.92 ft/u);
  for (const locale of Object.keys(languages)) {
    const local = { ...ctx, locale, t: (key, values) => translate(locale, key, values) };
    const pool = poolPage("alnobadet", undefined, local)(".pool-list").text();
    for (const key of ["poolWidth", "poolDepth"]) {
      assert.ok(pool.includes(local.t(key)), locale);
      if (locale !== "en") assert.notEqual(local.t(key), ctx.t(key), locale);
    }
  }
});

test("Björndammen retains the main basin maximum separately from its adjacent child area", () => {
  const id = "bjorndammens-simhall";
  const { pools, visit } = registered(id);
  assert.equal(pools[0].depth, undefined);
  assert.equal(pools[0].depthMaximum, 1.4);
  assert.ok(visit.notes.some(note => note.includes("0,7 meter")));
  for (const entry of [pools, [{ name: "Simbassäng", length: 16.67, width: 7, depth: [0.7, 1.4] }]]) {
    const text = poolPage(id, entry)(".pool-list").text();
    assert.match(text, /Depth ≤ 1\.4 m/u);
    assert.doesNotMatch(text, /0\.7/u);
  }
  assert.match(poolPage("other", [{ name: "Simbassäng", depth: [0.7, 1.4] }])(".pool-list").text(), /Depth 0\.7–1\.4 m/u);
});

test("Fagerstahallen and Rätansbadet preserve the operators' approximate depths in existing and new catalogues", () => {
  for (const [id, value] of [["fagerstahallen", 0.8], ["ratansbadet", 0.9]]) {
    const pool = registered(id).pools[1];
    assert.equal(pool.depthApproximate, value);
    assert.equal(pool.depth, undefined);
    const legacy = { name: pool.name, length: pool.length, depth: [value, value] };
    for (const entry of [pool, legacy]) assert.ok(poolPage(id, [entry])(".pool-list").text().includes("Depth ≈ " + value + " m"));
  }
});

test("the public catalogue accepts reviewed basin dimensions and rejects ambiguous measurement formats", () => {
  const data = JSON.parse(readFileSync(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
  data.facilities = data.facilities.slice(0, 1);
  const section = data.facilities[0].sections[0];
  const valid = pool => {
    section.pools = [pool];
    return isCatalogue(data);
  };
  for (const row of registry) for (const pool of row.pools ?? []) {
    if (pool.width || pool.depth || pool.depthMaximum || pool.depthApproximate) assert.equal(valid(pool), true, row.id);
  }
  for (const dimensions of [{ width: "9" }, { width: 0 }, { width: Infinity }, { depth: 1.2 }, { depth: [0.5] },
    { depth: [-1, 0.7] }, { depth: [0, 0] }, { depth: [2, 1] }, { depth: [0.5, 1, 2] }, { depth: [0, "0.5"] },
    { depthMaximum: -1 }, { depthApproximate: false }, { depth: [1, 1], depthMaximum: 2 },
    { depthMaximum: 1.4, depthApproximate: 1 }, { depth: [0, 1], depthApproximate: 1 }]) {
    assert.equal(valid({ name: "Pool", ...dimensions }), false, JSON.stringify(dimensions));
  }
});

test("the Classes tab links each active course to its provider, even without a daily timetable", () => {
  const birth = { url: "https://pool.example/baby-course", checkedAt: source.checkedAt };
  const course = { url: "https://pool.example/video", checkedAt: source.checkedAt };
  const main = { available: true, source: course, validTo: date, guidance: "Follow the exercises on screen at your own pace." };
  const f = fixture({ amenities: { classes: main, babysim: { available: true, source: birth } } });
  const page = detail(f, "classes");
  assert.equal(page('.classes-panel a[href$="/video"]').length, 1);
  assert.match(page(".classes-panel").text(), /Follow the exercises on screen/u);
  assert.equal(page('.classes-panel a[href$="/baby-course"]').length, 1);
  assert.equal(page(".class-sessions").length, 0);
  const later = detail(f, "classes", { date: "2026-12-31", minute: 540 });
  assert.equal(later('.classes-panel a[href$="/video"]').length, 0);
  assert.doesNotMatch(later(".classes-panel").text(), /Follow the exercises/u);
  assert.equal(later('.classes-panel a[href$="/baby-course"]').length, 1);
});

test("shared provider links stay unique and suspended courses do not display instructions", () => {
  const url = "https://pool.example/simskola/";
  const group = { available: true, source: { ...source, url }, guidance: "Self-led class" };
  const f = fixture({ amenities: { classes: group, babysim: group }, booking: [{ title: "Lessons", url }] });
  const page = detail(f, "classes");
  assert.equal(page('.classes-panel a[href$="/simskola/"]').length, 1);
  assert.match(page(".classes-panel").text(), /Self-led class/u);
  f.sections[0].notices = [{ from: date, ongoing: true, url, text: "Closed", unavailableAmenities: ["classes"] }];
  assert.doesNotMatch(detail(f, "classes")(".classes-panel").text(), /Self-led class/u);
});

test("bookable amenities and explicit age restrictions carry sourced visitor guidance in their area", () => {
  const advice = "Reserve the sauna <before> swimming";
  const sauna = { available: true, source, guidance: advice };
  const adult = { available: false, source, guidance: "Spa visitors must be 18 or older." };
  const f = fixture({ amenities: { sauna, babysim: adult, classes: { ...sauna, guidance: "Video lesson" } },
    visit: { notes: [advice], links: [] } }, { id: "lake", name: "Lake", amenities: { sauna } });
  const page = detail(f);
  const notes = page('[data-disclosure="visit"] li').map((_, el) => page(el).text()).get();
  assert.equal(notes.length, 2);
  assert.ok(notes.includes(advice));
  assert.ok(notes.some(line => /Main.*Spa visitors must be 18/u.test(line)));
  assert.equal(page('[data-disclosure="visit"] before').length, 0);
  assert.doesNotMatch(page('[data-disclosure="visit"]').text(), /Video lesson/u);
  assert.match(detail(f, "classes")(".classes-panel").text(), /Video lesson/u);
});

test("amenity advice follows the planned visit, source, expiry and temporary outage", () => {
  const base = { available: true, source, guidance: "Lift on request", validTo: date };
  const f = fixture({ amenities: { accessible: base } });
  const notes = visit => detail(f, "hours", visit)('[data-disclosure="visit"]').text();
  assert.match(notes(plan), /Lift on request/u);
  assert.doesNotMatch(notes({ ...plan, date: "2026-12-31" }), /Lift on request/u);
  f.sections[0].notices = [{ from: date, ongoing: true, url: source.url, text: "Closed", unavailableAmenities: ["accessible"] }];
  assert.doesNotMatch(notes(plan), /Lift on request/u);
  f.sections[0].notices = [];
  for (const change of [{ source: undefined }, { source: { ...source, checkedAt: "" } }, { available: null },
    { guidance: undefined, note: "Lift on request" }]) {
    f.sections[0].amenities.accessible = { ...base, ...change };
    assert.doesNotMatch(notes(plan), /Lift on request/u);
  }
});
