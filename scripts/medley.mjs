import { load } from "cheerio";
import { collectSoraPoolTemperatures, hasNamedTemperatureSource, refreshMedleyPoolTemperatures } from "./medley-pool-temperatures.mjs";
import { collectMedleyLanes, solnaMaintenancePool } from "./medley-lanes.mjs";
import { collectFamilyPoolTemperatures } from "./medley-family-temperatures.mjs";
import { collectSkarblacka } from "./skarblacka.mjs";
import { applyAccessibilityGuide } from "./municipal-accessibility.mjs";
import { addLinkedVisitorAmenities, facilityPageText, visitorAmenities, visitorInfoLines } from "./visitor-amenities.mjs";
import { advertisedPreview, minute, normal, parseContact, parsePools, slug, sourceAddress } from "./stockholm.mjs";

const medley = "https://www.medley.se";
export const medleyDirectory = medley + "/vara-anlaggningar/";
const medleySitemap = medley + "/sitemap-0.xml";

function accessibilityLinks(xml) {
  const links = new Map();
  const $ = load(xml, { xml: true });
  for (const node of $("url > loc")) {
    const url = $(node).text().trim();
    const venue = /^https:\/\/www\.medley\.se\/(\w[\w-]*)\/tillg(?:a|ae)nglighetsinformation(?:-[\w-]+)?\/$/u.exec(url)?.[1];
    if (venue && !links.has(venue)) links.set(venue, { title: "Tillgänglighetsinformation", url });
  }
  return links;
}

const municipalSwimming = new Set(["alvsbyns-sportcenter", "balsta-simhall", "orjanshallen", "vattenpalatset-kaskad"]);
const outdoor = new Set(["norskogsbadet", "svedenbadet", "huvudstabadet", "simstadion"]);
const municipalities = {
  jarfallabadet: "Järfälla", "nacka-simhall": "Nacka", nackenbadet: "Nacka",
  "sollentuna-sim-och-sporthall": "Sollentuna", "tyreso-aquarena": "Tyresö", "taby-simhall": "Täby",
  vilundabadet: "Upplands Väsby", norskogsbadet: "Täby", "sora-simhall": "Österåker",
  solskiftesbadet: "Österåker", "solna-simhall": "Solna", svedenbadet: "Solna",
  huvudstabadet: "Solna", "lidingo-simhall": "Lidingö", "myrsjo-badhus": "Nacka",
};
// National directory entries checked for public swimming and municipality.
const nationalMunicipalities = {
  "fjaras-simhall": "Kungsbacka", "kungsbacka-badhus": "Kungsbacka", pingvinen: "Varberg", simstadion: "Varberg",
  hjortensbergsbadet: "Nyköping", "ramdalens-sportcenter": "Oxelösund", munktellbadet: "Eskilstuna", safiren: "Trosa",
  logarangsbadet: "Västerås", tinnerbacksbadet: "Linköping", "ljungsbro-fritidscenter": "Linköping",
  centralbadet: "Norrköping", skarblackabadet: "Norrköping", abybadet: "Norrköping", rasslabadet: "Norrköping",
  harjagersbadet: "Kävlinge", goco: "Mölndal",
};
const weekdays = ["söndag", "måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag"];
const poolFactsPaths = {
  pingvinen: "bad/familjebad/",
  "ramdalens-sportcenter": "bad/familjebad/",
  abybadet: "hyr/",
  rasslabadet: "tillganglighetsinformation-rasslabadet/",
  "ljungsbro-fritidscenter": "bad/",
};
const poolFactsUrl = venue => venue.url + (poolFactsPaths[venue.id] ?? (venue.id === "goco" ? "simning/" : "bad/"));
const groupedTeachingPools = new Map([
  ["taby-simhall", { name: "Multibassänger", evidence: /\btvå varma multibassänger med höj- och sänkbar botten\b/iu }],
  ["kungsbacka-badhus", { name: "Undervisningsbassänger", evidence: /\bde två undervisningsbassängerna\b/iu }],
]);
const nackenbadetMunicipalPage = "https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/";
const nackenbadetProjectFaq = "https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/nya-nackenbadet/faq/";
const poolAccessibility = {
  jarfallabadet: {
    heading: "Till bassängrummet",
    pattern: /Multibassäng 1 som är utrustad med lyftplan för att man via särskild rullstol.*säga till om assistans från personalen.*Även 50 m bassängen har lyftplan\./iu,
    summary: "Multibassäng 1 och 50-metersbassängen har lyftplattformar ner i vattnet. Be personalen om hjälp. Multibassäng 1 nås från flexomklädningsrummet och lyftplattformen används med en särskild rullstol.",
  },
  "lidingo-simhall": {
    heading: "Till bassängrummet",
    pattern: /Direkt via KOMBI, når du Multibassängen som är utrustad med lyftplan för att man via särskild rullstol.*säga till om assistans från personalen/iu,
    summary: "Från kombiomklädningsrummet kommer du till multibassängens lyftplattform. Plattformen används med en särskild rullstol. Be personalen om hjälp.",
  },
  "nacka-simhall": {
    heading: "Bassängerna",
    pattern: /Det finns en mobil lift från bassängkanten ner till bassängen\./iu,
    summary: "En mobil bassänglift går från bassängkanten ner i vattnet.",
  },
  nackenbadet: {
    url: nackenbadetMunicipalPage,
    heading: "Fakta",
    pattern: /Tillgänglighetsanpassad bassänghiss\./iu,
    summary: "Nacka kommun uppger att det finns en bassänglift. Fråga personalen vilken bassäng liften kan användas i.",
  },
  "sollentuna-sim-och-sporthall": {
    heading: "Till bassängrummet",
    pattern: /Vid den stora bassängen och undervisningsbassängen finns det patient hissar.*säga till om assistans från personalen.*om du inte har en egen assistans med dig\./iu,
    summary: "Det finns bassängliftar vid 25-metersbassängen och undervisningsbassängen. Be personalen om hjälp om du kommer utan egen assistans.",
  },
  solskiftesbadet: {
    pattern: /Solskiftesbadet är endast öppet i samband med bokade aktiviteter\..*En lyft finns för att ta sig i och ur bassängerna, samt en stolslyft till stora bassängen\./iu,
    summary: "Badet är öppet vid bokade aktiviteter. Det finns en lift för att komma i och ur bassängerna och en stollift vid 12-metersbassängen.",
  },
  "taby-simhall": {
    heading: "Plan 2 - Bassäng",
    pattern: /Multibassäng 1 och 2 samt stora bassäng är tillgänglighetsanpassade med trappa och hiss ner i bassäng\./iu,
    summary: "50-metersbassängen och multibassäng 1 och 2 har trappor och hiss ner i vattnet. Se bassängernas egna öppettider inför besöket.",
  },
  "tyreso-aquarena": {
    pattern: /Multibassängen är utrustad av en hiss för rullstolsbundna\. Be personal om hjälp för att använda den\./iu,
    summary: "Multibassängen har en bassänglift. Be personalen om hjälp att använda den och se öppettiderna för lek i multibassängen inför besöket.",
  },
  vilundabadet: {
    pattern: /Multibassängen är utrustad med en taklyft för rullstolsburna\..*I familjebadet finns en handikappramp så man kan köra ner med rullstol i bassängen\./iu,
    summary: "Multibassängen har en taklift. I familjebadet finns en ramp ner i vattnet som kan användas med rullstol.",
  },
};
const outdoorSections = {
  hjortensbergsbadet: {
    facilityName: "Hjortensbergsbadet",
    source: "https://www.nykoping.se/uppleva--gora/idrott-motion-och-friluftsliv/badhus-simhall-pool",
    verifySummerSeason: true,
    gym: true,
    pools: [
      { name: "50-metersbassäng", kind: "lap", length: 50 },
      { name: "Hoppbassäng", kind: "diving" },
      { name: "Plaskpool", kind: "leisure" },
    ],
  },
  centralbadet: {
    outdoorOnlyLength: 50,
    verifySummerSeason: true,
    pools: [
      { name: "50-metersbassäng", kind: "lap", length: 50 },
      { name: "Undervisningsbassäng", kind: "teaching", length: 25 },
      { name: "Hoppbassäng", kind: "diving" },
      { name: "Plaskbassäng", kind: "leisure" },
    ],
  },
  logarangsbadet: {
    pools: [
      { name: "Stora bassängen", kind: "leisure", length: 40, temperature: [26, 26] },
      { name: "Mindre bassäng och splashområde", kind: "leisure", temperature: [26, 26] },
    ],
  },
  tinnerbacksbadet: {
    name: "Tinnis utomhusbad",
    parseSeason: tinnisOutdoorHours,
    pools: [
      { name: "50-metersbassäng", kind: "lap", length: 50 },
      { name: "Barnbad", kind: "leisure" },
    ],
  },
};
const simstadion = {
  id: "simstadion",
  municipalSource: "https://varberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus",
  pools: [
    { name: "50-metersbassäng", kind: "lap", length: 50, lanes: 8 },
    { name: "Hoppbassäng", kind: "diving" },
    { name: "Undervisningsbassäng", kind: "teaching" },
    { name: "Plaskbassäng", kind: "leisure" },
  ],
  photo: {
    url: "https://visitvarberg.se/images/18.2cd74b9218f4d69f6a789c82/1706090586512/Simstadion.webp",
    source: "https://visitvarberg.se/uppleva/simstadion",
    caption: "Simstadions utomhusbassänger vid Varbergs fästning",
    publisher: "Visit Varberg",
    cover: true,
  },
};
const outdoorHoursPattern = /^(?:ute(?:bad|bassäng)|utomhus(?:bad|bassäng)|50\s*[-– ]*m(?:eters?)?\b.*utomhus)/iu;
const skarblackaPhoto = {
  url: "https://images.svenskalag.se/ea7f9356-8aab-4239-a23c-802a1bad0551/IMG_5047.jpg?0",
  source: "https://www.svenskalag.se/norrkopingtriathlon/nyheter/2200084/simtraning-i-skarblacka-simhall",
  caption: "Bassängbild från föreningens sida om simträning i Skärblacka",
  publisher: "Norrköping Triathlon",
  cover: true,
};

function rowKind(label, isOutdoor) {
  if (/entré|insläpp|^reception/iu.test(label) && !/simhall/iu.test(label)) return "entry";
  if (/^gym\b/iu.test(label)) return "gym";
  if (/^(?:(?:öppettider\s+)?simhall|(?:öppet|öppettider)(?: för)? allmänhet|bemannade öppettider för simhallen|\d{2}\s*[- ]?m(?:eter[s]?)?[- ]+.*(?:bassäng|motionssim|snabbsim)|(?:stora |lilla |varm|hopp|undervisnings|multi)bassäng|äventyrs|aktivitetsbad|familjebad|kvinnosim|(?:endast )?motions(?:sim|bassäng)|öppet i samband)/iu.test(label)
      || (isOutdoor && !/café|kafé|kiosk/iu.test(label))) return "swim";
}

function timePairs(values) {
  if (values.length % 2 !== 0) return null;
  const intervals = [];
  for (let index = 0; index < values.length; index += 2) {
    const start = minute(values[index]), end = minute(values[index + 1]);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end || end > 1440) return null;
    intervals.push({ start, end });
  }
  return intervals;
}

function isoDate(label, today) {
  const match = label.match(/\((\d{1,2})\s+([A-Za-z]{3})\.?\)/u);
  if (!match) return undefined;
  const months = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const month = months.indexOf(match[2].toLowerCase().replace("may", "maj").replace("oct", "okt")) + 1;
  if (!month) return undefined;
  const year = Number(today.slice(0, 4));
  const suffix = `-${String(month).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  const thisYear = year + suffix;
  const elapsed = Date.parse(today) - Date.parse(thisYear);
  const date = elapsed > 183 * 86_400_000 ? year + 1 + suffix
    : elapsed < -183 * 86_400_000 ? year - 1 + suffix : thisYear;
  const weekday = weekdays.findIndex(day => label.toLowerCase().startsWith(day));
  if (Number(date.slice(8)) !== new Date(date).getUTCDate() ||
      (weekday >= 0 && weekday !== new Date(date).getUTCDay())) return undefined;
  return date;
}

export function medleyHours($, venue, today, checkedAt) {
  const source = { url: venue.url + "oppettider/", checkedAt };
  const amenityHours = new Set();
  const info = new Map($("main h4").toArray().flatMap(header => {
    const nodes = $(header).nextUntil("h4,h3", "p,ul");
    const lines = [...nodes.filter("p").toArray(), ...nodes.find("li").toArray()].map(node => normal($(node).text()));
    return lines.length ? [[normal($(header).text()), lines]] : [];
  }));
  const groups = $("table tbody tr").toArray().flatMap(row => {
    const cells = $(row).children("td").toArray();
    const label = normal($(cells[0]).text());
    const play = /^(?:Lek & Rutschkanor|Lek i (?:25\s*m\s+|multi)bassängen)$/iu.test(label);
    const kind = play || Object.hasOwn(outdoorSections, venue.id) && outdoorHoursPattern.test(label)
      ? "swim" : rowKind(label, venue.environment === "outdoor");
    const amenity = /^(?:café|kafé)$/iu.test(label) ? "cafe"
      : /^hopptorn$/iu.test(label) ? "divingTower" : undefined;
    if ((!kind && !amenity) || cells.length !== 8) return [];
    const restricted = /kvinnosim|bokad aktivitet|endast motionssim från/iu.test(label) || venue.id === "solskiftesbadet";
    const week = cells.slice(1).map(cell => {
      const el = $(cell);
      const values = el.find("time[datetime]").toArray().map(node => $(node).attr("datetime"));
      if (!values.length) return el.find(".closed").length || /stängt/iu.test(el.text()) ? [] : null;
      return timePairs(values)?.map(interval => ({ ...interval, ...(restricted ? { restricted: true } : {}) })) ?? null;
    });
    if (amenity) {
      if (week.some(day => day?.length)) amenityHours.add(amenity);
      return [];
    }
    const poolLength = play ? undefined : label.match(/\b(25|50)[ -]*m(?:eters?)?\b/iu)?.[1];
    const poolKind = poolLength || /motions(?:sim|bassäng)/iu.test(label) ? "lap"
      : /undervisningsbassäng|multibassäng/iu.test(label) ? "teaching"
        : play || /äventyrs|familjebad|aktivitetsbad/iu.test(label) ? "leisure" : undefined;
    const notes = restricted ? [label] : [];
    if (play || venue.id === "tyreso-aquarena" && label === "Simhall") {
      notes.push(...(info.get(label) ?? []).filter(line => /endast öppet för simning|åldersgräns/iu.test(line)));
    }
    const group = { label, kind, week, notes, source,
      ...(poolLength ? { poolLength: Number(poolLength) } : {}), ...(poolKind ? { poolKind } : {}) };
    return kind === "swim" && /\bgym\b/iu.test(label) ? [group, { ...group, kind: "gym" }] : [group];
  });
  // An explicit admission row takes precedence over a longer staffed reception window.
  const explicit = groups.some(group => group.kind === "entry" && /entré|insläpp/iu.test(group.label));
  const hours = groups.filter(group => !explicit || group.kind !== "entry" || /entré|insläpp/iu.test(group.label));
  const exceptions = [];
  const notices = [];
  for (const header of $(".info-box h4").toArray()) {
    const label = normal($(header).text());
    const group = hours.find(entry => entry.label.toLowerCase() === label.toLowerCase());
    if (!group) continue;
    for (const item of $(header).parent().find(".price-item").toArray()) {
      const name = normal($(item).find(".price-label").text());
      const value = normal($(item).find(".price-value").text());
      const date = isoDate(name, today);
      if (!date) continue;
      const times = [...value.matchAll(/\b\d{1,2}:\d{2}\b/gu)].map(match => match[0]);
      const closed = /\bstängt\b/iu.test(value) || !value && /\bstängt\b/iu.test(name);
      const intervals = closed ? [] : times.length ? timePairs(times) : null;
      if (!intervals) continue;
      const restricted = group.notes.includes(group.label);
      if (venue.id === "solna-simhall" && group.label === "Simhall" && closed && solnaMaintenancePool(name)) {
        notices.push({ text: `${name} · ${value}`, url: source.url, from: date, to: date });
        continue;
      }
      const override = { label: group.label, kind: group.kind, from: date, to: date,
        intervals: restricted ? intervals.map(interval => ({ ...interval, restricted: true })) : intervals };
      const prior = exceptions.find(entry => entry.label === group.label && entry.from === date);
      if (prior) {
        if (!prior.unconfirmed && JSON.stringify(prior.intervals) !== JSON.stringify(override.intervals)) {
          delete prior.intervals;
          prior.unconfirmed = true;
          const text = "Motstridiga öppettider. Kontrollera med simhallen.";
          if (!notices.some(notice => notice.from === date && notice.text === text)) {
            notices.push({ text, url: source.url, from: date, to: date });
          }
        }
      } else {
        exceptions.push(override);
        if (!/jul|nyår|trettondag|påsk|midsommar/iu.test(name)) {
          notices.push({ text: `${label}: ${name} · ${value}`, url: source.url, from: date, to: date });
        }
      }
    }
  }
  for (const group of hours) {
    if (group.kind !== "swim") continue;
    const counterpart = hours.find(entry => entry.kind === "gym" && entry.label === group.label);
    if (counterpart) exceptions.push(...exceptions.filter(exception => exception.label === group.label && exception.kind === "swim")
      .map(exception => ({ ...exception, kind: "gym" })));
  }
  return { hours, exceptions, notices, source, cafeHours: amenityHours.has("cafe"),
    divingTowerHours: amenityHours.has("divingTower") };
}

export function medleyRoster(html) {
  const $ = load(html);
  const region = $(".region").filter((_index, item) => normal($(item).find("h4").first().text()) === "Stor-Stockholm");
  const stockholmLinks = new Set(region.find("a[href]").toArray());
  const entries = $(".region a[href]").toArray().flatMap(item => {
    const url = new URL($(item).attr("href"), medley);
    const id = slug(url);
    if (url.origin !== medley || !/^\/[a-z0-9-]+\/?$/u.test(url.pathname)) return [];
    if (municipalSwimming.has(id) || !stockholmLinks.has(item) && !Object.hasOwn(nationalMunicipalities, id)) return [];
    const name = normal($(item).text());
    if (!name) return [];
    return [{ id, name, url: medley + "/" + id + "/",
      environment: outdoor.has(id) ? "outdoor" : "indoor" }];
  });
  if (stockholmLinks.size < 12 || new Set(entries.map(entry => entry.id)).size !== entries.length) throw new Error("Unrecognized Medley directory");
  return entries;
}

function medleyPools($, hours) {
  const text = $("main p, main li").toArray().map(item => normal($(item).text())).filter(line => line && line.length <= 550);
  const candidates = text.flatMap(line => {
    const fragments = [];
    const metric = /(?<![\d.,])(?<![x×]\s*)(\d{1,2})\s*[-– ]*(?:meters?|m)\s*[-– ]*bassäng(?:en)?\b/iu.exec(line);
    if (metric) {
      const after = line.slice(metric.index).split(/(?:,\s+|\boch\s+)(?:en\s+)?(?:undervisnings|barn|multi|varm)\p{L}+/iu)[0];
      fragments.push(`${metric[1]}-metersbassäng. ${after}`);
    }
    const named = /(?:^|\b(?:en|två)\s+)((?:undervisnings|multi|rehab|barn|varm|äventyrs)bassäng\p{L}*|barnpool)\b[^.;]*/giu;
    for (const match of line.matchAll(named)) {
      const label = match[1];
      const specification = match[0].split(/,\s+(?:en|två)|\s+och\s+(?:en|två)|\s+för lek\s/iu)[0];
      fragments.push(`${label.startsWith("multi") || label.startsWith("rehab") ? "Undervisningsbassäng" : label.startsWith("barnpool") ? "Barnbassäng" : label}. ${specification}`);
    }
    return fragments;
  });
  const pools = parsePools(candidates);
  const dimensions = /\b(25|50)\s*[x×]\s*\d+(?:,\d+)?\s*(?:meter|m\b)/iu;
  for (const line of text) {
    const length = Number(line.match(dimensions)?.[1]);
    if (!length) continue;
    if (!pools.some(pool => pool.kind === "lap" && pool.length === length)) pools.push({ name: `${length} m`, length, kind: "lap" });
    const second = line.match(/\bden andra är\s+(\d{1,2})\s*[x×]\s*\d+(?:,\d+)?\s*(?:meter|m\b)/iu);
    if (second && !pools.some(pool => pool.length === Number(second[1]))) {
      pools.push({ name: `Bassäng ${second[1]} m`, length: Number(second[1]) });
    }
  }
  for (const group of hours) {
    if (group.kind !== "swim" || !group.poolLength) continue;
    if (!pools.some(pool => pool.length === group.poolLength)) pools.push({ name: `${group.poolLength} m`, length: group.poolLength, kind: "lap" });
  }
  for (const line of text) {
    const explicit = line.match(/\b(25|50)(?:\s*[-– ]*meters?\s*bassäng|\s*[x×]\s*\d+(?:,\d+)?\s*meter).{0,85}?\b(\d+|fyra|fem|sex|sju|åtta|tio|tolv)\s+(?:sim)?banor/iu);
    if (!explicit) continue;
    const pool = pools.find(pool => pool.length === Number(explicit[1]));
    const counts = { fyra: 4, fem: 5, sex: 6, sju: 7, åtta: 8, tio: 10, tolv: 12 };
    if (pool) {
      const additional = line.match(/och\s+(två|tre|\d+)\s+banor med bassängdjup/iu);
      const extra = additional ? ({ två: 2, tre: 3 }[additional[1].toLowerCase()] ?? Number(additional[1])) : 0;
      pool.lanes = (counts[explicit[2].toLowerCase()] ?? Number(explicit[2])) + extra;
    }
  }
  const merged = new Map();
  for (const pool of pools) {
    const name = pool.name.replace(/^(?:en|två)\s+/iu, "").toLowerCase();
    const key = pool.kind === "lap" && pool.length ? `lap-${pool.length}` : name.replace(/en$/iu, "");
    const prior = merged.get(key);
    if (!prior || !prior.temperature && pool.temperature) merged.set(key, { ...prior, ...pool });
  }
  const unique = [...merged.values()];
  const total = text.join(" ").match(/(?:vi har|på \p{L}+ finns)\s+(\d+|två|tre|fyra|fem)\s+bassänger/iu);
  return { pools: unique, count: total ? ({ två: 2, tre: 3, fyra: 4, fem: 5 }[total[1].toLowerCase()] ?? Number(total[1])) : undefined, text };
}

async function fetchMedleyFacts(venue, url, fetchOfficial) {
  const html = await fetchOfficial(url);
  if ((poolFactsPaths[venue.id] || hasNamedTemperatureSource(venue.id)) && load(html)("link[rel=canonical]").attr("href") !== url) {
    throw new Error("Unexpected Medley pool facts page");
  }
  return html;
}

function measuredPool(name, kind, value, length) {
  const temperature = Number(value?.replace(",", "."));
  return { name, ...(kind && { kind }), ...(length && { length }),
    ...(temperature > 0 && temperature < 45 && { temperature: [temperature, temperature] }) };
}

function localMedleyPools(venue, $, details) {
  if (!poolFactsPaths[venue.id]) return;
  const text = details.text.join(" ");
  const count = details.text.find(line => /^\d+ bassänger$/iu.test(line));
  if (venue.id === "pingvinen") {
    const list = $("main p").filter((_, node) => /^Temperatur i bassängerna$/iu.test(normal($(node).find("strong").first().text()))).first().clone();
    list.find("br").replaceWith("\n");
    const pools = list.text().split("\n").flatMap(line => {
      const row = /^(.*?)\s*:\s*(\d{1,2}(?:[.,]\d+)?)\s*grader$/iu.exec(line.trim());
      if (!row) return [];
      const label = row[1];
      if (label === "50:an" && /\b50-meters\s*bassäng/iu.test(text)) return [measuredPool("50-metersbassäng", "lap", row[2], 50)];
      if (/^Multi\s*\d+$/iu.test(label)) return [measuredPool(label.replace(/^Multi\s*/iu, "Multibassäng "), "teaching", row[2])];
      return [measuredPool(label, /^(?:Plaskbassäng|Aktivitetsbassäng|Varmpool)$/iu.test(label) ? "leisure" : undefined, row[2])];
    });
    if (pools.length) details.pools = pools;
  } else if (venue.id === "ramdalens-sportcenter") {
    const lap = text.match(/en (\d{1,2})-metersbassäng/iu);
    const shared = details.text.find(line => /^Vattentemperatur .*?\(3 pooler\)$/iu.test(line))?.match(/(\d{1,2}(?:[.,]\d+)?)\s*°C/iu)?.[1];
    const cold = text.match(/\bKallpool (\d{1,2}(?:[.,]\d+)?)\s*°C/iu);
    const pools = [];
    if (lap) pools.push(measuredPool(lap[1] + "-metersbassäng", "lap", shared, Number(lap[1])));
    if (/\bundervisningsbassäng\b/iu.test(text)) pools.push(measuredPool("Undervisningsbassäng", "teaching", shared));
    if (/\bplaskbassäng\b/iu.test(text)) pools.push(measuredPool("Plaskbassäng", "leisure", shared));
    if (cold) pools.push(measuredPool("Kallpool", "leisure", cold[1]));
    if (pools.length) details.pools = pools;
  } else if (venue.id === "abybadet") {
    const rehab = text.match(/Vattentemperaturen i rehabbassängen är (?:härliga )?(\d{1,2}(?:[.,]\d+)?) grader/iu);
    if (rehab) details.pools = [measuredPool("Rehabbassäng", "teaching", rehab[1])];
  } else if (venue.id === "rasslabadet") {
    const basin = text.match(/Här finns en (\d{1,2})-metersbassäng/iu);
    if (basin) details.pools = [{ name: basin[1] + "-metersbassäng", length: Number(basin[1]) }];
  } else if (venue.id === "ljungsbro-fritidscenter" && $("link[rel=canonical]").attr("href") === poolFactsUrl(venue)) {
    const inventory = facilityPageText($, "Bassänger");
    const whirlpool = facilityPageText($, "Bubbelpool");
    if (!details.pools.some(pool => pool.kind === "diving") && inventory.some(line => /\ben hoppbassäng[.!]$/iu.test(line))) {
      details.pools.push({ name: "Hoppbassäng", kind: "diving" });
    }
    if (!details.pools.some(pool => /^bubbelpool/iu.test(pool.name)) &&
      whirlpool.some(line => /^I vår Relax har du bland annat tillgång till bubbelpool\./iu.test(line))) {
      details.pools.push({ name: "Bubbelpool", kind: "leisure" });
    }
  }
  if (count && ["pingvinen", "ramdalens-sportcenter"].includes(venue.id)) details.count = Number.parseInt(count);
}

async function solskiftePoolDetails(section, previous, fetchOfficial, trySource, checkedAt) {
  const url = section.website + "oppet-bad/";
  const pools = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if ($("link[rel=canonical]").attr("href") !== url) throw new Error("Unexpected Medley open swim page");
    const text = visitorInfoLines($).find(line => /Vattentemperaturen i bassängen på Solskiftesbadet/iu.test(line)) ?? "";
    const warm = text.match(/Vattentemperaturen i bassängen på Solskiftesbadet är (?:sköna )?(\d{1,2}(?:[.,]\d+)?) grader/iu);
    const tub = text.match(/bubbelpoolen,? som är (?:cirka )?(\d{1,2}(?:[.,]\d+)?) grader/iu);
    return [...(warm ? [measuredPool("Varmbassäng", "teaching", warm[1])] : []),
      ...(tub ? [measuredPool("Bubbelpool", "leisure", tub[1])] : [])];
  });
  if (pools?.length) {
    section.pools = pools;
    section.sources.details = { url, checkedAt };
  } else if (!pools && previous?.sources.details?.url === url) {
    section.pools = previous.pools;
    section.sources.details = previous.sources.details;
  }
}

function photosFor($, source, selector = ".header-content img") {
  return $(selector).toArray().flatMap(item => {
    const raw = $(item).attr("src");
    if (!raw) return [];
    const url = new URL(raw, medley);
    const caption = normal($(item).attr("alt") ?? "").replace(/^null$/iu, "");
    const preview = advertisedPreview($, item, url.origin);
    return url.origin === "https://cdn.medley.se" && /\.(?:png|jpe?g|webp)$/iu.test(url.pathname)
      ? [{ url: url.href, source, caption, publisher: "Medley", ...(preview ? { preview } : {}) }] : [];
  });
}

function medleyPhotos($, facts, venue) {
  const home = photosFor($, venue.url);
  if (venue.id === "skarblackabadet") home.unshift(skarblackaPhoto);
  if (venue.id !== "centralbadet") return [...new Map(home.map(asset => [asset.url, asset])).values()].slice(0, 10);
  const source = poolFactsUrl(venue);
  const pool = photosFor(facts, source);
  const cover = photosFor(facts, source, "main img[src*='ad3e0f68-ec94-45fc-b8c5-df20bba50531__81a73f975d6671f76f8289edeef71503baded9a3']").at(0);
  const assets = new Map();
  for (const asset of [...(cover ? [{ ...cover, cover: true }] : []), ...pool, ...home]) {
    const id = new URL(asset.url).pathname.split("/").at(-1).split(/__|\./u)[0];
    if (!assets.has(id)) assets.set(id, asset);
  }
  return [...assets.values()].slice(0, 10);
}

function winterOutdoorClosure(today, source) {
  // The municipality confirms a summer-only pool. Keep unpublished shoulder-season dates unknown.
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const winterYear = month < 4 ? year - 1 : year;
  return month <= 3 || month >= 11 ? {
    from: winterYear + "-11-01", to: winterYear + 1 + "-03-31",
    text: "Stängt för säsongen", url: source,
  } : undefined;
}

function tinnisOutdoorHours($, today, source) {
  const season = normal($("main h1").first().next("p").text()).match(
    /under (20\d{2}) är Tinnis öppet mellan (\d{1,2}) (\p{L}+) (?:till|och|[–-]) (\d{1,2}) (\p{L}+)/iu,
  );
  if (!season || Number(season[1]) < Number(today.slice(0, 4))) return;
  const year = Number(season[1]);
  const months = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];
  const date = (day, month) => {
    const index = months.indexOf(month.toLowerCase());
    if (index < 0) return;
    const value = new Date(Date.UTC(year, index, Number(day)));
    if (value.getUTCDate() === Number(day)) return value.toISOString().slice(0, 10);
  };
  const from = date(season[2], season[3]), to = date(season[4], season[5]);
  if (!from || !to || from > to) return;
  const dayBefore = new Date(Date.parse(from) - 86_400_000).toISOString().slice(0, 10);
  const dayAfter = new Date(Date.parse(to) + 86_400_000).toISOString().slice(0, 10);
  const closure = today < from ? { from: today, to: dayBefore, text: "Stängt för säsongen", url: source.url }
    : today > to ? { from: dayAfter, to: `${year}-12-31`, text: "Stängt för säsongen", url: source.url } : undefined;
  const heading = $("main h3").filter((_, node) => normal($(node).text()) === "Öppettider").first();
  const lines = heading.next("p").html()?.split(/<br\s*\/?>/iu) ?? [];
  const days = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
  const week = Array(7).fill(null);
  let childStart;
  for (const line of lines.map(normal)) {
    const child = line.match(/^Barndelen öppnar (\d{1,2}[.:]\d{2}) alla dagar och stänger samma tid/iu);
    if (child) childStart = minute(child[1].replace(".", ":"));
    const match = line.match(/^(\p{L}+(?:\/\p{L}+)?)\s*[-–]\s*(\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})$/iu);
    if (!match) continue;
    const interval = timePairs(match.slice(2).map(value => value.replace(".", ":")));
    const label = match[1].toLowerCase();
    const day = days.indexOf(label);
    if (day >= 0) week[day] = interval;
    if (label === "lör/sön") week[5] = week[6] = interval;
  }
  if (week.some(value => value === null)) return { hours: [], closure };
  const hours = [{ label: "50-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 50,
    week, notes: [], source, validFrom: from, validTo: to }];
  if (Number.isFinite(childStart) && week.every(([interval]) => childStart >= interval.start && childStart < interval.end)) {
    hours.push({ label: "Barnbad", kind: "swim", poolKind: "leisure", notes: [], source, validFrom: from, validTo: to,
      week: week.map(([{ end }]) => [{ start: childStart, end }]) });
  }
  return { hours, closure };
}

function usableSwimWeek(group) {
  return group.kind === "swim" && group.week.length === 7
    && (group.week.some(day => day?.length) || group.week.every(Array.isArray));
}

function medleyOutdoorSection(section, config, opening, outdoorHtml, prior, today, checkedAt) {
  const website = section.website + "utomhusbad/";
  const page = outdoorHtml ? load(outdoorHtml) : null;
  const photos = page ? photosFor(page, website, "main img") : prior?.photos ?? [];
  const pageSource = { url: website, checkedAt };
  const lines = page ? visitorInfoLines(page) : [];
  const amenities = page ? visitorAmenities(lines) : prior?.amenities;
  const officialPage = page?.("link[rel=canonical]").attr("href") === website;
  if (officialPage && lines.some(line => /^\d{1,2}\s*[-–]\s*\d{1,2} meters hopptorn$/iu.test(line))) {
    amenities.divingTower = { available: true, source: pageSource };
  }
  const seasonal = page && config.parseSeason?.(page, today, pageSource);
  const published = seasonal && (seasonal.closure || seasonal.hours.some(usableSwimWeek)) ? seasonal : undefined;
  const regular = opening.hours.filter(group => usableSwimWeek(group) && outdoorHoursPattern.test(group.label));
  const hasPriorHours = Boolean(prior?.sources.hours?.checkedAt);
  const summerConfirmed = config.verifySummerSeason
    ? officialPage && lines.includes("Härliga utomhusbad i sommar") : page && !hasPriorHours;
  const winterClosure = !published && !regular.length && summerConfirmed
    ? winterOutdoorClosure(today, website) : undefined;
  const retained = !published && !regular.length && !winterClosure && hasPriorHours ? prior : undefined;
  const hours = published?.hours ?? retained?.hours ?? regular;
  const closure = published?.closure ?? winterClosure ?? retained?.closure;
  const hoursSource = published || winterClosure ? pageSource : retained?.sources.hours ??
    (regular.length ? opening.source : { url: website, checkedAt: "" });
  return {
    id: section.id + "-utomhusbad", name: config.name ?? "Utomhusbadet", environment: "outdoor",
    address: section.address, website, contact: section.contact, location: section.location, district: section.district,
    hours, closure,
    exceptions: retained?.exceptions ?? opening.exceptions.filter(exception => outdoorHoursPattern.test(exception.label)),
    notices: retained?.notices ?? opening.notices.filter(notice => outdoorHoursPattern.test(notice.text)),
    holidays: [],
    pools: config.pools,
    poolCount: config.pools.length,
    amenities: { ...amenities,
      sauna: { available: null }, hotTub: { available: null }, gym: { available: config.gym ?? null }, classes: { available: null } },
    booking: [], schedules: [],
    photos: [...new Map(photos.map(photo => [photo.url, photo])).values()].slice(0, 10),
    visit: {
      notes: ["Utomhusbadet är öppet under sommarsäsongen."],
      links: config.source ? [{ title: "Om badet hos Nyköpings kommun", url: config.source }] : [],
    },
    sources: { ...section.sources, hours: hoursSource, facts: page ? { url: website, checkedAt }
      : prior?.sources.facts ?? { url: config.source ?? website, checkedAt: "" } },
  };
}

const facilityFeatures = new Map([
  ["Bastu", ["sauna", /^(?:(\d{1,2}) )?bastu(?:r)?$/iu]],
  ["Bubbelpool", ["hotTub", /^(?:(\d{1,2}) )?bubbelpool(?:er|ar)?$/iu]],
  ["Café", ["cafe", /^Café$/u]], ["Gym", ["gym", /^Gym$/u]],
  ["Vattenträning", ["classes", /^Vattenträning$/u]], ["Gruppträning", ["classes", /^Gruppträning$/u]],
  ["Relax", ["relaxArea", /^Relax$/u]],
]);

const temporarilyUnavailable = /^(bastun|bastur|bubbelpoolen|caféet|gymmet|relaxavdelningen|gruppträningen|vattenträningen) (?:är )?(?:tillfälligt stäng[td]|stäng[td] tills vidare|ur funktion)(?:[.!]|$)/iu;
const featureNames = { bastun: "sauna", bastur: "sauna", bubbelpoolen: "hotTub", caféet: "cafe",
  gymmet: "gym", relaxavdelningen: "relaxArea", gruppträningen: "classes", vattenträningen: "classes" };

function collectFacilityFeatures(section, $, checkedAt, lines) {
  if ($("link[rel=canonical]").attr("href") !== section.website) return;
  const source = { url: section.website, checkedAt };
  const closed = new Set(lines.map(line => temporarilyUnavailable.exec(line)?.[1]?.toLowerCase()).filter(Boolean).map(name => featureNames[name]));
  for (const node of $(".header-v2-facility-hero .feature-list li span[title]")) {
    const feature = facilityFeatures.get($(node).attr("title"));
    if (!feature) continue;
    const [key, pattern] = feature;
    const match = pattern.exec(normal($(node).text()));
    if (!match || closed.has(key) || section.amenities[key]?.available === false) continue;
    const count = Number(match[1]);
    const current = section.amenities[key];
    if (current?.available && (current.count !== undefined || !count)) continue;
    section.amenities[key] = { available: true, ...(count && { count }), source };
    section.sources.amenities = source;
  }
}

export function parseMedley(venue, home, opening, swimming, today, checkedAt, contactHtml, outdoorHtml, priorOutdoor) {
  const $ = load(home), hoursPage = load(opening);
  const factsPage = load(swimming ?? "");
  const jsonLd = $("script[type='application/ld+json']").toArray().flatMap(element => {
    try { return [JSON.parse($(element).text())]; } catch { return []; }
  }).find(item => item.geo && item.address);
  if (!jsonLd || !Number.isFinite(Number(jsonLd.geo.latitude)) || !Number.isFinite(Number(jsonLd.geo.longitude))) {
    throw new Error("Medley venue address or map pin missing");
  }
  const openingData = medleyHours(hoursPage, venue, today, checkedAt);
  const outdoorConfig = outdoorSections[venue.id];
  const name = outdoorConfig?.facilityName ?? venue.name;
  const { hours, exceptions, notices, source } = outdoorConfig ? {
    hours: openingData.hours.filter(group => !outdoorHoursPattern.test(group.label)),
    exceptions: openingData.exceptions.filter(exception => !outdoorHoursPattern.test(exception.label)),
    notices: openingData.notices.filter(notice => !outdoorHoursPattern.test(notice.text)),
    source: openingData.source,
  } : openingData;
  const upcomingHeading = $("main h1, main h2").toArray().map(element => normal($(element).text())).find(text => /snart öppnar/iu.test(text));
  const hasSwim = hours.some(usableSwimWeek);
  const isSimstadion = venue.id === simstadion.id;
  const offSeason = isSimstadion && !hasSwim ? winterOutdoorClosure(today, simstadion.municipalSource) : undefined;
  const upcoming = venue.id === "myrsjo-badhus" && !hasSwim && Boolean(upcomingHeading);
  if (upcoming) notices.push({ text: upcomingHeading, url: venue.url });
  if (venue.id === "solskiftesbadet") {
    const bookingText = factsPage("main p").toArray().map(item => normal(factsPage(item).text())).find(line => /öppet i samband med bokade aktiviteter/iu.test(line));
    if (bookingText) notices.push({ text: bookingText, url: poolFactsUrl(venue) });
  }
  if (!hasSwim && !upcoming && !offSeason) throw new Error("Medley swimming hours missing");
  const details = medleyPools(factsPage, hours);
  localMedleyPools(venue, factsPage, details);
  refreshMedleyPoolTemperatures(venue, factsPage, details);
  const groupedTeaching = groupedTeachingPools.get(venue.id);
  if (groupedTeaching && factsPage("link[rel=canonical]").attr("href") === poolFactsUrl(venue)
    && details.text.some(line => groupedTeaching.evidence.test(line))) {
    const group = { name: groupedTeaching.name, kind: "teaching", quantity: 2 };
    const teaching = details.pools.find(pool => /^(?:undervisnings|multi)bassäng/iu.test(pool.name));
    if (teaching) Object.assign(teaching, group);
    else details.pools.push(group);
  }
  const venueText = normal(details.text.join(" "));
  const sauna = venueText.match(/\b(\d+|två|tre)\s+(?:härliga\s+)?bastur\b/iu);
  const saunaCount = sauna ? ({ två: 2, tre: 3 }[sauna[1].toLowerCase()] ?? Number(sauna[1]))
    : /1 familjebastu och separata dam- och herrbastur/iu.test(venueText) ? 3 : undefined;
  const has = (pattern, count) => ({ available: pattern.test(venueText) ? true : null, ...(count !== undefined ? { count } : {}) });
  const amenities = {
    ...visitorAmenities([...details.text, ...visitorInfoLines($), ...visitorInfoLines(factsPage)]),
    ...(openingData.cafeHours && { cafe: { available: true } }),
    sauna: has(/\b(?:ång|familje|herr|dam)?bastu(?:n|r)?\b/iu, saunaCount),
    // The family-page introduction can list features absent from the detailed inventory.
    hotTub: poolFactsPaths[venue.id] === "bad/familjebad/"
      ? { available: factsPage("main .fact-box li").toArray().some(node =>
        /^(?:\d+ )?(?:bubbelpool(?:er|ar)?|jacuzzi)(?: \d+(?:[,.]\d+)?\s*(?:°\s*C|grader))?$/iu.test(normal(factsPage(node).text()))) ? true : null }
      : has(/\bbubbelpool(?:ar|en)?\b|\bjacuzzi\b/iu),
    gym: hours.some(group => group.kind === "gym") ? { available: true } : { available: null },
    classes: has(/\b(?:vattenträning|gruppträning)\b/iu),
  };
  if (!amenities.hotTub.available && factsPage("main h3").toArray().some(node =>
    /^Bubbelpool$/iu.test(normal(factsPage(node).text())) && /bubblor i vår värmebassäng/iu.test(factsPage(node).next().text()))) {
    amenities.hotTub = { available: true };
  }
  const links = $("a[href]").toArray().flatMap(element => {
    const href = $(element).attr("href");
    const url = new URL(href, medley);
    const title = normal($(element).text());
    if (!title || !/^https:$/u.test(url.protocol)) return [];
    return [{ title, url: url.href }];
  });
  const directorySource = { url: medleyDirectory, checkedAt };
  const booking = [...new Map(links.filter(link => /^boka (?:pass|kurs)|^inför ditt besök|^simskolor$/iu.test(link.title)).map(link => [link.url, link])).values()].slice(0, 5);
  const schedules = links.some(link => link.url === venue.url + "bassangschema/")
    ? [{ title: "Bassängschema", url: venue.url + "bassangschema/" }] : [];
  const visit = { notes: [...new Set(details.text.filter(line => line.length < 240 &&
    /bassänglift|hänglås|stegfri|rullstol|barn under|i sällskap|åldersgräns|flexomkläd/iu.test(line)))].slice(0, 6),
    links: [...new Map(links.filter(link => /^(?:priser|hitta hit(?:\/kontakt)?|trivselregler|inför ditt besök)$/iu.test(link.title))
      .filter(link => new URL(link.url).pathname.startsWith("/" + venue.id + "/")).map(link => [link.url, link])).values()].slice(0, 5),
  };
  const id = "medley-" + venue.id;
  const district = normal(jsonLd.address.addressLocality ?? "").replace(/,\s*Sverige$/iu, "");
  const officialContact = contactHtml ? load(contactHtml) : null;
  const contact = officialContact ? parseContact(officialContact, officialContact("main"), venue.url + "hitta-hit/", jsonLd.sameAs)
    : parseContact($, $("main"), venue.url, jsonLd.sameAs);
  const section = {
    id, name, environment: venue.environment, address: sourceAddress(jsonLd.address.streetAddress), website: venue.url, contact,
    location: [Number(jsonLd.geo.latitude), Number(jsonLd.geo.longitude)], district,
    hours, exceptions, notices, holidays: [], amenities,
    pools: isSimstadion ? simstadion.pools : outdoorConfig?.outdoorOnlyLength
      ? details.pools.filter(pool => pool.length !== outdoorConfig.outdoorOnlyLength) : details.pools,
    poolCount: isSimstadion ? simstadion.pools.length : details.count,
    ...(offSeason ? { closure: offSeason } : {}),
    photos: isSimstadion ? [simstadion.photo] : medleyPhotos($, factsPage, venue), booking, schedules, visit,
    sources: { hours: source, facts: { url: swimming ? poolFactsUrl(venue) : venue.url, checkedAt }, directory: directorySource },
  };
  if (!upcoming) {
    const facilityLines = [...visitorInfoLines($), ...visitorInfoLines(hoursPage), ...details.text];
    collectFacilityFeatures(section, $, checkedAt, facilityLines);
    if (venue.id === "jarfallabadet" && factsPage("link[rel=canonical]").attr("href") === poolFactsUrl(venue)
      && !facilityLines.some(line => temporarilyUnavailable.exec(line)?.[1]?.toLowerCase() === "relaxavdelningen")) {
      const url = venue.url + "relax/boka-aufguss/";
      const listed = factsPage("main a[href]").toArray().some(node =>
        [url, new URL(url).pathname].includes(factsPage(node).attr("href")) && normal(factsPage(node).text()) === "Boka aufguss");
      if (listed) {
        section.amenities.relaxArea = { available: true, source: section.sources.facts };
        section.visit.links.push({ title: "Boka aufguss", url });
      }
    }
    const towerTimetable = openingData.divingTowerHours && hoursPage("link[rel=canonical]").attr("href") === source.url;
    if (towerTimetable ||
        hoursPage("p").toArray().some(node => /\(\d+:ans hopptorn öppet\)/iu.test(normal(hoursPage(node).text())))) {
      section.amenities.divingTower = { available: true, source };
    }
    if (towerTimetable) section.visit.links.push({ title: "Hopptornets öppettider", url: source.url });
    if (venue.id === "sollentuna-sim-och-sporthall" && details.text.some(line => /^Kom och hoppa på vår svikt \(3 m\)\.$/iu.test(line))) {
      section.visit.notes.push("Vid familjebadet finns en svikt på 3 meter.");
    }
  }
  const sections = outdoorConfig ? [section, medleyOutdoorSection(section, outdoorConfig, openingData, outdoorHtml, priorOutdoor, today, checkedAt)]
    : [section];
  return { id, name, sections, directory: medleyDirectory,
    operator: "Medley", municipality: municipalities[venue.id] ?? nationalMunicipalities[venue.id] ?? district,
    ...(upcoming ? { upcoming: true } : {}) };
}

function retainPoolPageAmenities(section, prior) {
  const merged = { ...section.amenities };
  for (const [key, value] of Object.entries(prior.amenities)) {
    if ([section.website, section.sources.hours.url, nackenbadetMunicipalPage, nackenbadetProjectFaq].includes(value.source?.url)) continue;
    // The failed pool page can still supply an independent count or confirmation from the last successful refresh.
    if (!merged[key]?.available || (value.count !== undefined && merged[key].count === undefined)) merged[key] = value;
  }
  return merged;
}

async function collectNackenbadetSauna(section, prior, fetchOfficial, trySource, checkedAt) {
  const url = nackenbadetMunicipalPage;
  const current = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url || normal(page("main h1").text()) !== "Näckenbadet") {
      throw new Error("Unrecognized Näckenbadet municipal page");
    }
    return visitorInfoLines(page).some(line =>
      /^Bastu finns i både damernas och herrarnas omklädningsrum\.?$/iu.test(line) ||
      /\bDet finns (?:även )?separat dam- och herrbastu\b/iu.test(line));
  });
  if (current) section.amenities.sauna = { available: true, count: 2, source: { url, checkedAt } };
  else if (current === undefined && prior?.amenities.sauna?.source?.url === url) {
    section.amenities.sauna = prior.amenities.sauna;
  }
}

async function collectNackenbadetDivingTower(section, prior, fetchOfficial, trySource, checkedAt) {
  if (section.amenities.divingTower?.available) return;
  const url = nackenbadetProjectFaq;
  const absent = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url) throw new Error("Unrecognized Näckenbadet project FAQ");
    const question = page("main h2").filter((_, node) => /^Kommer det finnas ett hopptorn\?$/iu.test(normal(page(node).text())));
    return question.length === 1 && /^Nej\.$/iu.test(normal(question.next("p").text()));
  });
  if (absent) section.amenities.divingTower = { available: false, source: { url, checkedAt } };
  else if (absent === undefined && prior?.amenities.divingTower?.source?.url === url) {
    section.amenities.divingTower = prior.amenities.divingTower;
  }
}

async function collectSvedenbadetAccessibility(section, prior, fetchOfficial, trySource, checkedAt) {
  const url = medley + "/svedenbadet/infor-besoket/";
  const guide = await trySource(url, async () => {
    const lines = facilityPageText(load(await fetchOfficial(url)), "Tillgänglighetsinformation");
    const confirmed = [
      /^RWC finns för dam o herr\.?$/iu,
      /^Ramp ner till badanläggningen finns\.?$/iu,
      /^Trappa ner i stora bassängen\.?$/iu,
      /^Stenplattor runt bassängområdet vilket medför tillgänglighet för rullstol\.?$/iu,
    ].every(pattern => lines.some(line => pattern.test(line)));
    return { description: confirmed ? "En ramp leder ner till anläggningen. Rullstol kan användas på stenplattorna runt bassängerna. Tillgänglig toalett finns på dam- och herrsidan. En trappa leder ner i stora bassängen." : "" };
  });
  applyAccessibilityGuide(section, prior, url, checkedAt, guide);
}

async function collectMyrsjoOpening(section, today, fetchOfficial, trySource) {
  const to = "2027-02-28";
  if (today > to) return;
  const url = section.website + "vinterkampanj/";
  const announced = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url) return false;
    const lines = page("main p").toArray().map(node => normal(page(node).text()));
    return lines.some(line => /\bMyrsjö badhus öppnar i februari\./iu.test(line))
      && lines.some(line => /^Erbjudandet gäller 27 november 2026 till 1 februari 2027\.?$/iu.test(line));
  });
  const notice = section.notices.find(item => item.url === section.website && /^snart öppnar/iu.test(item.text));
  if (announced && notice) Object.assign(notice, {
    text: "Medley planerar att öppna Myrsjö badhus i februari 2027.",
    url,
    to,
  });
}

async function collectMedleyPoolAccessibility(venue, section, prior, sourceUrl, fetchOfficial, trySource, checkedAt) {
  const { url = sourceUrl, heading, pattern, summary } = poolAccessibility[venue.id];
  if (!url) return;
  const guide = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url) throw new Error("Unrecognized accessibility page");
    const lines = heading ? facilityPageText(page, heading) : visitorInfoLines(page);
    return { description: pattern.test(lines.join(" ")) ? summary : "" };
  });
  applyAccessibilityGuide(section, prior, url, checkedAt, guide);
}

export async function importMedley(fetchOfficial, trySource, previous, stamp, today) {
  const old = new Map((previous?.facilities ?? []).filter(facility => facility.operator === "Medley" && !municipalSwimming.has(facility.id.replace(/^medley-/u, ""))).map(facility => [facility.id, facility]));
  const [roster, sitemap] = await Promise.all([
    trySource(medleyDirectory, async () => medleyRoster(await fetchOfficial(medleyDirectory))),
    trySource(medleySitemap, () => fetchOfficial(medleySitemap)),
  ]);
  if (!roster) return { venues: [...old.values()], source: previous?.directories.find(item => item.url === medleyDirectory) };
  const officialLinks = sitemap ? accessibilityLinks(sitemap) : new Map();
  const venues = [];
  for (let index = 0; index < roster.length; index += 4) {
    const batch = await Promise.all(roster.slice(index, index + 4).map(async venue => {
      const prior = old.get("medley-" + venue.id);
      const result = await trySource(venue.url, async () => {
        const factsUrl = poolFactsUrl(venue);
        const outdoorUrl = venue.url + "utomhusbad/";
        const [home, hours, facts, contact, outdoorFacts] = await Promise.all([
          fetchOfficial(venue.url), fetchOfficial(venue.url + "oppettider/"),
          trySource(factsUrl, () => fetchMedleyFacts(venue, factsUrl, fetchOfficial)),
          trySource(venue.url + "hitta-hit/", () => fetchOfficial(venue.url + "hitta-hit/")),
          Object.hasOwn(outdoorSections, venue.id) ? trySource(outdoorUrl, () => fetchOfficial(outdoorUrl)) : undefined,
        ]);
        const updated = parseMedley(venue, home, hours, facts, today, stamp, contact, outdoorFacts, prior?.sections[1]);
        updated.sections[0].address ??= prior?.sections[0].address;
        if (!contact && prior?.sections[0].contact) updated.sections[0].contact ??= prior.sections[0].contact;
        if (!facts && prior && (!poolFactsPaths[venue.id] && venue.id !== "skarblackabadet" || prior.sections[0].sources.facts.url === factsUrl)) Object.assign(updated.sections[0], {
          pools: outdoorSections[venue.id]?.outdoorOnlyLength
            ? prior.sections[0].pools.filter(pool => pool.length !== outdoorSections[venue.id].outdoorOnlyLength) : prior.sections[0].pools,
          poolCount: prior.sections[0].poolCount,
          amenities: retainPoolPageAmenities(updated.sections[0], prior.sections[0]),
          ...(venue.id === "centralbadet" && prior.sections[0].photos?.length ? { photos: prior.sections[0].photos } : {}),
          sources: { ...updated.sections[0].sources, facts: prior.sections[0].sources.facts },
        });
        if (venue.id === "nackenbadet") await Promise.all([
          collectNackenbadetSauna(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp),
          collectNackenbadetDivingTower(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp),
        ]);
        if (venue.id === "myrsjo-badhus" && updated.upcoming) {
          await collectMyrsjoOpening(updated.sections[0], today, fetchOfficial, trySource);
        }
        if (venue.id === "svedenbadet") await collectSvedenbadetAccessibility(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        if (venue.id === "solskiftesbadet") await solskiftePoolDetails(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        if (venue.id === "skarblackabadet") await collectSkarblacka(updated.sections[0], prior?.sections[0], home, fetchOfficial, trySource, stamp);
        await collectMedleyLanes(updated.sections[0], prior?.sections[0], home, fetchOfficial, trySource, stamp, today);
        await collectFamilyPoolTemperatures(venue, updated.sections[0], prior?.sections[0], facts, fetchOfficial, trySource, stamp);
        if (venue.id === "sora-simhall") await collectSoraPoolTemperatures(venue, updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        const access = officialLinks.get(venue.id);
        await addLinkedVisitorAmenities(updated.sections[0], home, venue.url, prior?.sections[0], fetchOfficial, trySource,
          access ? [access] : sitemap ? [] : prior?.sections[0].visit?.links ?? []);
        if (Object.hasOwn(poolAccessibility, venue.id)) {
          const accessUrl = access?.url ?? (sitemap ? undefined : prior?.sections[0].amenities.accessible?.source?.url);
          await collectMedleyPoolAccessibility(venue, updated.sections[0], prior?.sections[0], accessUrl, fetchOfficial, trySource, stamp);
        }
        return updated;
      });
      return result ?? prior;
    }));
    venues.push(...batch.filter(Boolean));
  }
  const ids = new Set(venues.map(venue => venue.id));
  for (const prior of old.values()) {
    if (!ids.has(prior.id)) venues.push(prior);
  }
  return { venues, source: { url: medleyDirectory, checkedAt: stamp } };
}
