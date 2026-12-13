import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { clockRanges } from "./swedish-timetable.mjs";

const hotelUrl = "https://www.strawberry.se/hotell/sverige/landskrona/quality-hotel-oresund/";
const spaPath = "/spa/sverige/landskrona/rooftop-spa/";
const title = "Hotellets publicerade spatider";
const prefix = "Hotellets ordinarie spatider: ";
const format = minute => String(Math.floor(minute / 60)).padStart(2,"0") + "." + String(minute % 60).padStart(2,"0");

export function oresundSpaVisit(html) {
  const $ = load(html);
  const canonical = $('link[rel="canonical"]'), heading = $("h1");
  const script = $("script#js-islands-props[type='application/json']");
  const raw = script.text();
  if (canonical.length !== 1 || canonical.attr("href") !== hotelUrl ||
      heading.length !== 1 || normal(heading.text()) !== "Quality Hotel™ Öresund" ||
      script.length !== 1 || raw.length > 200_000) throw Error("Unrecognized Öresund hotel data");
  const values = JSON.parse(raw);
  if (!Array.isArray(values) || values.length > 3000 || !Array.isArray(values[0])) throw Error("Unrecognized Öresund hotel panels");
  const get = n => Number.isInteger(n) && n >= 0 && n < values.length ? values[n] : undefined;
  const entries = n => {const rows=get(n);return Array.isArray(rows)?rows.map(get):[];};
  const panels = values[0].map(get).filter(p => entries(p?.spas).some(spa =>
    get(spa?.name) === "Rooftop Spa" && get(spa?.url) === spaPath));
  const facilities = panels.length === 1 ? entries(panels[0].facilities).filter(f =>
    get(f?.facilityCode) === "FC13" && get(f?.heading) === "Spa") : [];
  const rows = facilities.length === 1 ? entries(facilities[0].openingHoursRows) : [];
  const labels = [["Måndag - Torsdag","mån–tors"],["Fredag","fre"],["Lördag","lör"],["Söndag","sön"]];
  if (rows.length !== labels.length) throw Error("Missing exact Öresund spa hours");
  const times = labels.map(([key,label]) => {
    const matches = rows.filter(row => get(row?.heading) === key);
    const value = get(matches[0]?.value);
    if (matches.length !== 1 || typeof value !== "string" ||
        !/^\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2}$/u.test(value)) throw Error("Invalid Öresund spa clock");
    const [range] = clockRanges(value);
    return label + " " + format(range.start) + "–" + format(range.end);
  });
  return prefix + times.join(", ") + ". Kontakta hotellet för aktuella tider och dagspa.";
}

export async function collectOresundSpaVisit(section, previous, fetchOfficial, trySource) {
  if (section.id !== "quality-hotel-oresund-rooftop-spa") return;
  const note = await trySource(hotelUrl, async () => oresundSpaVisit(await fetchOfficial(hotelUrl)));
  const older = previous?.visit?.links.some(link=>link.title===title&&link.url===hotelUrl) &&
    previous.visit.notes.find(value=>value.startsWith(prefix));
  const value = note ?? older;
  if (!value) return;
  section.visit = {
    notes:[...(section.visit?.notes ?? []).filter(text=>!text.startsWith(prefix)), value],
    links:[...(section.visit?.links ?? []).filter(link=>link.title!==title), {url:hotelUrl,title}],
  };
}
