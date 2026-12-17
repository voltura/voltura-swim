import { addDays, fresh, hoursFor, hoursInPeriod, noticeApplies, sameHoursProgramme, time, visitDisruption } from "../src/availability.ts";
import { escape as e, href } from "../src/html.ts";
import { translate } from "../src/i18n.ts";
import { markets } from "../src/markets.ts";
import { swimmingLength } from "../src/model.ts";
import { poolLabel } from "../src/pool-labels.ts";

const list = entries => `<ul>${entries.map(entry => `<li>${entry}</li>`).join("")}</ul>`;
const distinct = values => [...new Set(values.filter(Boolean))];
const dayFormat = locale => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
const header = (tag, text) => `<${tag}>${e(text)}</${tag}>`;
const sourceLink = (url, label) => href(url) === "#" ? "" : `<a href="${href(url)}">${e(label)}</a>`;

export function localBuildDate(now, market) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: markets[market].zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function staticVisitorFacts(section, { locale, market, now, heading = "h2" }) {
  const format = new Intl.NumberFormat(locale);
  const t = (message, values) => translate(locale, message, values);
  const pools = distinct((section.pools ?? []).map(pool => {
    const length = swimmingLength(pool);
    const lanes = Number.isInteger(pool.lanes) && pool.lanes > 0 ? t("lanes", { count: pool.lanes }) : "";
    const size = Number.isFinite(length) && length > 0 ? `${format.format(length)} m` : "";
    if (!pool.name || (!size && !lanes && pool.name === section.name)) return "";
    const name = poolLabel(pool.name, locale, markets[market].language) || pool.name;
    const count = Number.isInteger(pool.quantity) && pool.quantity > 1 ? `${format.format(pool.quantity)} × ` : "";
    return [count + name, size, lanes, pool.restricted && t("limited")].filter(Boolean).map(e).join(" · ");
  }));
  const admission = distinct((section.admission ?? []).map(source => {
    const link = sourceLink(source.url, source.title);
    if (!link) return "";
    const age = +now - Date.parse(source.checkedAt);
    // Keep the app's one-day price freshness limit at publication; date-stamp
    // displayed prices because static Pages HTML outlives the live feed.
    if (!(age >= 0 && age <= 86_400_000)) return link;
    const currency = markets[market].currency;
    const explicitCurrency = price => currency === "EUR" ? price : price.replace(/(\d)\s*kr(?=$|[\s.;,)–—])/giu, `$1 ${currency}`);
    const rows = distinct([...source.prices.map(explicitCurrency), ...source.terms]).slice(0, 5);
    if (!rows.length) return link;
    const date = dayFormat(locale).format(new Date(source.checkedAt));
    return `${link} <small>${e(t("asOf", { date }))}</small>${source.scope ? `<p>${e(source.scope)}</p>` : ""}${list(rows.map(e))}`;
  }));
  const booking = section.reservationOnly
    ? distinct((section.booking ?? []).map(({ url, title }) => sourceLink(url, title))).slice(0, 3) : [];
  return [
    pools.length ? header(heading, t("pools")) + list(pools) : "",
    admission.length || booking.length ? header(heading, t("beforeYouGo")) + list([...booking, ...admission]) : "",
  ].join("");
}

export function staticNordicHours(section, { locale, market, now, heading = "h3" }) {
  const today = localBuildDate(now, market);
  const dates = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  const formatter = dayFormat(locale);
  const formatDate = date => formatter.format(new Date(date));
  const t = (message, values) => translate(locale, message, values);
  const sub = heading === "h2" ? "h3" : "h4";
  const notices = [
    ...(section.closure && dates.some(date => noticeApplies(section.closure, date)) ? [section.closure] : []),
    ...(section.notices ?? []).filter(notice => dates.some(date => visitDisruption(section, notice, date))),
  ];
  const noticeRows = distinct(notices.map(notice => {
    const text = sourceLink(notice.url, notice.text) || e(notice.text);
    return [text, ...[notice.from, notice.to].filter(Boolean).map(formatDate).map(e)].join(" · ");
  }));
  const programmes = [];
  for (const hours of section.hours ?? []) {
    if (hours.kind !== "swim" && hours.kind !== "entry") continue;
    const programme = programmes.find(([first]) => sameHoursProgramme(first, hours));
    if (programme) programme.push(hours);
    else programmes.push([hours]);
  }
  const tables = programmes.flatMap(programme => {
    const [first] = programme;
    const rows = dates.flatMap(date => {
      // Keep entry and pool hours separate. If same-programme editions overlap
      // and disagree, omit the day rather than choosing an arbitrary edition.
      const current = programme.filter(hours => hoursInPeriod(hours, date));
      // A stale undated edition does not certify hours. An explicitly dated,
      // checked edition can be shown as a dated snapshot (not live admission).
      if (!current.length || current.some(hours => !(fresh(hours.source, now) ||
        hours.validFrom && hours.validTo && Date.parse(hours.source.checkedAt) <= +now))) return [];
      const variants = current.map(hours => hoursFor(section, hours, date));
      const intervals = variants[0];
      if (!intervals || variants.some(variant => JSON.stringify(variant) !== JSON.stringify(intervals))) return [];
      const times = intervals.length ? intervals.map(interval =>
        `${time(interval.start)}–${time(interval.end)}${interval.restricted ? ` (${e(t("limited"))})` : ""}${interval.note ? ` (${e(interval.note)})` : ""}`).join(" · ")
        : e(t("closed"));
      return [`<tr><th scope="row"><time datetime="${date}">${e(formatDate(date))}</time></th><td>${times}</td></tr>`];
    });
    if (!rows.length) return [];
    const scope = section.reservationOnly || first.bookingSlots || first.weeklyBookingSlots ? t("swimBooking")
      : section.memberSwimming ? t("memberSwimming") : t("hours");
    const official = sourceLink(first.source.url, t("officialHours"));
    const programmeTitle = [scope, first.kind === "entry" ? t("swimAccess") : "", first.label].filter(Boolean).join(" · ");
    const checkedDates = distinct(programme.filter(hours => dates.some(date => hoursInPeriod(hours, date)))
      .map(hours => hours.source.checkedAt)).sort();
    const checked = checkedDates.find(stamp => Date.parse(stamp) <= +now);
    const recorded = [official, checked && e(t("asOf", { date: formatter.format(new Date(checked)) }))].filter(Boolean);
    const notes = distinct(programme.filter(hours => dates.some(date => hoursInPeriod(hours, date))).flatMap(hours => hours.notes));
    return [header(sub, programmeTitle) + (recorded.length ? `<p>${recorded.join(" · ")}</p>` : "")
      + `<table><caption>${e(formatDate(dates[0]))} – ${e(formatDate(dates.at(-1)))}</caption><tbody>${rows.join("")}</tbody></table>`
      + (notes.length ? list(notes.map(e)) : "")];
  });
  return (noticeRows.length ? header(heading, t("notices")) + list(noticeRows) : "")
    + (tables.length ? header(heading, t("schedule")) + tables.join("") : "");
}
