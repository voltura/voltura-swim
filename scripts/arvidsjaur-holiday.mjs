import { normal } from "./stockholm.mjs";
import { addDays } from "../src/availability.ts";
import { addOverride, clockRanges, dateOf, makeGroup } from "./swedish-timetable.mjs";

export function arvidsjaurHoliday($, venue, source, today, holiday, prior, hours) {
  const pattern = /^Öppettiderna för perioden från (\d{2})\.(\d{2})\.(20\d{2}) till (\d{2})\.(\d{2})\.(20\d{2}) sammanfattas på en samlat sida: .+ Nedanstående öppettider gäller inte under denna period\.$/u;
  const banners = $("main p").toArray().flatMap(node => {
    const match = normal($(node).text()).match(pattern);
    return match ? [{ match, node }] : [];
  });
  if (!banners.length) {
    const changedNotice = $("main p a[href]").toArray().some(link => {
      const href = new URL($(link).attr("href"), source.url).href;
      return href === venue.hoursCalendarUrl && /(?:ordinarie|nedanstående).{0,40}tider.{0,30}(?:gäller inte|ersätts)/iu.test(normal($(link).closest("p").text()));
    });
    if (changedNotice) throw new Error("Unrecognized Arvidsjaur holiday notice");
    return { hours };
  }
  if (banners.length !== 1) throw new Error("Ambiguous Arvidsjaur holiday notice");
  const { match: [, d1, m1, y1, d2, m2, y2], node } = banners[0];
  const from = y1 + "-" + m1 + "-" + d1, to = y2 + "-" + m2 + "-" + d2;
  const date = value => Number.isFinite(Date.parse(value)) && addDays(value, 0) === value;
  if (!date(from) || !date(to) || from > to || addDays(from, 45) < to) {
    throw new Error("Invalid Arvidsjaur holiday notice dates");
  }
  if (today > to) return { hours };
  const notices = [{ from, to, url: venue.hoursCalendarUrl, text: "Ordinarie öppettider ersätts av simhallens julschema." }];
  const holidaySource = { url: venue.hoursCalendarUrl, checkedAt: source.checkedAt };
  const href = $(node).find("a[href]").toArray().map(a => new URL($(a).attr("href"), source.url).href);
  const closed = { hours, notices, exceptions: [{ from, to, kind: "swim", unconfirmed: true }] };
  function unavailable() {
    // No new proof for a previously collected edition. Let the importer retain its exact stamps.
    if (prior?.sources.hours.url === venue.hoursCalendarUrl && prior.notices.some(n => n.url === venue.hoursCalendarUrl && n.from === from && n.to === to)) {
      throw new Error("Could not reverify Arvidsjaur holiday hours");
    }
    return closed;
  }
  if (!href.includes(venue.hoursCalendarUrl) || !holiday || holiday("link[rel=canonical]").attr("href") !== venue.hoursCalendarUrl) return unavailable();
  try {
    const tables = holiday("main table > caption > h2").filter((_, h) =>
      normal(holiday(h).text()) === "Sparbanken Nord Simhall").closest("table");
    if (tables.length !== 1) return unavailable();
    const columns = tables.find("thead > tr").children("th,td").toArray().map(cell => normal(holiday(cell).text()));
    if (columns.join("|") !== "Datum|Tider för fribad|Tider avsatt för Vattenträning i multibassäng och motionssim i simbassäng") return unavailable();
    const days = new Map(), expected = [];
    for (let day = from; day <= to; day = addDays(day, 1)) expected.push(day);
    for (const row of tables.find("tbody > tr")) {
      const cells = holiday(row).children("th,td").toArray().map(cell => normal(holiday(cell).text()));
      if (cells.length !== 3 || !/^\d{1,2} (?:december|januari)$/u.test(cells[0])) return unavailable();
      const day = dateOf(cells[0], today, Number(cells[0].endsWith("januari") ? y2 : y1));
      if (!day || !date(day) || days.has(day)) return unavailable();
      const publicSwim = clockRanges(cells[1]), lap = cells[2] ? clockRanges(cells[2]) : [];
      if (publicSwim === null || lap === null || publicSwim.length > 1 || lap.length > 1 ||
        (!publicSwim.length && (cells[1] !== "Stängt" || lap.length)) ||
        (lap.length && lap[0].end > publicSwim[0].start)) return unavailable();
      days.set(day, { publicSwim, lap });
    }
    if (!expected.every(day => days.has(day))) return unavailable();
    const open = { ...makeGroup({ label: "Fribad", kind: "swim" }, Array.from({ length: 7 }, () => []), holidaySource),
      facilityOnly: true, validFrom: from, validTo: to };
    const exceptions = [];
    for (const day of expected) {
      const { publicSwim, lap } = days.get(day);
      for (const group of hours) addOverride(exceptions, group, day, group.label === "Motionssim" ? lap : []);
      addOverride(exceptions, open, day, publicSwim);
    }
    return { hours: [...hours, open], exceptions, notices, hoursSource: holidaySource };
  } catch {
    return unavailable();
  }
}

