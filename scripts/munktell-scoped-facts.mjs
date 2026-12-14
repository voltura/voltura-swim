import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { clockRanges, weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const base = "https://www.medley.se/munktellbadet/";
const relaxUrl = base + "relax/";
const barnUrl = base + "bad/";
const kidsUrl = base + "infor-besoket/";
const accessUrl = base + "tillganglighetsinformation-munktellbadet/";
const widthTitle = "Mått på 50-metersbassängen";
const accessTitle = "Skyltning och toaletter på Munktellbadet";
const spaName = "Varma källan i River Relax";
const visitNote = "Barn 0–3 år behöver godkända tättslutande badblöjbyxor. Engångsblöja är inte tillåten.";

function scopedParagraphs(html, url, title, heading) {
  const page = load(html);
  if (page('link[rel="canonical"]').attr("href") !== url || normal(page("main h1").text()) !== title) {
    return undefined;
  }
  let parent = page("main");
  if (heading) {
    const found = parent.find("h3").filter((_, node) => normal(page(node).text()) === heading);
    if (found.length !== 1) return [];
    parent = found.closest(".content-teaser-content");
  }
  return parent.find("p, li").toArray().map(node => normal(page(node).text()));
}

export async function collectMunktellScopedFacts(section, previous, fetchOfficial, trySource, stamp) {
  const [spa, barn, kids, lap, access] = await Promise.all([
    trySource(relaxUrl, async () => scopedParagraphs(await fetchOfficial(relaxUrl), relaxUrl, "Relax på Munktellbadet", "Varma källan")
      ?.flatMap(row => /River Relax som sedan leder dig ner i vår (\d{2}) grader varma källa[.]/iu.exec(row)?.slice(1) ?? [])),
    trySource(barnUrl, async () => scopedParagraphs(await fetchOfficial(barnUrl), barnUrl, "Bad & upplevelser i Eskilstuna", "Barnplask")
      ?.flatMap(row => /Bassängen har med sin sluttande botten ett djup på 0[–-](0[,.]\d+) meter/iu.exec(row)?.slice(1) ?? [])),
    trySource(kidsUrl, async () => scopedParagraphs(await fetchOfficial(kidsUrl), kidsUrl, "Inför besöket på Munktellbadet")
      ?.some(row => /^Barn \(0[-–]3 år\) måste ha godkända badblöjbyxor på sig som slute[rt] tätt vid midja och ben \(engångsblöja är inte tillåtet\)[.]/iu.test(row))),
    trySource(barnUrl, async () => scopedParagraphs(await fetchOfficial(barnUrl), barnUrl, "Bad & upplevelser i Eskilstuna")
      ?.some(row => /\bEn delbar 50\s*[x×]\s*25 m bassäng\b/iu.test(row))),
    trySource(accessUrl, async () => scopedParagraphs(await fetchOfficial(accessUrl), accessUrl, "Tillgänglighetsinformation Munktellbadet")),
  ]);
  const oldSpa = previous?.pools?.find(pool => pool.name === spaName && pool.temperatureSource?.url === relaxUrl);
  const oldBarn = previous?.pools?.find(pool => pool.name === "Barnplask");
  const values = [...new Set(spa?.map(Number) ?? [])];
  let newPool = spa === undefined ? oldSpa : null;
  if (values.length === 1 && values[0] >= 24 && values[0] <= 45) {
    newPool = { name: spaName, kind: "leisure", restricted: true, temperature: [values[0], values[0]], temperatureSource: { url: relaxUrl, checkedAt: stamp } };
  }
  section.pools = section.pools.filter(pool => pool.name !== spaName);
  if (newPool) section.pools.push(newPool);

  const named = section.pools.filter(pool => pool.name === "Barnplask");
  const depths = [...new Set(barn?.map(x => Number(x.replace(",", "."))) ?? [])];
  const verifiedDepth = depths.length === 1 && depths[0] > 0 && depths[0] <= 0.6;
  const oldDepth = barn === undefined && oldBarn?.depth && previous?.visit?.links?.some(link => link.url === barnUrl && link.title === "Barnplaskets bassängdjup");
  if (named.length === 1 && verifiedDepth) {
    named[0].depth = [0, depths[0]];
  } else if (named.length === 1 && oldDepth) {
    named[0].depth ??= oldBarn.depth;
  }

  section.visit ??= { notes: [], links: [] };
  const notes = section.visit.notes.filter(note => note !== visitNote);
  const links = section.visit.links;
  const oldProof = (url, title) => previous?.visit?.links.some(link => link.url === url && link.title === title);
  const oldLap = previous?.pools?.filter(pool => pool.kind === "lap" && pool.length === 50) ?? [];
  const mainPool = section.pools.filter(pool => pool.kind === "lap" && pool.length === 50);
  if (mainPool.length === 1 && (lap === true || lap === undefined && oldProof(barnUrl, widthTitle) &&
      oldLap.length === 1 && oldLap[0].width === 25)) {
    mainPool[0].width = 25;
    if (!links.some(link => link.url === barnUrl && link.title === widthTitle)) links.push({ url: barnUrl, title: widthTitle });
  }
  const accessFacts = [
    ["Skyltarna till omklädningsrummen har punktskrift.", /^Skyltarna till omklädningsrummet har punktskrift[.]$/iu],
    ["Tillgängliga toaletter i dam- och herrduscharna har skötbord.", /^Varje RWC i herr-, damduschavdelning är utrustade med skötbord[.]$/iu],
    ["Det finns tillgänglig toalett vid receptionen.", /^En servering finns i anslutning till reception, samt WC och RWC[.]$/iu],
  ];
  for (const [note, pattern] of accessFacts) {
    const retained = access === undefined && previous?.visit?.notes.includes(note) && oldProof(accessUrl, accessTitle);
    if ((retained || access?.some(row => pattern.test(row))) && !notes.includes(note)) notes.push(note);
  }
  if (accessFacts.some(([note]) => notes.includes(note)) && !links.some(link => link.url === accessUrl && link.title === accessTitle)) {
    links.push({ url: accessUrl, title: accessTitle });
  }
  if (newPool && !links.some(x => x.url === relaxUrl)) links.push({ url: relaxUrl, title: "Varma källan i River Relax" });
  if (named.length === 1 && (verifiedDepth || oldDepth) &&
      !links.some(x => x.url === barnUrl && x.title === "Barnplaskets bassängdjup")) {
    links.push({ url: barnUrl, title: "Barnplaskets bassängdjup" });
  }
  if (kids === true || kids === undefined && previous?.visit?.notes.includes(visitNote)) {
    notes.push(visitNote);
    if (!links.some(x => x.url === kidsUrl)) links.push({ url: kidsUrl, title: "Inför besöket på Munktellbadet" });
  }
  section.visit.notes = notes;
}

const relaxHoursUrl = base + "oppettider/";
const relaxServices = [
  ["River Relax FullService", "River Relax: fullservice"],
  ["River Relax SelfService", "River Relax: självservice"],
];

export function collectMunktellRiverHours(section, previous, html, stamp, today, toDate) {
  const match = item => item.url === relaxHoursUrl && relaxServices.some(([, title]) => title === item.title);
  section.schedules = section.schedules.filter(item => !match(item));
  const inside = date => !section.closure || (section.closure.from ?? date) > date || (section.closure.to ?? date) < date;
  if (!inside(today)) return;
  const to = addDays(today, 28);
  try {
    const $ = load(html);
    if ($('link[rel="canonical"]').attr("href") !== relaxHoursUrl || normal($("main h1").text()) !== "Öppettider på Munktellbadet") {
      throw Error("Unrecognized Munktellbadet River Relax timetable");
    }
    const selected = relaxServices.map(([label, title]) => {
      const row = $("main table tbody tr").filter((_, node) => normal($(node).children("td").first().text()) === label);
      const table = row.closest("table");
      const headings = table.find("thead th, thead td").toArray().slice(1).map(node => normal($(node).text()).toLowerCase());
      if (row.length !== 1 || headings.length !== 7 || headings.some((name, i) => name.split(" ")[0] !== weekdays[i])) {
        throw Error("Invalid River Relax weekdays");
      }
      const week = row.children("td").slice(1).toArray().map(node => {
        const clocks = $(node).find("time").toArray().map(mark => $(mark).attr("datetime"));
        if (!clocks.length && /^stängt$/iu.test(normal($(node).text()))) return [];
        const range = clocks?.length === 2 && clocks.every(value => /^\d{2}:\d{2}$/u.test(value))
          ? clockRanges(clocks.join("-")) : null;
        if (range?.length !== 1) throw Error("Unrecognized River Relax regular times");
        return range;
      });
      if (week.length !== 7) throw Error("Incomplete River Relax schedule");
      const special = $("main .info-box h4").filter((_, node) => normal($(node).text()) === label);
      if (special.length > 1) throw Error("Duplicate River Relax special schedule");
      const exceptions = new Map();
      for (const item of special.parent().find(".price-item").toArray()) {
        const name = normal($(item).find(".price-label").text());
        const raw = normal($(item).find(".price-value").text());
        const date = toDate(name);
        if (!date) throw Error("Unrecognized River Relax holiday date");
        if (date < today || date > to) continue;
        const ranges = clockRanges(raw);
        if (!Array.isArray(ranges) || ranges.length > 1 || exceptions.has(date)) throw Error("Unrecognized River Relax holiday time");
        exceptions.set(date, ranges);
      }
      const windows = [];
      for (let date = today; date <= to; date = addDays(date, 1)) {
        if (!inside(date)) continue;
        for (const { start, end } of (exceptions.get(date) ?? week[weekday(date)])) {
          windows.push({ date, start, end, publicLanes: null, activities: [label] });
        }
      }
      return { title, windows };
    });
    for (const { title, windows } of selected) if (windows.length) {
      section.schedules.push({ title, url: relaxHoursUrl, checkedAt: stamp, from: today, to, windows });
    }
  } catch {
    for (const last of previous?.schedules?.filter(item => match(item) && item.to >= today) ?? []) {
      const windows = last.windows?.filter(window => window.date >= today && inside(window.date));
      if (windows?.length) section.schedules.push({ ...last, windows });
    }
  }
}
