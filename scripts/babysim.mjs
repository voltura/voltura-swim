import { load } from "cheerio";

const stockholm = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" });

function courseDay(value) {
  if (typeof value !== "string") return null;
  const date = /^\d{4}-\d{2}-\d{2}(?=T|$)/u.exec(value)?.[0];
  if (!date || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) return null;
  if (!/(?:Z|[+-]\d{2}:\d{2})$/u.test(value)) return date;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? stockholm.format(timestamp) : null;
}

function medleyEventsUrl(businessUnitId) {
  const query = new URLSearchParams({ businessUnitIds: String(businessUnitId), nameWildcard: "*babysim*" });
  return "https://api-brp.medley.se/Products/ExtendedEventProducts?" + query;
}

async function medleyBabysim(businessUnitId, url, fetchOfficial, today) {
  const data = await fetchOfficial(url, "json");
  const groups = Array.isArray(data) ? data.flat() : null;
  if (!groups || groups.some(group => !Array.isArray(group?.events))) {
    throw new Error("Unexpected Medley event response");
  }
  const dates = [];
  for (const { events } of groups) {
    for (const event of events) {
      if (event?.businessUnit?.id !== businessUnitId || !/\bbabysim/iu.test(event.name ?? "") ||
        event.cancelled || /cancelled|canceled|inställt/iu.test(event.status ?? "")) continue;
      const start = courseDay(event.duration?.start);
      const end = courseDay(event.duration?.end);
      if (!start || !end || end < start) throw new Error("Missing valid dates in Medley babysim event");
      if (end >= today) dates.push(end);
    }
  }
  return dates.sort().at(-1);
}

export async function refreshBabysim(id, source, prior, fetchOfficial, trySource, checkedAt, today) {
  if (source.validTo && source.validTo < today) return null;
  const { url, evidence, medleyBusinessUnitId, validTo: publishedEnd } = source;
  const evidenceUrl = medleyBusinessUnitId === undefined ? url : medleyEventsUrl(medleyBusinessUnitId);
  const verified = await trySource("Babysim at " + id + " " + evidenceUrl, async () => {
    if (medleyBusinessUnitId !== undefined) {
      if (!Number.isSafeInteger(medleyBusinessUnitId) || medleyBusinessUnitId < 1) throw new Error("Invalid Medley business unit");
      const validTo = await medleyBabysim(medleyBusinessUnitId, evidenceUrl, fetchOfficial, today);
      return validTo ? { url, checkedAt, validTo } : null;
    }
    if (typeof evidence !== "string" || !evidence.trim()) throw new Error("Missing babysim source evidence");
    const $ = load(await fetchOfficial(url));
    $("script,style,noscript").remove();
    const text = ($("main").text() || $("body").text()).replace(/\s+/gu, " ");
    return new RegExp(evidence, "iu").test(text)
      ? { url, checkedAt, ...(publishedEnd && { validTo: publishedEnd }) }
      : null;
  });
  if (verified !== undefined || prior?.url !== url) return verified;
  if (medleyBusinessUnitId === undefined) {
    const validTo = [prior.validTo, publishedEnd].filter(Boolean).sort()[0];
    return !validTo || validTo >= today ? (validTo ? { ...prior, validTo } : prior) : null;
  }
  if (prior.validTo >= today) return prior;
  return null;
}
