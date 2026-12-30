import { retireDanishBoardClaim } from "./danish-diving-reviews.mjs";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

export const hoersholmWebsite = "https://idraetsparken.horsholm.dk/svoemmehallen";
const hoursUrl = hoersholmWebsite + "/svoemmehallens-aabningstider";
const poolsUrl = hoersholmWebsite + "/svoemmebaneoversigt";
const guideUrl = hoersholmWebsite + "/din-guide-til-hoersholm-svoemmehal";
const priceUrl = hoersholmWebsite + "/priser-i-hoersholm-svoemmehal";
const babyUrl = hoersholmWebsite + "/med-baby-i-hoersholm-svoemmehal";
const id = "dk-hoersholm-svoemmehal";
const label = "Svømmehallens åbningstider";
const weekdays = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const normalized = text => text.replace(/\s+/gu, " ").trim();

function page(html, url, title) {
  const $ = load(html);
  if ($("link[rel=canonical]").attr("href") !== url || normalized($("main h1").text()) !== title) {
    throw new Error(`Unexpected Hørsholm source page: ${url}`);
  }
  return $;
}

function interval(text, url) {
  const match = /^kl\.\s*([01]?\d|2[0-3])[.:]([0-5]\d)\s*[-–]\s*([01]?\d|2[0-3])[.:]([0-5]\d)\.?$/iu.exec(text);
  const [, h1, m1, h2, m2] = match ?? [];
  const start = Number(h1) * 60 + Number(m1);
  const end = Number(h2) * 60 + Number(m2);
  if (!(start < end)) throw new Error(`Invalid Hørsholm time range at ${url}: ${text}`);
  return { start, end };
}

function christmasExceptions($) {
  const paragraphs = $("main .richtext p").toArray().map(p => normalized($(p).text()));
  const start = paragraphs.findIndex(text => /^Åbningstider julen \d{4}$/iu.test(text));
  if (start === -1) return [];
  const end = paragraphs.indexOf("Øvrige dage alm. åbningstider.", start + 1);
  if (end <= start + 1) throw new Error(`Incomplete Hørsholm Christmas timetable: ${hoursUrl}`);
  const year = Number(paragraphs[start].slice(-4));
  const entries = paragraphs.slice(start + 1, end).map(text => {
    const match = /^D\.?\s+(\d{1,2})\.\s+(december|januar)(?:\s+(\d{4}))?\s+(.+)$/iu.exec(text);
    if (!match) throw new Error(`Unrecognized Hørsholm Christmas hours at ${hoursUrl}: ${text}`);
    const [, day, month, publishedYear, time] = match;
    const december = month.toLowerCase() === "december";
    const expectedYear = december ? year : year + 1;
    const date = `${expectedYear}-${december ? "12" : "01"}-${day.padStart(2, "0")}`;
    if (Number(day) < 1 || Number(day) > 31 || (publishedYear && Number(publishedYear) !== expectedYear)) {
      throw new Error(`Invalid Hørsholm Christmas date at ${hoursUrl}: ${text}`);
    }
    return { from: date, to: date, label, kind: "swim",
      intervals: /^lukket\.?$/iu.test(time) ? [] : [interval(time, hoursUrl)] };
  });
  if (new Set(entries.map(entry => entry.from)).size !== entries.length) {
    throw new Error(`Duplicate Hørsholm Christmas dates: ${hoursUrl}`);
  }
  return entries;
}

function parseHours(html, source) {
  const $ = page(html, hoursUrl, label);
  const table = $("main table").filter((_, node) =>
    normalized($(node).children("caption").text()) === "Åbningstider i svømmehallen");
  const rows = table.find("tr").toArray().map(row =>
    $(row).children("th, td").toArray().map(cell => normalized($(cell).text())));
  const byDay = new Map(rows);
  if (table.length !== 1 || rows.length !== 7 || rows.some(row => row.length !== 2) ||
      weekdays.some(day => !byDay.has(day))) {
    throw new Error(`Incomplete Hørsholm weekly timetable: ${hoursUrl}`);
  }
  const policy = normalized($("main .richtext").text()).match(
    /Billetsalg stopper (\d+) time(?:r)? før lukketid\. Opkald af bassin (\d+) minutter før lukketid\./iu);
  if (!policy) throw new Error(`Unrecognized Hørsholm closing policy: ${hoursUrl}`);
  const [, salesHours, clearMinutes] = policy;
  return {
    hours: [{ label, kind: "swim", facilityOnly: true, source,
      week: weekdays.map(day => [interval(byDay.get(day), hoursUrl)]),
      notes: [`Billetsalget slutter ${Number(salesHours) * 60} minutter før lukketid. Bassinerne forlades ${clearMinutes} minutter før lukketid.`] }],
    exceptions: christmasExceptions($),
  };
}

function parseFacts(poolsHtml, guideHtml, checkedAt) {
  const $pools = page(poolsHtml, poolsUrl, "Svømmebaneoversigt");
  const $guide = page(guideHtml, guideUrl, "Din guide til Hørsholm Svømmehal");
  const descriptions = $pools("main .richtext p").toArray().map(p => normalized($pools(p).text()));
  const poolsSource = { url: poolsUrl, checkedAt };
  const guideSource = { url: guideUrl, checkedAt };
  const temperature = name => {
    const row = descriptions.find(text => text.startsWith(name + ":"));
    const match = row?.match(/(\d{2}(?:,\d+)?) grader\./u);
    if (!match) throw new Error(`Missing Hørsholm temperature for ${name}: ${poolsUrl}`);
    const value = Number(match[1].replace(",", "."));
    return { temperature: [value, value], temperatureSource: poolsSource };
  };
  const fifty = descriptions.find(text => text.startsWith("50-meterbassin:"));
  const morning = fifty?.match(/^50-meterbassin: Alle hverdage fra åbningstid til kl\. (\d{1,2}[.:]\d{2})\.$/u);
  if (!morning) throw new Error(`Unrecognized Hørsholm 50 m schedule: ${poolsUrl}`);
  const guideText = $guide("main .richtext p, main .richtext li").toArray()
    .map(node => normalized($guide(node).text())).join(" ");
  const amenities = {
    sauna: { available: /\bsauna\b/iu.test(guideText), source: guideSource },
    cafe: { available: /restaurant Hallernes Spisested/iu.test(guideText), source: guideSource },
    classes: { available: /står for svømmeundervisningen/iu.test(guideText), source: guideSource },
  };
  // Missing wording can indicate a site edit. Preserve previous facts until
  // the changed source has been reviewed.
  const diving = descriptions.find(text => /^Udspringsbassin:.*\b5-meter-vippe\b/iu.test(text));
  if (!diving || Object.values(amenities).some(fact => !fact.available)) {
    throw new Error(`Changed Hørsholm amenities: ${poolsUrl}, ${guideUrl}`);
  }
  return {
    poolsSource, guideSource, amenities, diving,
    pools: [
      { name: "25-meterbassin", length: 25, kind: "lap", ...temperature("25-meterbassin") },
      { name: "50-meterbassin", length: 50, kind: "lap" },
      { name: "Udspringsbassin", kind: "diving", ...temperature("Udspringsbassin") },
      { name: "Børnebassin", kind: "leisure", ...temperature("Børnebassin") },
      { name: "Babybassin", kind: "leisure", ...temperature("Babybassin") },
    ],
    note: `50 m-baner er normalt tilgængelige på hverdage fra åbningstid til kl. ${morning[1]}.`,
  };
}

export const hoersholmPool = {
  id,
  url: hoursUrl,
  async collect({ fetchImpl, source, facility, section }) {
    if (facility.name !== "Hørsholm Svømmehal" || facility.municipalityCode !== "223" ||
        section.id !== id || section.environment !== "indoor") {
      throw new Error("Hørsholm timetable destination does not match the reviewed venue");
    }
    const [hours, pools, guide] = await Promise.all([hoursUrl, poolsUrl, guideUrl].map(async url => {
      try {
        return await fetchNordicSource(url, { fetchImpl });
      } catch (error) {
        throw new Error(`${url}: ${error.message}`, { cause: error });
      }
    }));
    return { ...parseHours(hours, source), facts: parseFacts(pools, guide, source.checkedAt) };
  },
  applyDetails(facility, section, { facts }) {
    const { amenities, pools, poolsSource, guideSource, note } = facts;
    const links = [
      { title: "Åbningstider", url: hoursUrl },
      { title: "Bassiner og 50 m-baner", url: poolsUrl },
      { title: "Priser", url: priceUrl },
      { title: "Faciliteter og svømmeundervisning", url: guideUrl },
      { title: "Besøg med baby", url: babyUrl },
    ];
    const previousWebsite = section.website;
    const previousNotes = (section.visit?.notes ?? []).filter(text =>
      !text.startsWith("50 m-baner er normalt tilgængelige på hverdage fra åbningstid til kl. "));
    const otherLinks = (section.visit?.links ?? []).filter(link => link.url !== previousWebsite &&
      !links.some(current => current.url === link.url));
    retireDanishBoardClaim(section, poolsSource, facts.diving);
    facility.directory = hoersholmWebsite;
    Object.assign(section, {
      website: hoersholmWebsite, pools, amenities: { ...section.amenities, ...amenities },
      sources: { ...section.sources, facts: poolsSource, poolMeasurements: poolsSource, visit: guideSource },
      visit: { notes: [...previousNotes, note], links: [...links, ...otherLinks] },
    });
  },
};
