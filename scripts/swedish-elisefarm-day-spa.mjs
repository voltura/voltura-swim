import { normal } from "./stockholm.mjs";
import { clockRanges, makeGroup } from "./swedish-timetable.mjs";

export const elisefarmWeekday = "https://boka.elisefarm.se/sv/extras/e3a18a29-c3dd-469d-9dbf-a85d2ed728f8";
export const elisefarmWeekend = "https://boka.elisefarm.se/sv/extras/9947b725-e28d-4b31-9a20-bd4baa1d409f";
export const elisefarmEvening = "https://boka.elisefarm.se/sv/extras/cb63d77a-4e6f-408d-8294-0eba0a5b8d3f";

function productRows($, url, title) {
  if (!$ || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
      $("h1").length !== 1 || normal($("h1").text()) !== title) return;
  const docs = $('script[type="application/ld+json"]').toArray().flatMap(node => {
    try { return [JSON.parse($(node).text())]; } catch { return []; }
  });
  const products = docs.filter(x => x?.["@type"] === "Product");
  const businesses = docs.filter(x => x?.["@type"] === "LodgingBusiness");
  if (products.length !== 1 || businesses.length !== 1 || products[0].name !== title ||
      typeof products[0].description !== "string" || businesses[0].name !== "Elisefarm - Mitt i Skåne" ||
      businesses[0].url !== url || businesses[0].address?.streetAddress !== "Fogdarp 747" ||
      businesses[0].address?.addressLocality !== "Höör") return;
  return products[0].description.split(/\r?\n/u).map(normal).filter(Boolean);
}

function dayPass($, url, title, days) {
  const rows = productRows($, url, title);
  if (!rows) return;
  const scope = days === "vardagar" ? "Vardagar" : "Helger";
  if (rows[0] !== "Spaentré – " + scope + "!" ||
      !rows.some(row => /^(?:&#x2022;|•) 3 timmars spaentré$/u.test(row)) ||
      !rows.some(row => row.includes("lediga tider för " + title + "!"))) return;
  const band = "(\\d{1,2}[.:]\\d{2}\\s*[-–]\\s*\\d{1,2}[.:]\\d{2})";
  const rule = new RegExp("På " + days + " kan du välja att besöka oss antingen på förmiddagen \\(kl\\. " + band +
    "\\) eller på eftermiddagen \\(kl\\. " + band + "\\)\\.", "u");
  const offers = rows.flatMap(row => row.match(rule)?.slice(1) ?? []);
  const slots = offers.map(text => clockRanges(text)?.[0]);
  if (slots.length !== 2 || slots.some(slot => !slot || slot.end - slot.start !== 180) ||
      slots[0].end > slots[1].start) return;
  return slots.map(slot => ({ ...slot, restricted: true, publicBookable: true }));
}

export function parseElisefarmDaySpa($, venue, source, _today, weekend, evening) {
  if (venue.id !== "elisefarm-spa" || venue.reservationOnly !== true ||
      source.url !== elisefarmWeekday || venue.hoursCalendarUrl !== elisefarmWeekend || venue.eveningBookingUrl !== elisefarmEvening) {
    throw Error("Unrecognized Elisefarm day-spa products");
  }
  const ordinary = dayPass($, elisefarmWeekday, "Dagspa", "vardagar");
  const saturday = dayPass(weekend, elisefarmWeekend, "Helgspa", "helger");
  const late = productRows(evening, elisefarmEvening, "Kvällsspa");
  const nightEvidence = late?.map(row => row.match(/^För dig som vill ha skön avkoppling i vårt spa mellan kl\. (\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\.$/u)?.[1]).filter(Boolean);
  const night = nightEvidence?.length === 1 && clockRanges(nightEvidence[0])?.[0];
  if (!ordinary || !saturday || !night || night.end - night.start !== 180 || ordinary[1].end > night.start ||
      saturday[1].end > night.start || late[0] !== "Kvällsspa: söndag-torsdag" ||
      !late.some(row => /^(?:&#x2022;|•) 3 timmars spaentré$/u.test(row)) ||
      !late.some(row => row.includes("lediga tider för Kvällsspa!"))) throw Error("Unverified Elisefarm day-spa slots");
  const bookableNight = { ...night, restricted: true, publicBookable: true };
  const withNight = [...ordinary, bookableNight];
  const programme = { label: "Dagspa", kind: "swim", poolKind: "leisure" };
  return { hours: [makeGroup(programme, [withNight, withNight, withNight, withNight, ordinary, saturday, [...saturday, bookableNight]], source)] };
}

export function forgetElisefarmPropertyHours(facility, venue) {
  const section = facility?.sections?.[0];
  const [group] = section?.hours ?? [];
  const obsoleteUrl = "https://elisefarm.se/dagspa/";
  if (venue.id !== "elisefarm-spa" || section?.id !== venue.id || facility.sections.length !== 1 ||
      section.sources?.hours?.url !== obsoleteUrl || group?.source?.url !== obsoleteUrl ||
      section.hours.length !== 1 || group.label !== "Spa" || group.kind !== "swim" ||
      group.week.length !== 7 || !group.week.every(day => day?.length === 1 &&
        day[0].start === 510 && day[0].end === 1320 && Object.keys(day[0]).length === 2)) return facility;
  return { ...facility, sections: [{ ...section, hours: [], sources: {
    ...section.sources, hours: { url: elisefarmWeekday, checkedAt: "" },
  } }] };
}
