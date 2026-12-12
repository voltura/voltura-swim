import { normal } from "./stockholm.mjs";
import { clockRanges, makeGroup } from "./swedish-timetable.mjs";

export const mossbyWeekday = "https://boka.mossbylund.se/sv/extras/d77d09da-c9f1-4d7c-90aa-369401fa4f3c";
export const mossbyWeekend = "https://boka.mossbylund.se/sv/extras/262cb68e-8213-4cac-9713-df27b5dafd06";

function confirmedMossbyWindow($, url, title) {
  if (!$ || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
      $("h1").length !== 1 || normal($("h1").text()) !== title) return;
  const data = $('script[type="application/ld+json"]').toArray().flatMap(x => {
    try { return [JSON.parse($(x).text())]; } catch { return []; }
  });
  const businesses = data.filter(x => x?.["@type"] === "LodgingBusiness");
  const products = data.filter(x => x?.["@type"] === "Product");
  const [b] = businesses, [p] = products;
  if (businesses.length !== 1 || products.length !== 1 || b.name !== "Hotell Mossbylund" || b.url !== url ||
      b.address?.streetAddress !== "Mossbystrand" || b.address.addressLocality !== "Skivarp" ||
      typeof p.name !== "string" || normal(p.name) !== title || typeof p.description !== "string") return;
  const rows = p.description.split(/\r?\n/u).map(normal).filter(Boolean);
  if (!rows.some(r => r.includes("inomhuspool")) ||
      title === "Helgspa" && !rows.some(r => r.includes("Perfekt för en lördag eller söndag."))) return;
  const bands = rows.flatMap(r => r.match(/^Spa (\d{1,2}[.]\d{2}\s*[–-]\s*\d{1,2}[.]\d{2})$/u)?.[1] ?? []);
  const headline = /^\d{1,2}[.]\d{2}\s*[–-]\s*\d{1,2}[.]\d{2}$/u.test(rows[0] ?? "") && clockRanges(rows[0])?.[0];
  const band = bands.length === 1 && clockRanges(bands[0])?.[0];
  if (!band || !headline || headline.start !== band.start || headline.end !== band.end) return;
  return { ...band, restricted:true, publicBookable:true };
}

export function parseMossbyPasses($, venue, source, today, weekend) {
  if (venue.id !== "mossbylund-spa" || venue.reservationOnly !== true ||
      source.url !== mossbyWeekday || venue.hoursCalendarUrl !== mossbyWeekend) {
    throw new Error("Unrecognized Mossbylund weekday/weekend products");
  }
  const workdays = confirmedMossbyWindow($, mossbyWeekday, "Vardagsspa");
  const weekends = confirmedMossbyWindow(weekend, mossbyWeekend, "Helgspa");
  if (!workdays || !weekends) throw new Error("Unverified Mossbylund public spa windows");
  // The operator announces different Christmas/New Year packages in this
  // edition. Neither ordinary pass proves a timetable for that period.
  const exceptions = today <= "2027-01-06" ? [{ from:"2026-12-24", to:"2027-01-06",
    label:"Dagspa", kind:"swim", unconfirmed:true }] : [];
  const programme = { label:"Dagspa", kind:"swim", poolKind:"leisure" };
  const week = Array.from({length:7},(_,i)=>i<5?[workdays]:[weekends]);
  return { hours:[makeGroup(programme, week, source)], exceptions };
}
