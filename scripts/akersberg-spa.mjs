import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

// Åkersberg, Andrum (akersberg.se/andrum/).
// The spa hours are published as two parallel Elementor columns: one with the
// weekday names (Måndag..Söndag) and one with the matching bare hour ranges
// (12-19, 09-19, ...). The pairing is positional, so the columns are zipped.
function columnLines($, selector) {
  const node = $(selector);
  if (!node.length) return [];
  const copy = node.clone();
  copy.find("br").replaceWith("\n");
  return copy.text().split("\n").map(normal).filter(Boolean);
}

const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const bareRange = /^(\d{1,2})(?::(\d{2}))?\s*[-–]\s*(\d{1,2})(?::(\d{2}))?$/u;

export function parseAkersbergSpa($, venue, source) {
  const days = columnLines($, '[data-id="dc5bcbe"] p');
  const times = columnLines($, '[data-id="972ba86"] p');
  if (days.length !== 7 || times.length !== 7
    || days.some((day, index) => day.toLowerCase() !== weekdays[index])) {
    throw new Error("Missing Åkersberg Andrum spa timetable");
  }
  const week = times.map(text => {
    const match = bareRange.exec(text);
    if (!match) throw new Error("Invalid Åkersberg Andrum spa hours: " + text);
    const start = Number(match[1]) * 60 + Number(match[2] ?? 0);
    const end = Number(match[3]) * 60 + Number(match[4] ?? 0);
    if (!(start < end && end <= 1440)) throw new Error("Invalid Åkersberg Andrum spa hours: " + text);
    return [{ start, end }];
  });
  const spec = venue.groups[0];
  return { hours: [{ label: spec.label, kind: spec.kind, week, source, notes: [] }] };
}


const primary = "https://akersberg.se/andrum/";
const supporting = "https://akersberg.se/spa-skane/";
const sourceTitle = "Temperatur för utomhuspoolen";
const conflictNote = "Operatörens sidor anger olika temperaturer för utomhuspoolen. Temperaturen är inte verifierad.";
const poolName = "Uppvärmd utomhuspool";

function outdoorTemperature(html, url) {
  const $ = load(html);
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url) return null;
  const mod = $("main [data-id='cf424cd']");
  if (mod.length !== 1) return null;
  const rows = mod.find("p").toArray().map(node => normal($(node).text()));
  const outdoor = rows.filter(line => /^Utomhuspool\b/iu.test(line));
  const inside = rows.filter(line => /^Inomhuspool\b/iu.test(line));
  if (outdoor.length !== 1 || inside.length !== 1) return null;
  const value = Number(/^Utomhuspool (\d{2})\s*°(?:C)?$/u.exec(outdoor[0])?.[1]);
  return value >= 20 && value <= 45 ? value : null;
}

export async function collectAndrumOutdoorTemperature(section, prior, fetchOfficial, trySource, checkedAt) {
  const pools = section.pools.filter(pool => pool.name === poolName);
  if (pools.length !== 1) return;
  const previous = prior?.pools?.find(pool => pool.name === poolName);
  const old = previous?.temperatureSource?.url === primary &&
    prior.visit?.links?.some(link => link.url === supporting && link.title === sourceTitle)
    ? { temperature: previous.temperature, source: previous.temperatureSource } : null;
  const [main, related] = await Promise.all([primary, supporting].map(url =>
    trySource(url, async () => outdoorTemperature(await fetchOfficial(url), url))));
  const agrees = main != null && main === related;
  const disagrees = main != null && related != null && main !== related;
  const pool = pools[0];
  const values = [main, related];
  const outage = values.some(value => value === undefined);
  const retain = Boolean(outage && old?.temperature && values.every(value => value === undefined || value === old.temperature[0]));
  const keepConflict = outage && prior?.visit?.notes.includes(conflictNote);
  const notes = (section.visit?.notes ?? []).filter(note => note !== conflictNote);
  const links = (section.visit?.links ?? []).filter(link => !(link.url === supporting && link.title === sourceTitle));
  delete pool.temperature;
  delete pool.temperatureSource;
  if (agrees || retain) {
    pool.temperature = agrees ? [main, main] : old.temperature;
    pool.temperatureSource = agrees ? { url: primary, checkedAt } : old.source;
  }
  if (disagrees || keepConflict) notes.push(conflictNote);
  if (agrees || retain || disagrees || keepConflict) links.push({ title: sourceTitle, url: supporting });
  if (section.visit || notes.length || links.length) section.visit = { notes, links };
}
