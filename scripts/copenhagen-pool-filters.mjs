import { retireDanishBoardClaim } from "./danish-diving-reviews.mjs";
import { load } from "cheerio";

const root = "https://svoemkbh.kk.dk/";
const older = "swimming-facilities/swimming-centres/";
const current = "svoemmeanlaeg/svoemmehaller/";
const normalize = text => text.replace(/\s+/gu, " ").trim();
const main = "Motionsbassin";
const teaching = ["Undervisning", "Undervisningsbassin"];
const lap25 = ["25m, 6 baner", main];
const venues = new Map([
  ["bellahoej-svoemmestadion", { title: "Bellahøj Svømmestadion", path: older, rows: [
    ["50m med 8 baner", "50 m bassin"], ["25m med udspring", "Udspringsbassin"], teaching,
  ] }],
  ["emdrup-bad", { title: "Emdrup Bad", path: current, rows: [lap25, teaching] }],
  ["frankrigsgade", { title: "Frankrigsgade Svømmehal", path: older, rows: [lap25, teaching] }],
  ["hilleroedgade", { title: "Hillerødgade Bad og Hal", path: current, rows: [lap25] }],
  ["oebro-hallen", { title: "Øbro-Hallen", path: current, rows: [["25m med 6 baner", main], teaching, ["Babybassin", "Babybassin"]] }],
  ["oerestad-svoemmehal", { title: "Ørestad Svømmehal", path: current, rows: [
    ["25m bassin med 10 baner", main], ["Undervisningsbassin", "Undervisningsbassin"],
    ["Soppebassin", "Soppebassin"], ["Varmtvandsbassin (husk tillægsbillets)", "Varmtvandsbassin"],
  ] }],
  ["sundby-bad", { title: "Sundby Bad", path: current, rows: [lap25, teaching] }],
  ["tingbjerg", { title: "Tingbjerg Svømmehal", path: older, rows: [lap25] }],
  ["valby", { title: "Valby Vandkulturhus", path: current, currentSlug: "valby-vandkulturhus", rows: [
    ["Morskabsbassin, 25m, 4 baner", "Morskabsbassin"], ["Soppebassin", "Soppebassin"], ["Varmtvandsbassin", "Varmtvandsbassin"],
  ] }],
  ["vesterbro", { title: "Vesterbro Svømmehal", path: current, rows: [lap25] }],
]);

export function copenhagenPoolFilterSource(market, facility, section) {
  const slug = facility.id.slice(3);
  const venue = venues.get(slug);
  if (!venue || market !== "dk" || facility.municipalityCode !== "101" ||
      facility.operator !== "Københavns Kommune" || facility.name !== venue.title || facility.id !== section.id ||
      section.environment !== "indoor" || section.reservationOnly) return;
  const allowed = [root + older + slug, root + current + (venue.currentSlug ?? slug)];
  if (allowed.includes(section.website)) return {
    ...venue, url: section.website, allowed, canonical: root + venue.path + (venue.currentSlug ?? slug),
  };
}

export function applyCopenhagenPoolFilters(venue, section, html, checkedAt) {
  const $ = load(html);
  const canonical = $('head link[rel="canonical"]');
  // Three swimming centres have moved their canonical to the Danish path.
  // Keep the older URL valid for the same registered centre only.
  const sourceUrl = canonical.attr("href");
  if (canonical.length !== 1 || !(sourceUrl === venue.canonical ||
      venue.path === older && sourceUrl === venue.allowed[1]) ||
      $("main h1").length !== 1 || normalize($("main h1").text()) !== venue.title) {
    throw new Error("Copenhagen pool filter source identity changed");
  }
  const tables = $("main table").toArray().map(table => $(table).find("tr").toArray().map(row =>
    $(row).children("th, td").toArray().map(cell => normalize($(cell).text()))));
  const matching = tables.filter(([header]) =>
    ["Bassin|Mål|M²|Dybde|°C", "Bassin|Mål|Dybde|Temp."].includes(header?.join("|")));
  const [header, ...rows] = matching[0] ?? [];
  if (matching.length !== 1 || rows.length !== venue.rows.length || section.pools.length !== venue.rows.length ||
      rows.some(row => row.length !== header.length) || new Set(rows.map(row => row[0])).size !== rows.length) {
    throw new Error("Copenhagen basin table or catalogue layout needs review");
  }
  const source = { url: sourceUrl, checkedAt };
  const canUpdate = previous => !previous || venue.allowed.includes(previous.url) &&
    Date.parse(previous.checkedAt) <= Date.parse(checkedAt);
  const measured = new Map(venue.rows.map(([label, name]) => {
    const row = rows.find(cells => cells[0] === label);
    const dimensions = /^(\d{1,2}(?:,\d{1,2})?)\s*x\s*\d{1,2}(?:,\d{1,2})?\s*m$/u.exec(row?.[1] ?? "");
    const degrees = /^(\d{2}(?:,\d)?)°?$/u.exec(row?.at(-1) ?? "");
    const number = value => Number(value.replace(",", "."));
    if (!dimensions || !degrees || number(degrees[1]) < 15 || number(degrees[1]) > 42) {
      throw new Error("Unrecognized Copenhagen pool measurements for " + label);
    }
    return [name, { length: number(dimensions[1]), temperature: number(degrees[1]) }];
  }));
  if (!section.pools.every(pool => measured.has(pool.name) && pool.length === measured.get(pool.name).length &&
      pool.swimLength === undefined) || new Set(section.pools.map(pool => pool.name)).size !== measured.size) {
    throw new Error("Copenhagen basin names or lengths need review");
  }
  if (canUpdate(section.sources.poolMeasurements)) section.sources.poolMeasurements = source;
  for (const pool of section.pools) {
    if (!canUpdate(pool.temperatureSource) || pool.temperatureMinimumSource || pool.temperatureApproximate !== undefined) continue;
    const { temperature } = measured.get(pool.name);
    pool.temperature = [temperature, temperature];
    pool.temperatureSource = source;
  }
  const details = $("main li").toArray().map(node => normalize($(node).text()));
  retireDanishBoardClaim(section, source, details.join(" "));
  const supported = {
    sauna: /^(?:sauna (?:i|på) dame-|infrarød sauna|finsk sauna|fællessauna)/iu,
    divingTower: /^\d\s*m vippe og \d\s*m springtårn$/iu,
    accessible: /^personlift(?:e)? til niveauskift(?: til begge bassiner)?$/iu,
  };
  for (const [key, pattern] of Object.entries(supported)) {
    const previous = section.amenities[key];
    if (previous?.available === false || !canUpdate(previous?.source) ||
        !details.some(line => pattern.test(line) && !/\b(?:lukket|ikke|nedlagt|ud af drift)\b/iu.test(line))) continue;
    section.amenities[key] = { ...previous, available: true, source };
  }
}
