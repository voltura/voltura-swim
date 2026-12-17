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

function scopedHoursFor(section, hours, date) {
  if (section.closure && noticeApplies(section.closure, date)) return [];
  const relevant = (section.exceptions ?? []).filter(rule => noticeApplies(rule, date) &&
    (!rule.kind || rule.kind === hours.kind) && (!rule.label || rule.label === hours.label));
  if (relevant.some(rule => rule.unconfirmed)) return null;
  const exact = relevant.filter(rule => rule.intervals);
  if (!exact.length) return hoursFor(section, hours, date);
  // A named programme override wins over the generic section schedule, and a
  // narrower date span wins over a broader otherwise equally scoped rule.
  const rank = rule => [Number(Boolean(rule.label)), Number(Boolean(rule.kind)), Date.parse(rule.from) - Date.parse(rule.to)];
  const compare = (a, b) => rank(a).map((value, i) => value - rank(b)[i]).find(Boolean) ?? 0;
  exact.sort((a, b) => compare(b, a));
  const top = exact[0];
  const signature = intervals => JSON.stringify(intervals.map(interval =>
    [interval.start, interval.end, Boolean(interval.restricted), interval.note ?? "", Boolean(interval.publicBookable)]));
  if (exact.some(rule => compare(rule, top) === 0 && signature(rule.intervals) !== signature(top.intervals))) return null;
  // Preserve applicable floor/cap constraints, but give the shared evaluator
  // only the selected replacement intervals.
  const exceptions = [...relevant.filter(rule => !rule.intervals || rule.floor !== undefined || rule.cap !== undefined)
    .map(rule => rule.intervals ? { ...rule, intervals: undefined } : rule), top];
  return hoursFor({ ...section, exceptions }, hours, date);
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
      const variants = current.map(hours => scopedHoursFor(section, hours, date));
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
    const size = first.poolLength ? `${new Intl.NumberFormat(locale).format(first.poolLength)} m` : "";
    const genericPool = { lap: "Lap pool", teaching: "Teaching pool", diving: "Diving pool", leisure: "Leisure pool" }[first.poolKind];
    const native = markets[market].language;
    const key = text => text.normalize("NFKC").toLowerCase().replace(/\s+/gu, "");
    const poolName = first.poolName && (!first.label || key(first.label) !== key(first.poolName))
      ? poolLabel(first.poolName, locale, native) || first.poolName : "";
    const poolType = !first.poolName && genericPool && (poolLabel(genericPool, locale, "en") || genericPool);
    const labels = [scope, first.kind === "entry" ? t("swimAccess") : "", first.label, poolName || poolType].filter(Boolean);
    if (size && !labels.some(label => key(label).includes(key(size)))) labels.push(size);
    const programmeTitle = [...new Map(labels.map(label => [key(label), label])).values()].join(" · ");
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
