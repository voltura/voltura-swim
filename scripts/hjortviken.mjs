import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const operator = "https://booking.hjortviken.se";
const productPath = /^\/(?:sv\/|se\/)?extras\/[\da-f-]{36}$/u;

function productUrl(raw) {
  const url = raw && URL.parse(raw, operator);
  if (url?.origin === operator && !url.username && !url.password && productPath.test(url.pathname)) return url;
}

export async function fetchHjortvikenPass(directory, today, fetchOfficial) {
  const $ = load(await fetchOfficial(directory));
  const title = "DAYSESSION POOL CLUB " + today.slice(0, 4);
  const links = $("a[href]").toArray().filter(node => normal($(node).find("h2").text()) === title);
  const urls = new Set(links.map(node => productUrl($(node).attr("href"))?.href).filter(Boolean));
  if (urls.size !== 1) return "";
  return fetchOfficial([...urls][0]);
}

export function parseHjortvikenPass($, venue, _source, today) {
  const title = $("h1").filter((_, node) => normal($(node).text()) === "DAYSESSION POOL CLUB " + today.slice(0, 4));
  const url = productUrl($("link[rel=canonical]").attr("href"));
  if (!url || title.length !== 1) return { hours: [] };
  const block = title.parent().clone();
  block.find("br").replaceWith("\n");
  const rows = block.text().split("\n").map(normal).filter(Boolean);
  if (!rows.some(row => /boka din session i förväg/iu.test(row)) ||
    !rows.some(row => /inomhus- och utomhuspooler/iu.test(row))) return { hours: [] };
  const times = [...new Set(rows.filter(row => /^\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}$/u.test(row)))];
  const age = rows.find(row => /^OBS \d+-årsgräns gäller i Pool Club/iu.test(row))?.match(/\d+-årsgräns/u)?.[0];
  const notes = [...venue.visit?.notes ?? []];
  if (times.length) notes.push("Dagpassens tider: " + times.join(", ") + ". Se lediga platser i bokningen.");
  const ratePattern = /^Från (\d{2,4}) kr per person$/iu;
  const rates = times.map(time => {
    const matches = rows.flatMap((row, index) => row === time ? [rows[index + 1]?.match(ratePattern)?.[1]] : []);
    return matches.length === 1 ? matches[0] : undefined;
  });
  if (rates.length && rates.every(Boolean)) {
    notes.push("Dagspassens frånpriser: " + times.map((time, index) => time + " " + rates[index] + " kr").join(", ") + ".");
  }
  if (age) notes.push("Pool Club har " + age + ".");
  return { hours: [], reservationOnly: true, booking: [{ title: "Se lediga tider och boka dagpass", url: url.href }],
    visit: { notes, links: venue.visit?.links ?? [] } };
}
