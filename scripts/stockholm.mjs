import { load } from "cheerio";
import proj4 from "proj4";
import { extractText } from "unpdf";
import { addDays, hoursFor, weekday } from "../src/availability.ts";
import { facilityPageText, visitorAmenities, visitorInfoLines } from "./visitor-amenities.mjs";

export const city = "https://motionera.stockholm";
export const indoorDirectory = city + "/trana-gymma-simma/simhallarna/";
export const outdoorDirectory = city + "/hitta-utomhusbassang/";
export const outdoorStatus = "https://sites.google.com/view/statusutomhusbassanger/startsida";
export const indoorStatus = "https://sites.google.com/view/statussimhallarna/";
export const summerWaterConfidence = city + "/trana-gymma-simma/simskola/ova-vattenvana-i-sommar/";
const supportAdmissionSource = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/idrottsnamnden/mote-2025-12-16/agenda/delegationsbeslut-avseende-allmanna-villkorpdf?downloadMode=open#page=2";
const supportAdmissionNote = "Ledsagare och personliga assistenter i tjänst går in gratis mot arbetslegitimation eller intyg. De betalar entré för eget bad, träning, dusch eller bastu.";
const supportAdmissionVenues = new Set([
  "akeshovs-simhall", "skarholmens-simhall", "vastertorps-simhall", "sandsborgsbadet", "tensta-simhall",
  "beckomberga-simhall", "eriksdalsbadet", "forsgrenska-badet", "gih-badet",
]);
const vallingbyProject = "https://vaxer.stockholm/projekt/vallingby/renovering-av-vallingby-sim--och-idrottshall/";
const vallingbyDecision = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/kommunfullmaktige/mote-2024-09-23/agenda/r2r5-utl-upprustning-och-ombyggnad-av-vallingby-sim-och-idrottshallpdf?downloadMode=open#page=9";
const alvsjobadetProject = "https://vaxer.stockholm/projekt/bandhagen/alvsjobadet-renoveras/";
const alvsjobadetPoolBuilder = "https://www.berndorf-baederbau.com/en/referenzen/2586";
const nytorpsbadetDecision = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2026-03-24/agenda/signerad-renovering-av-vattenrening-och-bassang-nytorpsbadet-del-av-hammarbyhojden-11-genomforandebeslutpdf?downloadMode=open#page=5";
const nytorpsbadetPark = "https://parker.stockholm/parker/nytorps-garde/";
const renovationProjects = { "vallingby-simhall": vallingbyProject, alvsjobadet: alvsjobadetProject };
const alvsjobadetPlannedAccess = "Efter renoveringen planerar staden flexomklädningsrum och taktila ledstråk. När badet öppnar igen ska det ha entréavgift.";
const alvsjobadetSeasonClosure = /^Badet renoveras och är stängt (?:under säsongen )?(20\d{2})\.$/iu;
const jarvabadetCompletionReport = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2020-10-20/agenda/godkand-r-1-utomhusbad-pa-jarvafaltet-slutredovisningpdf-85165?downloadMode=open#page=4";
const jarvabadetMainPoolReport = jarvabadetCompletionReport.replace("#page=4", "#page=3");
const jarvabadetAccessibilityReport = jarvabadetCompletionReport.replace("#page=4", "#page=6");
const jarvabadetArchitect = "https://www.aix.se/2020/05/jarvabadet-star-klart/";
const jarvabadetLapPhoto = "https://motionera.stockholm/optimized/serviceunitspage/filer/hitta/6187e272-9fc9-48a3-975f-9f5e7a9ef362.jpeg";
const nalstabadetLapPhoto = "/siteassets/motionera-simma-och-trana/simhallar/nalstabadet/nalstabadet.jpg";
const vanadisbadetPoolBuilder = "https://www.mynewsdesk.com/se/arcona/pressreleases/arcona-rustar-upp-vanadisbadet-970259";
const eriksdalVenue = "https://foretagsservice.stockholm/hitta-plats-lokal-och-anlaggning-for-evenemang/evenemangsanlaggning/eriksdalsbadet/";
const eriksdalMaintenance = city + "/trana-gymma-simma/eriksdalsbadet/fragor-och-svar-om-eriksdalsbadets-renovering/";
const eriksdalDivingEquipmentLink = {
  title: "Utrustning för simhopp enligt Svensk Simidrott",
  url: "https://www.swiss-aquatics.ch/wp-content/uploads/2026/03/9-Nations-Youth-Diving-Meet-2026-Information-Bulletin-2.pdf#page=2",
};
const eriksdalDivingEquipmentNote =
  "Svensk Simidrott anger fyra sviktar på 1 meter, tre sviktar på 3 meter och plattformar på 3, 5, 7,5 och 10 meter.";
// The City and WWF report names the year-round cafés and reproduces their leases on page 31.
const cityCafeReport = "https://www.wwf.se/app/uploads/2026/05/kioskvaltaren-final.pdf#page=31";
const cityCafeReviewedAt = "2026-12-03T19:28:03Z";
const cityCafes = { "akeshovs-simhall": "Café Mirbaz", "farsta-simhall": "Farstabaren" };
// The kiosks at these two pools have been verified as food service. The venue pages confirm the kiosks remain present.
const outdoorRefreshmentKiosks = new Set(["kampementsbadet", "vanadisbadet"]);
// City property records identify the saunas. Bruce Studios lists each sauna with single-visit admission.
const citySaunasReviewedAt = "2026-12-03T19:45:30Z";
const citySaunas = {
  sandsborgsbadet: "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2025-10-21/agenda/bilaga-2-utredning-konstruktion-sandsborgsbadetpdf?downloadMode=open#page=27",
  "skarholmens-simhall": "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2026-02-17/agenda/godkand-r-1-verksamhetsberattelse-2025-for-fastighetsnamndenpdf?downloadMode=open#page=69",
};
const hogdalenPoolBuilder = "https://peab.se/projekt/hogdalens-simhall-stockholm/";
const hogdalenGymProject = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2026-10-20/agenda/signerad-verksamhetsanpassning-i-hogdalens-sim-och-idrottshall-del-av-orby-41-inriktningsbeslutpdf-50268?downloadMode=open";
const publicDivingHours = /^Allmänheten har tillgång till simhoppsbassängen på /iu;
const publicDivingRestrictions = /^(?:Vid tävling utgår allmänhetens tid\.|Simhoppsbassängen har stängt för allmänheten under sommarperioden )/iu;
const namedIndoorPool = /^(?:Tävlingsbassängen 25|Simbassängen 50|Undervisningsbassängen 17) meter$/u;
const indoorPoolDepth = /^(?:(?:Bassängen|Undervisningssimbassängen) har justerbart djup, i regel |Djup |När det är vattengymnastik har bassängen normalt sett ett djup av )\d/iu;
const cityFacilityInventory = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/idrottsnamnden/mote-2026-04-21/agenda/bilaga-4-behov-av-och-planerade-idrottsanlaggningar-2026-2045pdf?downloadMode=open";
const kampementsbadetInventory = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/kommunfullmaktige/mote-2026-06-15/agenda/r2r7-utl-renovering-och-utveckling-av-kampementsbadet-norra-djurgarden-11-reviderat-inriktningsbeslutpdf?downloadMode=open#page=7";
const kampementsbadetReportTitle = /Reviderat inriktningsbeslut för projekt Renovering och utveckling av Kampementsbadet/iu;
const outdoorAccessReports = new Map([
  ["kampementsbadet", {
    url: kampementsbadetInventory,
    page: 7,
    title: kampementsbadetReportTitle,
    passage: /badet anpassas för att möta dagens tillgänglighets(?:[- ]\s*)?krav\./iu,
    note: "Tillgänglighet – Stadens rapport från 2026 anger att badet behöver anpassas för att uppfylla dagens tillgänglighetskrav.",
  }],
  ["vanadisbadet", {
    url: "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/idrottsnamnden/mote-2025-10-20/agenda/projektdirektiv-vanadisbadet2226501-0pdf?downloadMode=open#page=8",
    page: 8,
    title: /Projektdirektiv Vanadisbadet [–-] Utredning, renovering och utveckling/iu,
    passage: /Tillgänglighet Anläggningen har stora tillgänglighets?brister, bland annat avseende entréangöring och inne i byggnaden\./iu,
    note: "Tillgänglighet – Stadens utredning från 2025 beskriver stora brister vid angöringen till entrén och inne i byggnaden.",
  }],
]);
// Counts come from municipal facility inventories or full-basin photographs of fixed lane markings.
const cityLapLanes = {
  "akeshovs-simhall": { page: 23, count: 6, pools: 2 },
  "beckomberga-simhall": { page: 22, count: 4, pools: 1 },
  "eriksdalsbadets-utomhusbassanger": {
    url: "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2024-04-23/agenda/signerad-upprustning-och-ombyggnation-av-eriksdalsbadet-reviderat-inriktningsbeslutpdf?downloadMode=open#page=4",
    length: 50, count: 8, pools: 1, checkedAt: "2026-12-03T22:12:56Z",
  },
  "farsta-simhall": { page: 48, count: 6, pools: 1 },
  "forsgrenska-badet": { page: 36, count: 6, pools: 1 },
  "gih-badet": { page: 33, count: 6, pools: 1 },
  husbybadet: { page: 14, count: 6, pools: 1 },
  kampementsbadet: { url: kampementsbadetInventory, count: 5, pools: 1 },
  sandsborgsbadet: { page: 40, count: 5, pools: 1 },
  "skarholmens-simhall": { page: 56, count: 6, pools: 1 },
  "tensta-simhall": { page: 15, count: 6, pools: 1 },
  vanadisbadet: {
    url: "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/idrottsnamnden/mote-2025-10-20/agenda/projektdirektiv-vanadisbadet2226501-0pdf?downloadMode=open#page=4",
    count: 4, pools: 1, checkedAt: "2026-12-03T22:12:56Z",
  },
  "vastertorps-simhall": { page: 52, count: 6, pools: 1 },
};
export const outdoorApi = city + "/api/serviceunitsapi/serviceunits?page%5Blimit%5D=50&page%5Boffset%5D=0&sort=Name&filter%5Bservicetype.id%5D=128";
const theatre = "eriksdalsbadet";
const yearRound = "nalstabadet";
const districts = {
  "eriksdalsbadet": "Södermalm", "forsgrenska-badet": "Södermalm", "gih-badet": "Östermalm",
  "farsta-simhall": "Farsta", "hogdalens-simhall": "Högdalen", "sandsborgsbadet": "Enskede",
  "skarholmens-simhall": "Skärholmen", "vastertorps-simhall": "Västertorp",
  "beckomberga-simhall": "Beckomberga", "husbybadet": "Husby", "nalstabadet": "Nälsta",
  "tensta-simhall": "Tensta", "vallingby-simhall": "Vällingby", "akeshovs-simhall": "Bromma",
  "jarvabadet": "Järva", "hagerstensbadet": "Hägersten", "kampementsbadet": "Gärdet",
  "nytorpsbadet": "Kärrtorp", "stora-skondals-bassangbad": "Sköndal",
  "vanadisbadet": "Vasastan", "alvsjobadet": "Älvsjö",
};

const days = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const months = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];
const sweref = "+proj=tmerc +lat_0=0 +lon_0=18 +k=1 +x_0=150000 +y_0=0 +ellps=GRS80 +units=m +no_defs";
export const normal = (value) => value.replace(/\s+/gu, " ").trim();
export const sourceAddress = value => typeof value === "string" && value.length <= 300 && value.isWellFormed()
  ? normal(value) || undefined : undefined;
const folded = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/gu, "");
export const slug = url => new URL(url, city).pathname.split("/").filter(Boolean).at(-1);
export const minute = value => {
  const [hours, minutes] = value.split(/[.:]/u).map(Number);
  return hours * 60 + minutes;
};
const absolute = href => new URL(href, city).href;
const fieldSource = (url, checkedAt) => ({ url, checkedAt });

export function parseContact($, scope, source, social = []) {
  const rows = new Map(scope.find("dt").toArray().map(node =>
    [normal($(node).text()).toLowerCase(), $(node).next("dd")]));
  const phoneRow = rows.get("telefon");
  const mailRow = rows.get("e-post");
  const phoneCandidates = [phoneRow?.text(), ...scope.find("a[href^='tel:']").toArray().flatMap(node => {
    const link = $(node).attr("href");
    const label = $(node).text();
    const trailing = node.next?.type === "text" && node.next.data.match(/^\d+\b/u)?.[0];
    // A CMS can leave the final digits outside the link. Include them only when the dial target agrees.
    const complete = trailing && (label + trailing).replace(/\D/gu, "") === link.replace(/\D/gu, "");
    return [complete ? label + trailing : label, link];
  })];
  const phone = phoneCandidates.map(value => normal(value ?? "").replace(/^telefon\s*|^tel:/iu, "")).find(value =>
    /^\+?\d[\d ()-]{5,24}$/u.test(value));
  const rawEmail = mailRow?.find("a[href^='mailto:']").first().attr("href") ?? mailRow?.text()
    ?? scope.find("a[href^='mailto:']").first().attr("href") ?? "";
  let decoded = rawEmail;
  try { decoded = decodeURIComponent(decoded); } catch {}
  const email = decoded.replace(/[\u200B-\u200D\uFEFF]/gu, "").replace(/^mailto:|^e-post\s*/iu, "")
    .match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/iu)?.[0];
  const facebook = [...social, ...scope.find("a[href*='facebook.com/']").toArray().map(node => $(node).attr("href"))]
    .filter(Boolean).find(value => {
      try {
        const url = new URL(value);
        return url.protocol === "https:" && /^(?:www\.)?facebook\.com$/u.test(url.hostname)
          && url.pathname.length > 1 && !/^\/(?:sharer(?:\.php|\/)|share\.php)/iu.test(url.pathname);
      }
      catch { return false; }
    });
  return phone || email || facebook ? { phone, email, facebook, source } : undefined;
}

// The outdoor directory and contact cards use different names for these two pools.
const outdoorContactNames = new Map([
  ["hagerstensbadet", "Hägerstens bassängbad"],
  ["eriksdalsbadets-utomhusbassanger", "Eriksdalsbadet"],
]);

function stockholmVisitorContact($, main, item) {
  if (item.environment !== "outdoor" || item.id === yearRound) {
    const contacts = main.find(".contact-info-list");
    const social = main.find("a[href*='facebook.com/']").toArray().map(node => $(node).attr("href"));
    return parseContact($, contacts.length === 1 ? contacts : $([]), item.url, social);
  }

  const expectedName = folded(outdoorContactNames.get(item.id) ?? item.name);
  const contacts = $("#contact .unit-contact").filter((_index, node) => {
    const card = $(node);
    const name = card.children(".unit-contact__name").text().replace(/,\s*reception\s*$/iu, "");
    return !normal(card.children(".unit-contact__title").text()) && folded(name) === expectedName;
  });
  return contacts.length === 1 ? parseContact($, contacts, item.url) : undefined;
}

function coordinates(point) {
  if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) return undefined;
  const [lon, lat] = proj4(sweref, "WGS84", point);
  if (lat > 59 && lat < 60 && lon > 17 && lon < 19) return [Number(lat.toFixed(6)), Number(lon.toFixed(6))];
}

function mapPoints(html) {
  // The initializer contains JSON as its first argument. Parse the object without executing page scripts.
  const begin = html.search(/smap\.init\(\{/u);
  if (begin < 0) return [];
  const start = html.indexOf("{", begin);
  let depth = 0, quoted = false, escaped = false;
  for (let i = start; i < html.length; i++) {
    const character = html[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') quoted = false;
    } else if (character === '"') quoted = true;
    else if (character === "{") depth++;
    else if (character === "}" && --depth === 0) {
      return JSON.parse(html.slice(start, i + 1)).layers.flatMap(layer => layer.geojson?.features ?? []);
    }
  }
  return [];
}

export function indoorRoster(html) {
  const $ = load(html);
  const points = new Map(mapPoints(html).filter(feature => feature.properties.url)
    .map(feature => [slug(feature.properties.url), coordinates(feature.geometry.coordinates)]));
  const result = $("main h3 a[href^='/trana-gymma-simma/']").toArray().map(element => {
    const url = absolute($(element).attr("href"));
    const id = slug(url);
    return {
      id, facilityId: id, url, directory: indoorDirectory,
      environment: id === yearRound ? "outdoor" : "indoor",
      name: normal($(element).text()).replace(/\s*\(stängd[^)]*\)$/iu, ""),
      location: points.get(id), district: districts[id],
    };
  });
  if (result.length < 10 || points.size < 10 || new Set(result.map(item => item.id)).size !== result.length) {
    throw new Error("Unrecognized simhall directory");
  }
  return result;
}

export function outdoorRoster(response) {
  if (!Array.isArray(response.data) || response.data.length !== response.meta?.totalCount
    || response.data.length < 7 || response.data.some(unit => !unit.links?.self || !unit.attributes?.name)) {
    throw new Error("Incomplete outdoor pool directory");
  }
  return response.data.filter(unit => unit.attributes.isPublished).map(unit => {
    const path = slug(unit.links.self);
    const facilityId = path === "eriksdalsbadets-utomhusbassanger" ? theatre : path;
    const { name, location, address } = unit.attributes;
    return {
      id: path === yearRound ? "nalstabadet-outdoor-directory" : path,
      facilityId, name, url: outdoorDirectory + "utomhusbassang/" + path + "/",
      directory: outdoorDirectory, environment: "outdoor",
      address: sourceAddress(address?.street), district: districts[facilityId],
      location: coordinates([location?.east, location?.north]),
    };
  });
}

function lines($, node) {
  const element = $(node).clone();
  element.find("br").replaceWith("\n");
  return element.text().split("\n").map(normal).filter(Boolean);
}

export function parseWeek(textLines) {
  const week = Array.from({ length: 7 }, () => null);
  for (const raw of textLines) {
    const line = raw.toLocaleLowerCase("sv");
    const weekdayLine = line.match(/^((?:måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)(?:ar)?(?:(?:\s*[-–,]\s*|\s+och\s+)(?:måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)(?:ar)?)*)\s*:?\s*(\d{1,2}[.:]\d{2}|stängt|stängd|inga |ej öppet)/iu);
    if (!weekdayLine) continue;
    const prefix = weekdayLine[1].trim();
    const indices = prefix.split(/\s*,\s*|\s+och\s+/u).flatMap(part => {
      const [first, last] = part.split(/\s*[–-]\s*/u).map(label => days.indexOf(label.replace(/ar$/u, "")));
      return first < 0 ? [] : last >= first ? days.map((_, index) => index).slice(first, last + 1) : [first];
    });
    const intervalText = line.replace(/\([^)]*\)/gu, "");
    if (/^stäng[dt]/u.test(weekdayLine[2]) && /\d/u.test(intervalText.slice(prefix.length))) continue;
    const intervals = Array.from(raw.matchAll(/\b(\d{1,2}[.:]\d{2})\s*[-–—]\s*(\d{1,2}[.:]\d{2})\b(?:\s*\(([^)]*)\))?/gu))
      .filter(match => (raw.slice(0, match.index).match(/\(/gu)?.length ?? 0)
        === (raw.slice(0, match.index).match(/\)/gu)?.length ?? 0))
      .map(match => {
        const note = normal(match[3] ?? "");
        const restricted = /^(?:bara|endast) öppet för|öppet endast för|endast för personer/iu.test(note);
        return { start: minute(match[1]), end: minute(match[2]),
          ...(restricted ? { restricted } : {}), ...(note ? { note } : {}) };
      })
      .filter(interval => interval.start >= 0 && interval.end <= 1440 && interval.start < interval.end);
    if (intervals.length || /stängd|stängt|inga (?:tider|extra tider)|ej öppet/iu.test(intervalText)) {
      for (const index of indices) week[index] = [...(week[index] ?? []), ...intervals];
    }
  }
  return week;
}

function accordion($, root) {
  return root.find(".accordion-item__header").toArray().map(button =>
    [normal($(button).find(".accordion-item__title").text()), $(button).next(".accordion-item__body")]);
}

function combinedReceptionSchedule(group) {
  const days = group.week.map(day => day?.reduce((result, interval) => {
    const note = interval.note ?? "";
    const closing = note.match(/\bbassängerna stänger (\d{1,2}[.:]\d{2})\b/iu);
    const womenOnly = note.match(/^endast kvinnor (\d{1,2}[.:]\d{2})[–-](\d{1,2}[.:]\d{2})(?:\s|$)/iu);
    const start = womenOnly && minute(womenOnly[1]);
    if (womenOnly && start !== null && start < interval.start && minute(womenOnly[2]) === interval.start) {
      const women = { start, end: interval.start, restricted: true, note: "Endast kvinnor" };
      result.swim.push(women);
      result.entry.push(women);
    }
    const end = Math.min(interval.end + 30, 1440);
    const swimEnd = closing ? Math.min(end, minute(closing[1])) : end;
    if (swimEnd > interval.start) result.swim.push({ ...interval, end: swimEnd });
    result.gym.push({ start: interval.start, end });
    result.entry.push({ start: interval.start, end: interval.end });
    return result;
  }, { swim: [], gym: [], entry: [] }) ?? null);
  return [
    { ...group, week: days.map(day => day?.swim ?? null) },
    { ...group, label: "Gym", kind: "gym", week: days.map(day => day?.gym ?? null) },
    { label: "Insläpp", kind: "entry", week: days.map(day => day?.entry ?? null), notes: [], source: group.source },
  ];
}

function parseHours($, body, title, source) {
  const blocks = new Map([[title, { text: [], notes: [], context: title }]]);
  let label = title;
  let context = title;
  for (const node of body.children().toArray()) {
    if (node.name === "h3" || node.name === "h4") {
      label = normal($(node).text());
      if (node.name === "h3") context = label;
      blocks.set(label, { text: [], notes: [], context });
    } else if (node.name === "p" || node.name === "ul") {
      const entries = node.name === "ul" ? $(node).children("li").toArray().flatMap(item => lines($, item)) : lines($, node);
      blocks.get(label).text.push(...entries);
      blocks.get(label).notes.push(...entries.filter(entry => /reception|inpassering|träningskort|kvinnor|funktionsnedsättning|stänger|bara öppet|reserverad/iu.test(entry) && !parseWeek([entry]).some(day => day !== null)));
    }
  }
  return [...blocks].flatMap(([heading, block]) => {
    const combined = /bad och gym|simhall och gym|gym och simhall/iu.test(heading);
    const gym = !combined && (/(?:^|\s)gym(?:met)?\b/iu.test(block.context) || /^gym\s*\(/iu.test(title));
    const entry = /(reception)/iu.test(heading) && !/bassäng/iu.test(heading);
    if (!gym && /kvinnosim|grupp \d|simning|lek i bassängen|plats i bassängen|äventyrsbad/iu.test(heading)) return [];
    if (!gym && !entry && heading !== title && !/bassäng|simhall|bad och gym|öppettider för alla|undervisning/iu.test(heading)) return [];
    const playOnly = block.text.find(line =>
      /^Lördagar \d{1,2}[.:]\d{2}[–-]\d{1,2}[.:]\d{2} är hela stora bassängen reserverad för hopp och lek och inga simbanor är tillgängliga då\.$/iu.test(line));
    let week = parseWeek(block.text.filter(line => line !== playOnly));
    if (/undervisningsbassäng/iu.test(heading) && block.text.some(line => /samma tider som 25-metersbassängen förutom/iu.test(line))) {
      const reference = [...blocks].find(([name]) => /^25-metersbassäng/iu.test(name))?.[1];
      if (reference) {
        const cuts = parseWeek(block.text.map(line => line.replace(/:\s*stängd\s+/iu, ": ")));
        week = parseWeek(reference.text).map((day, index) => day?.flatMap(interval => {
          let segments = [interval];
          for (const cut of cuts[index] ?? []) segments = segments.flatMap(segment =>
            cut.end <= segment.start || segment.end <= cut.start ? [segment] : [
              { ...segment, end: Math.min(segment.end, cut.start) },
              { ...segment, start: Math.max(segment.start, cut.end) },
            ].filter(part => part.start < part.end));
          return segments;
        }) ?? null);
      }
    }
    if (week.filter(day => day !== null).length < 5) return [];
    const notes = [...new Set([...(blocks.get(title)?.notes ?? []), ...block.notes])];
    if (playOnly) notes.push(playOnly);
    if (/^undervisningsbassäng/iu.test(heading) && block.text.some(line =>
      /^En av våra två undervisningsbassänger är öppen för allmänheten samma tider som 25-metersbassängen förutom dessa tider:$/iu.test(line))) {
      notes.push("De angivna tiderna för allmänheten gäller en av de två undervisningsbassängerna.");
    }
    if (/^undervisningsbassäng/iu.test(heading) && block.text.includes("Övriga tider är det simskola i bassängen.")) {
      notes.push("Övriga tider är det simskola i bassängen.");
    }
    const restricted = /bara för|bara öppet för|endast för|träningskort/iu.test(heading);
    const entryCutoff = notes.map(note => note.match(/(?:sista (?:inpassering|entré)|insläppet|kassan stänger)[^.]{0,80}?(\d+)\s*min(?:uter)? före/iu))
      .find(Boolean);
    const adjusted = week.map(day => day?.map(interval => ({
      ...interval, end: entryCutoff ? interval.end - Number(entryCutoff[1]) : interval.end,
      ...(restricted ? { restricted: true } : {}),
    })).filter(interval => interval.start < interval.end) ?? null);
    const poolKind = !gym && !entry && /^stora bassäng|^25-metersbassäng/iu.test(heading) ? "lap"
      : !gym && !entry && /^(?:lilla )?undervisningsbassäng/iu.test(heading) ? "teaching" : undefined;
    const poolLength = heading.match(/^(25|50)[- ]meter/iu)?.[1];
    const weekdayActivity = !combined && !entry && block.text.some(line =>
      /^Vardagar är aktivitet tillåten i 30 minuter efter stängningstid\./iu.test(line));
    const gymAfterReception = gym && entry && block.text.some(line =>
      /^Gymmet är öppet 30 minuter efter att receptionen stängs\.$/iu.test(line));
    const activityAfterAdmission = !entry && notes.some(line =>
      /^Öppettiderna anger sista tid för inpassering\.$/iu.test(line)) && notes.includes(
      `Det är möjligt att ${gym ? "träna" : "simma"} 30 min efter sista tid för inpassering.`);
    const activityAfterReception = !entry && notes.some(line =>
      /^Öppettiderna anger (?:sista )?receptionens öppettider\.$/iu.test(line)) && notes.some(line =>
      /^Det är möjligt att träna och simma 30 min efter receptionen stängt\.$/iu.test(line));
    const combinedReception = combined && (activityAfterReception || block.text.some(line =>
      /^Efter receptionens stängning är aktivitet möjlig i 30 minuter\b/iu.test(line)));
    const activityAfterClosing = !combined && (activityAfterAdmission || activityAfterReception);
    const activityWeek = adjusted.map((day, index) => {
      if (!day?.length || !(activityAfterClosing || gymAfterReception || weekdayActivity && index < 5)) return day;
      const lastEnd = Math.max(...day.map(interval => interval.end));
      return day.map(interval => activityAfterClosing || interval.end === lastEnd
        ? { ...interval, end: Math.min(interval.end + 30, 1440) } : interval);
    });
    const group = { label: gymAfterReception ? "Gym" : heading, kind: gym ? "gym" : entry ? "entry" : "swim",
      week: activityWeek, notes, source,
      ...(poolKind ? { poolKind } : {}), ...(poolLength ? { poolLength: Number(poolLength) } : {}) };
    if (combinedReception) return combinedReceptionSchedule(group);
    if (combined) return [group, { ...group, label: "", kind: "gym" }];
    if (!gym && (weekdayActivity || activityAfterClosing)) {
      return [group, { label: "Insläpp", kind: "entry", week: adjusted, notes: [], source }];
    }
    if (gym && entry) return [group, { ...group, label: gymAfterReception ? "Reception" : heading, kind: "entry", week: adjusted }];
    return [group];
  });
}

function holidays($, container) {
  return container.find("p").toArray().flatMap(node => lines($, node)).flatMap(line => {
    const match = line.match(/^([\p{L}\s]+):\s*(öppet|stängt)(?:\s+till\s+(\d{1,2}[.:]\d{2}))?/iu);
    if (!match) return [];
    return [{ name: normal(match[1]), kind: match[3] ? "cap" : match[2].toLowerCase() === "stängt" ? "closed" : "regular",
      ...(match[3] ? { end: minute(match[3]) } : {}) }];
  });
}

export function namedDate(value, year) {
  const match = value.toLowerCase().match(/\b(\d{1,2})\s*[- ]\s*([\p{L}]+)(?:\s+(\d{4}))?/u);
  if (!match) return undefined;
  const month = months.findIndex(name => name === match[2] || (match[2].length === 3 && name.startsWith(match[2])));
  if (month < 0 || !year && !match[3]) return undefined;
  return `${match[3] ?? year}-${String(month + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
}

function dateSpan(value, year) {
  const matches = [...value.matchAll(/\b\d{1,2}\s+[\p{L}]+(?:\s+\d{4})?/gu)].filter(match => namedDate(match[0], year));
  if (matches.length > 1) {
    let from = namedDate(matches[0][0], year), to = namedDate(matches[1][0], year);
    if (from > to && from.slice(0, 4) === to.slice(0, 4)) {
      if (/\b20\d{2}\b/u.test(matches[1][0]) && !/\b20\d{2}\b/u.test(matches[0][0])) {
        from = String(Number(from.slice(0, 4)) - 1) + from.slice(4);
      } else if (!/\b20\d{2}\b/u.test(matches[1][0])) {
        to = String(Number(to.slice(0, 4)) + 1) + to.slice(4);
      }
    }
    return [from, to];
  }
  const shared = value.match(/\b(\d{1,2})\s*[-–]\s*(\d{1,2}\s+[\p{L}]+(?:\s+\d{4})?)/u);
  if (shared && namedDate(shared[2], year)) {
    const last = namedDate(shared[2], year);
    return [last.slice(0, 8) + shared[1].padStart(2, "0"), last];
  }
  const date = namedDate(value, year);
  return date ? [date, date] : [];
}

const waterConfidencePeriod = /På samtliga platser gäller det utvalda veckodagar under perioden (\d{1,2}(?: [\p{L}]+)?)\s*[–-]\s*(\d{1,2} [\p{L}]+ (20\d{2}))(?: \(förutom (\d{1,2} [\p{L}]+)\))?\.$/iu;
const waterConfidencePoolPath = /^\/hitta-utomhusbassang\/utomhusbassang\/([a-z0-9-]+)\/?$/u;
const clockTime = "(?:[01]?\\d|2[0-3])[.:][0-5]\\d";
const activityInterval = clockTime + "\\s*[–-]\\s*" + clockTime;
const waterConfidenceRow = new RegExp(
  "^(?:" + days.slice(0, 5).join("|") + "):\\s*" + activityInterval + "(?:(?:,\\s*| och )" + activityInterval + ")*$", "iu");

export function parseSummerWaterConfidence(html, today, checkedAt) {
  const $ = load(html);
  const heading = $("main h2").filter((_, node) => normal($(node).text()) === "Platser och tider med instruktionerna");
  const period = waterConfidencePeriod.exec(normal(heading.next("p").text()));
  if (!period) return new Map();
  const [, start, end, year, skip] = period;
  const [from, to] = dateSpan(`${start}–${end}`, Number(year));
  const excluded = skip && namedDate(skip, Number(year));
  const dateIsValid = date => Number.isFinite(Date.parse(date)) && addDays(date, 0) === date;
  if (![from, to, ...(skip ? [excluded] : [])].every(dateIsValid) || from.slice(0, 4) !== year || from > to || to < today
    || (excluded && (excluded < from || excluded > to))) return new Map();

  const schedules = new Map();
  const duplicates = new Set();
  const activity = "Vattenvana för barn";
  for (const venue of heading.next("p").next(".accordion").find(".accordion-item__body > h3").toArray()) {
    const timetable = $(venue).next("p");
    const link = timetable.next("p").find("a");
    const href = link.attr("href");
    if (!href || link.length !== 1 || folded($(venue).text()) !== folded(link.text())) continue;
    const target = URL.parse(href, city);
    if (target?.origin !== city) continue;
    const id = target.pathname === "/trana-gymma-simma/nalstabadet/" ? yearRound : waterConfidencePoolPath.exec(target.pathname)?.[1];
    if (!id) continue;
    if (schedules.has(id)) duplicates.add(id);

    const rows = timetable.toArray().flatMap(node => lines($, node));
    if (!rows.length || !rows.every(row => waterConfidenceRow.test(row))) continue;
    const week = parseWeek(rows);
    const listedIntervals = rows.reduce((count, row) => count + (row.match(/[–-]/gu)?.length ?? 0), 0);
    if (week.filter(day => day?.length).length !== rows.length || week.some(day =>
      day?.some((interval, index) => index > 0 && day[index - 1].end > interval.start))
      || week.flat().filter(Boolean).length !== listedIntervals) continue;
    const windows = [];
    for (let date = from; date <= to; date = addDays(date, 1)) {
      if (date === excluded) continue;
      for (const interval of week[weekday(date)] ?? []) {
        windows.push({ date, ...interval, publicLanes: null, activities: [activity] });
      }
    }
    if (windows.length) schedules.set(id, { title: activity, url: summerWaterConfidence, from, to, windows, checkedAt });
  }
  for (const id of duplicates) schedules.delete(id);
  return schedules;
}

function outdoorSwimmingGuidance($, id) {
  if (!["jarvabadet", "kampementsbadet", "vanadisbadet"].includes(id)) return [];
  const rules = facilityPageText($, "Bra att veta");
  const notes = [];
  if (id === "jarvabadet" && rules.some(rule =>
    /^Banor för motionssim finns tillgängligt klockan 06\.30–09\.00 under vardagar\. Därefter kan personalen inte garantera möjlighet för motionssim\.$/iu.test(rule))) {
    notes.push("När badet är öppet finns motionsbanor vardagar 06.30–09.00. Därefter är motionssim inte garanterat.");
  }
  if (id === "kampementsbadet" && rules.some(rule =>
    /^Måndag–fredag, klockan 08\.30–10\.30, delar motionssimmare och lek banor\.$/iu.test(rule))) {
    notes.push("När badet är öppet delar motionssim och lek på banorna vardagar 08.30–10.30.");
  }
  if (rules.some(rule => /^Vid många lekande barn tar vi bort banorna för motionssim\.$/iu.test(rule))) {
    notes.push("Motionsbanorna kan tas bort när många barn leker i bassängen.");
  }
  return notes;
}

const lateOpening = new RegExp("^(" + days.join("|") + ") (?:den )?(\\d{1,2} \\p{L}+(?: 20\\d{2})?) "
  + "öppnar (.+?) först klockan ((?:[01]?\\d|2[0-3])[.:][0-5]\\d)\\b", "iu");

function laterOpeningOverride(text, name, year) {
  const match = lateOpening.exec(text);
  if (!match || (folded(match[3]) !== folded(name) && !/^(?:vi|hela anläggningen|anläggningen|simhallen|badet)$/iu.test(match[3]))) return;
  const from = namedDate(match[2], year);
  if (!from) return;
  const date = new Date(from);
  if (days[(date.getUTCDay() + 6) % 7] !== match[1].toLowerCase() || date.toISOString().slice(0, 10) !== from) return;
  return { from, to: from, floor: minute(match[4]) };
}

function safeLinks($, scope) {
  return scope.find("a[href]").toArray().flatMap(element => {
    const title = normal($(element).text());
    const href = $(element).attr("href");
    if (!href || !title) return [];
    const url = new URL(href, city);
    if (!["http:", "https:"].includes(url.protocol)) return [];
    url.protocol = "https:";
    return [{ title, url: url.href }];
  });
}

function pageUpdateDate($) {
  const date = $("main .last-updated time").attr("datetime");
  return /^\d{4}-\d{2}-\d{2}$/u.test(date ?? "") ? date : undefined;
}

function vallingbyRenovationText($) {
  const paragraph = title => $("main h2").filter((_, h) => title.test(normal($(h).text()))).first().next("p");
  const closure = normal(paragraph(/^Aktuell information för dig som besökare$/iu).text())
    .match(/^Anläggningen är stängd under renoveringstiden\./iu)?.[0];
  const timeline = normal(paragraph(/^Preliminär tidsplan$/iu).text());
  if (!closure || !timeline || timeline.length > 500) return undefined;
  const uncertainty = /pågår en upphandling vilket gör det svårt att uppskatta en tid för färdigställande/iu.test(timeline);
  return uncertainty ? "Stängt för renovering. Staden har ännu inget nytt öppningsdatum." : closure + " " + timeline;
}

function alvsjobadetRenovationText($, facilityClosure) {
  const closedYear = facilityClosure.match(alvsjobadetSeasonClosure)?.[1];
  if (!closedYear) return undefined;
  const timeline = $("main h2").filter((_, h) => /^Tidsplan för renoveringen$/iu.test(normal($(h).text()))).first()
    .nextUntil("h2").filter("ul").children("li").toArray().map(node => normal($(node).text()));
  const opening = timeline.find(line =>
    /^Sommaren 20\d{2} [–-] Älvsjöbadet planerar att öppna igen\.$/iu.test(line));
  const season = opening?.match(/^Sommaren (20\d{2})/iu)?.[1];
  if (season && season > closedYear) return "Stängt för renovering. Planerad öppning sommaren " + season + ".";
}

export async function refreshStockholmRenovation(section, previous, fetchOfficial, trySource, checkedAt) {
  if (section.id === "alvsjobadet") {
    // The status feed still displays a notice from the 2023 season for the old facility.
    section.notices = section.notices.filter(notice => notice.url !== outdoorStatus
      || !/^Undervisninsbassängen är stängd tillsvidare Sommaren 2023 finns ingen kiosk på området$/iu.test(notice.text));
  }
  const url = renovationProjects[section.id];
  if (!url || !section.closure || !section.visit.links.some(link => link.url === url)) return;
  if (section.id === "alvsjobadet" && !alvsjobadetSeasonClosure.test(section.closure.text)) return;
  const update = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if ($("link[rel=canonical]").attr("href") !== url) throw new Error("Unexpected renovation project");
    const text = section.id === "alvsjobadet" ? alvsjobadetRenovationText($, section.closure.text) : vallingbyRenovationText($);
    if (!text) return null;
    const projectLines = section.id === "alvsjobadet" ? visitorInfoLines($) : [];
    const plannedAccess = [
      /Efter renoveringen kommer badet att ha [^.]*\bflexomklädningsrum\b/iu,
      /viktiga gångstråk kompletterats med taktila ledstråk\./iu,
      /När badet öppnar igen kommer det att vara entréavgift\./iu,
    ].every(pattern => projectLines.some(line => pattern.test(line)));
    return { closure: { text, url }, source: { url, checkedAt, referenceDate: pageUpdateDate($) }, plannedAccess };
  });
  const project = update === undefined && previous?.closure?.url === url
    ? { closure: previous.closure, source: previous.sources.details, plannedAccess: previous.visit?.notes.includes(alvsjobadetPlannedAccess) } : update;
  if (!project?.source?.referenceDate || !section.sources.facts.referenceDate
      || project.source.referenceDate < section.sources.facts.referenceDate) return;
  // The operator status feed can repeat the older venue announcement verbatim.
  section.notices = section.notices.filter(notice => notice.text !== section.closure.text);
  section.closure = project.closure;
  section.sources.details = project.source;
  if (project.plannedAccess) section.visit.notes.push(alvsjobadetPlannedAccess);
}

export async function refreshStockholmOutdoorAccess(section, previous, fetchOfficial, trySource) {
  const report = outdoorAccessReports.get(section.id);
  if (!report || section.environment !== "outdoor" || section.amenities.accessible?.available != null) return;
  const { url, page, title, passage, note } = report;
  const confirmed = await trySource(url, async () => {
    const bytes = await fetchOfficial(url, "bytes");
    // The PDF reader can transfer its input, so leave the shared download cache intact.
    const { text } = await extractText(bytes.slice());
    return title.test(normal(text[0] ?? "")) && passage.test(normal(text[page - 1] ?? ""));
  });
  const priorEvidence = previous?.visit?.links.some(link => link.url === url) && previous.visit.notes.includes(note);
  if (!confirmed && !(confirmed === undefined && priorEvidence)) return;
  section.visit.notes.push(note);
  if (!section.visit.links.some(link => link.url === url)) {
    section.visit.links.push({ title: "Stadens bedömning av tillgängligheten", url });
  }
}

export async function refreshStockholmSupportAdmission(entries, previous, fetchOfficial, trySource) {
  const indoor = entries.filter(({ item, section }) =>
    item.directory === indoorDirectory && section.environment === "indoor" && supportAdmissionVenues.has(section.id) && section.visit);
  if (!indoor.length) return;
  const confirmed = await trySource(supportAdmissionSource, async () => {
    const bytes = await fetchOfficial(supportAdmissionSource, "bytes");
    const { text } = await extractText(bytes.slice(), { mergePages: false });
    const terms = normal(text[1] ?? "");
    return /beslutades den 2025-12-11 att uppdatera:/iu.test(normal(text[0] ?? ""))
      && /Allmänna villkor för besökare i Stockholms stads simhallar/iu.test(terms)
      && /1\.2 Undantag gäller för ledsagare\/personlig assi\s?stent mot uppvisande av arbetslegitimation\/intyg för att styrka sin profession\. Ledsagare\/personlig assistent som själv nyttjar anläggningen för eget bad och\/eller träning, dusch och\/eller bastu ska betala entr[ée]avgift\./iu.test(terms);
  });
  for (const entry of indoor) {
    const { section } = entry;
    const prior = previous.get(section.id)?.visit;
    const retained = confirmed === undefined && prior?.notes.includes(supportAdmissionNote)
      && prior.links.some(link => link.url === supportAdmissionSource);
    const notes = section.visit.notes.filter(note => note !== supportAdmissionNote);
    const links = section.visit.links.filter(link => link.url !== supportAdmissionSource);
    if (confirmed || retained) {
      notes.push(supportAdmissionNote);
      links.push({ title: "Stockholms stads entrévillkor för ledsagare", url: supportAdmissionSource });
    }
    entry.section = { ...section, visit: { notes, links } };
  }
}

const cityHolidayActivities = {
  husbybadet: [
    ["22", "lek-i-simhallen-for-dig-som-ar-1219-ar2", "Lek i simhallen för dig som är 12–19 år",
      "13.00–15.30", "Husbybadet, Edvard Griegsgången 30", "Vattenlek för ungdomar 12–19 år kl. 13.00–15.30."],
    ["23", "prova-pa-familjevattengympa", "Prova på familjevattengympa",
      "12.15–13.00", "Husbybadet, Edvard Griegsgången 30", "Prova på familjevattengympa kl. 12.15–13.00."],
    ["2027-01-04", "prova-pa-styrka-och-flow-1319-ar", "Prova på styrka och flow, 13–19 år",
      "16.30–17.30", "Husbybadet, Edvard Griegsgången 30", "Prova på styrka och flow för 13–19 år kl. 16.30–17.30. Träningsaktivitet, inte bad."],
    ["27", "prova-pa-simhopp-med-polisens-idrottsforening", "Prova på simhopp med Polisens idrottsförening",
      "13.00–15.00", "Husbybadet, Edvard Griegsgången 30", "Prova på simhopp med instruktör kl. 13.00–15.00. Endast för simkunniga."],
  ],
  "gih-badet": [
    ["2027-01-04", "prova-pa-ungdomstraning-i-gymmet-1319-ar", "Prova på ungdomsträning i gymmet, 13–19 år",
      "16.00–18.00", "GIH-badet, Drottning Sofias väg 20", "Prova på ungdomsträning i gymmet för 13–19 år kl. 16.00–18.00."],
    ["26", "julmys-i-simhallen-pa-annandag-jul", "Julmys i simhallen på annandag jul",
      "13.00–16.00", "GIH-badet, Drottning Sofias väg 20", "Julmys och vattenlek kl. 13.00–16.00."],
  ],
  "hogdalens-simhall": [
    ["28", "vattenlek-i-plaskis-for-barn-05-ar2", "Vattenlek i plaskis för barn 0–5 år",
      "10.00–10.30", "Högdalens sim- och idrottshall, Rangstaplan 2", "Vattenlek med simlärare för barn 0–5 år kl. 10.00–10.30."],
  ],
};
const cityHolidayDate = day => day.length === 2 ? "2026-12-" + day : day;
const cityHolidayUrl = (day, slug) => city + "/aktuellt/kalendarium/" + cityHolidayDate(day).slice(0, 7).replace("-", "/") + "/" + slug + "/";
const cityActivityDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" });

export async function refreshStockholmHolidayActivities(section, previous, fetchOfficial, trySource, checkedAt) {
  const sources = cityHolidayActivities[section.id];
  if (!sources || section.environment !== "indoor") return;
  const today = cityActivityDate.format(new Date(checkedAt));
  const owned = new Set(sources.map(([day, slug]) => cityHolidayUrl(day, slug)));
  const retained = (section.notices ?? []).filter(notice => !owned.has(notice.url));
  const notices = await Promise.all(sources.map(async ([day, slug, heading, clock, address, text]) => {
    const date = cityHolidayDate(day), url = cityHolidayUrl(day, slug);
    if (date < today || date > addDays(today, 16)) return null;
    const verified = await trySource(url, async () => {
      const $ = load(await fetchOfficial(url));
      const rows = $("main p.m-none").toArray().map(node => normal($(node).text()));
      return $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url &&
        $("main h1").length === 1 && normal($("main h1").text()) === heading &&
        $("main p.m-none time[datetime='" + date + "']").length === 1 &&
        rows.includes("Tid: " + clock) && rows.includes("Plats: " + address) &&
        !$("main p").toArray().some(node =>
          /^(?:obs[!.]?\s*)?(?:aktiviteten|arrangemanget|evenemanget) är inställ[dt][.!]?$/iu.test(normal($(node).text())));
    });
    if (verified) return { text, from: date, to: date, url };
    return verified === undefined ? previous?.notices?.find(n => n.url === url && n.from === date && n.to === date) : null;
  }));
  section.notices = [...retained, ...notices.filter(Boolean)];
}

const cityYouthTrainingSource = city + "/trana-gymma-simma/trana/";
const cityYouthTrainingVenues = new Set([
  "beckomberga-simhall", "eriksdalsbadet", "farsta-simhall", "forsgrenska-badet", "gih-badet",
  "husbybadet", "hogdalens-simhall", "sandsborgsbadet", "skarholmens-simhall", "tensta-simhall",
  "vastertorps-simhall", "akeshovs-simhall",
]);

export async function refreshStockholmYouthTraining(section, previous, fetchOfficial, trySource, checkedAt) {
  const today = cityActivityDate.format(new Date(checkedAt));
  const from = "2027-01-04", to = "2027-01-10";
  const url = cityYouthTrainingSource;
  const retained = (section.notices ?? []).filter(notice => notice.url !== url || notice.from !== from || notice.to !== to);
  section.notices = retained;
  if (!cityYouthTrainingVenues.has(section.id) || section.environment !== "indoor" ||
      section.closure || section.amenities?.gym?.available !== true ||
      section.amenities?.classes?.available !== true || to < today || from > addDays(today, 16)) return;
  const confirmed = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if ($("link[rel=canonical]").attr("href") !== url || normal($("main h1").text()) !== "Träna hos oss") return false;
    const heading = $("main h2, main h3").filter((_, node) =>
      normal($(node).text()) === "Aktiviteter och gratis träning under jullovet");
    if (heading.length !== 1) return false;
    const paragraphs = heading.nextUntil("h2, h3").filter("p").toArray().map(node => normal($(node).text()));
    return paragraphs.includes("I slutet av jullovet får du som är 13–19 år träna i våra gym eller prova våra gruppträningspass gratis!") &&
      paragraphs.includes("Erbjudandet gäller 4–10 januari 2027, i alla våra simhallar.");
  });
  const text = "Gratis gymträning eller gruppträningspass för dig 13–19 år. Gäller träning, inte badentré. Ordinarie tillträdesregler gäller.";
  const prior = previous?.notices?.find(n => n.url === url && n.from === from && n.to === to && n.text === text);
  if (confirmed || confirmed === undefined && prior) section.notices.push({ text, from, to, url });
}

const neptunContact = "https://www.skneptun.se/kontakt";
const neptunSummerVenues = new Map([
  ["kampementsbadet", ["Kampementsbadet", "Sandhamnsgatan 64"]],
  ["nytorpsbadet", ["Nytorpsbadet", "Ulricehamnsvägens förlängning"]],
  ["vanadisbadet", ["Vanadisbadet", "Sveavägen 142"]],
]);
const neptunSummerNote = "Simklubben Neptun listar badet som plats för sommarsimskola. Kontrollera aktuellt års kursutbud och säsong; inga bokningsbara tider är bekräftade här.";

export async function refreshStockholmSummerSchool(section, previous, fetchOfficial, trySource, checkedAt) {
  const identity = neptunSummerVenues.get(section.id);
  const cityUrl = city + "/hitta-utomhusbassang/utomhusbassang/" + section.id + "/";
  if (!identity || section.name !== identity[0] || section.environment !== "outdoor" ||
      section.website !== cityUrl || !section.visit || section.amenities.classes?.available != null) return;
  const [name, address] = identity;
  const proof = await trySource(neptunContact, async () => {
    const $ = load(await fetchOfficial(neptunContact));
    if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== neptunContact ||
        normal($("h1").text()) !== "Rätt svar och rätt plats") return false;
    const cards = $(".np-location-grid article.np-location").filter((_, node) =>
      !$(node).closest("[hidden],[aria-hidden=true i],[inert],template").length &&
      normal($(node).find(".np-location-content h3").text()) === name);
    if (cards.length !== 1) return false;
    return cards.find(".np-location-content > address").length === 1 &&
      normal(cards.find(".np-location-content > address").text()) === address &&
      cards.find("li").toArray().some(node => normal($(node).text()) === "Sommarsimskola") &&
      cards.find("a[href]").toArray().some(node => normal($(node).text()) === "Webbplats" &&
        [cityUrl, cityUrl.slice(0, -1)].includes($(node).attr("href")));
  });
  const old = previous?.id === section.id && previous.amenities.classes;
  if (!proof && !(proof === undefined && old?.available === true && old.source?.url === neptunContact)) return;
  section.amenities.classes = proof ? { available: true, source: fieldSource(neptunContact, checkedAt) } : old;
  if (!section.visit.notes.includes(neptunSummerNote)) section.visit.notes.push(neptunSummerNote);
  if (!section.visit.links.some(link => link.url === neptunContact)) {
    section.visit.links.push({ title: "Simklubben Neptuns simlokaler", url: neptunContact });
  }
}

export async function refreshStockholmFacilityAmenities(section, previous, fetchOfficial, trySource, checkedAt) {
  await refreshStockholmHolidayActivities(section, previous, fetchOfficial, trySource, checkedAt);
  await refreshStockholmYouthTraining(section, previous, fetchOfficial, trySource, checkedAt);
  await refreshStockholmSummerSchool(section, previous, fetchOfficial, trySource, checkedAt);
  if (section.id === "husbybadet" && section.name === "Husbybadet" && section.environment === "indoor" &&
      section.website === city + "/trana-gymma-simma/husbybadet/" && !section.amenities.divingTower) {
    const club = "https://www.polisensimhopp.se/start/?ID=618530";
    const canonical = "https://polisensimhopp.web.sportadmin.se/start/?ID=618530";
    const note = "Husbybadet har en 3-metersplattform som används vid simhopp med instruktör. Fria hopptider är inte bekräftade.";
    const proof = await trySource(club, async () => {
      const $ = load(await fetchOfficial(club));
      if ($("link[rel=canonical]").attr("href") !== canonical) return false;
      const card = $(".sa-paragraph").filter((_, node) =>
        normal($(node).find("h2.sa-paragraph__title").text()) === "Prova på simhopp på Husbybadet!");
      if (card.length !== 1) return false;
      const text = normal(card.find(".sa-paragraph__body").text());
      return text.includes("Under hösten 2026 finns vi på plats på Husbybadet.") &&
        text.includes("Du kan hoppa från kanten, svikten och 3m plattformen!");
    });
    const last = previous?.amenities.divingTower;
    if (proof || proof === undefined && last?.available === true && last.source?.url === club) {
      section.amenities.divingTower = proof ? { available: true, source: fieldSource(club, checkedAt) } : last;
      if (!section.visit.notes.includes(note)) section.visit.notes.push(note);
      if (!section.visit.links.some(link => link.url === club)) section.visit.links.push({ title: "Simhopp med instruktör på Husbybadet", url: club });
    }
  }
  if (section.id === "nytorpsbadet" && !section.amenities.cafe) {
    const kiosk = await trySource(nytorpsbadetPark, async () => {
      const $ = load(await fetchOfficial(nytorpsbadetPark));
      if (normal($("main h1").text()) !== "Nytorps gärde") throw new Error("Unexpected Nytorps gärde park page");
      return facilityPageText($, "Nytorpsbadet").some(line => /\bHär finns kiosk och omklädningsbyggnader\./iu.test(line));
    });
    if (kiosk) section.amenities.cafe = { available: true, source: fieldSource(nytorpsbadetPark, checkedAt) };
    else if (kiosk === undefined && previous?.amenities.cafe?.source?.url === nytorpsbadetPark) {
      section.amenities.cafe = previous.amenities.cafe;
    }
  }
  if (section.id === "kampementsbadet" && section.environment === "outdoor" &&
      section.amenities.sauna.available === null && !/renover|ombygg/iu.test(section.closure?.text ?? "")) {
    const sauna = await trySource(kampementsbadetInventory, async () => {
      const bytes = await fetchOfficial(kampementsbadetInventory, "bytes");
      const { text } = await extractText(bytes.slice());
      return kampementsbadetReportTitle.test(normal(text[0] ?? "")) &&
        /\bBadet består av\b[^.]+omklädningsrum\s*•\s*bastu\s*•\s*toaletter\b/iu.test(normal(text[6] ?? ""));
    });
    if (sauna) section.amenities.sauna = { available: true, source: fieldSource(kampementsbadetInventory, checkedAt) };
    else if (sauna === undefined && previous?.amenities.sauna?.source?.url === kampementsbadetInventory) {
      section.amenities.sauna = previous.amenities.sauna;
    }
  }
  if (section.environment === "indoor" && !section.closure && section.amenities.sauna.available === null && Object.hasOwn(citySaunas, section.id)) {
    section.amenities.sauna = { available: true, source: fieldSource(citySaunas[section.id], citySaunasReviewedAt) };
  }
  if (section.id === theatre) {
    if (!section.amenities.cafe && section.visit.links.some(link => link.url === eriksdalMaintenance)) {
      const cafe = await trySource(eriksdalMaintenance, async () => {
        const $ = load(await fetchOfficial(eriksdalMaintenance));
        if (normal($("main h1").text()) !== "Frågor och svar om underhållsarbeten på Eriksdalsbadet") {
          throw new Error("Unexpected Eriksdalsbadet maintenance page");
        }
        const answer = accordion($, $("main")).find(([title]) => /köpa fika, frukt eller dricka i caféet/iu.test(title))?.[1];
        return /^Ja, cafeterian kommer att vara öppen under underhållsarbetet\.$/iu.test(normal(answer?.text() ?? ""));
      });
      if (cafe) section.amenities.cafe = { available: true, source: fieldSource(eriksdalMaintenance, checkedAt) };
      else if (cafe === undefined && previous?.amenities.cafe?.source?.url === eriksdalMaintenance) {
        section.amenities.cafe = previous.amenities.cafe;
      }
    }
    const publicDiving = section.visit.notes.some(note => publicDivingHours.test(note));
    if (!publicDiving && section.sources.details?.checkedAt === checkedAt) return;
    const tower = publicDiving ? await trySource(eriksdalVenue, async () => {
      const $ = load(await fetchOfficial(eriksdalVenue));
      return normal($("main h1").text()) === "Eriksdalsbadet" &&
        visitorInfoLines($).some(line => /^Hoppbassäng med hopptorn\.?$/iu.test(line));
    }) : undefined;
    if (tower) section.amenities.divingTower = { available: true, source: fieldSource(eriksdalVenue, checkedAt) };
    else if (tower === undefined && previous?.amenities.divingTower?.source?.url === eriksdalVenue) {
      section.amenities.divingTower = previous.amenities.divingTower;
      if (!publicDiving) section.visit.notes.unshift(...(previous.visit?.notes ?? []).filter(note =>
        publicDivingHours.test(note) || publicDivingRestrictions.test(note)));
    }
  }
  if (section.id !== "hogdalens-simhall") return;
  const pool = section.pools.find(pool => pool.kind === "lap" && pool.length === 25);
  const [lanes, formerRelax] = await Promise.all([
    pool && pool.lanes === undefined ? trySource(hogdalenPoolBuilder, async () => {
      const $ = load(await fetchOfficial(hogdalenPoolBuilder));
      if (!/Högdalens simhall/iu.test($("h1").text())) return null;
      const count = visitorInfoLines($).map(line => line.match(/\bI simhallen finns en 25-metersbassäng med ([1-9]|1\d|sex) banor och hopptorn\b/iu)).find(Boolean)?.[1];
      return count?.toLowerCase() === "sex" ? 6 : Number(count) || null;
    }) : null,
    !section.amenities.relaxArea?.available ? trySource(hogdalenGymProject, async () => {
      const { text } = await extractText(await fetchOfficial(hogdalenGymProject, "bytes"), { mergePages: true });
      const document = normal(text);
      return /Verksamhetsanpassning i Högdalens sim- och idrottshall/iu.test(document) &&
        /På entréplan finns en tomställd lokal som förut varit en relaxavdelning till badet\./iu.test(document);
    }) : false,
  ]);
  if (lanes) Object.assign(pool, { lanes, lanesSource: fieldSource(hogdalenPoolBuilder, checkedAt) });
  else if (lanes === undefined) {
    const priorPool = previous?.pools.find(pool => pool.kind === "lap" && pool.length === 25 && pool.lanesSource?.url === hogdalenPoolBuilder);
    if (priorPool) Object.assign(pool, { lanes: priorPool.lanes, lanesSource: priorPool.lanesSource });
  }
  if (formerRelax) section.amenities.relaxArea = { available: false, source: fieldSource(hogdalenGymProject, checkedAt) };
  else if (formerRelax === undefined && previous?.amenities.relaxArea?.source?.url === hogdalenGymProject) {
    section.amenities.relaxArea = previous.amenities.relaxArea;
  }
}

export function parsePools(entries, source) {
  const numbers = { två: 2, tre: 3, fyra: 4, fem: 5 };
  return entries.flatMap(text => {
    if (/bubbelpool|bubbelbad|plaskdamm/iu.test(text) && !/plaskdamm/iu.test(text)) return [];
    const parts = text.match(/^(?:(?:en|två|tre|fyra|året-runt-öppen)\s+)?(?:\d+\s*[-– ]\s*meters?\s*bassäng|\d+\s*m\s+bassäng|(?:tävling|sim|undervisning|motions|hopp|terapi|varmvatten|barn|lek|plask)\p{L}*bassäng\p{L}*|(?:stora|lilla) bassängen|(?:litet )?(?:äventyrs(?:bad|del)|småbarnsäventyr)|plaskdamm)[^:.,]*/iu);
    if (!parts) return [];
    const name = normal(parts[0]).replace(/\s+(?:är|med vattentemperatur|med|djup|temperatur|vattentemperatur|\d+\s+grader)\b.*$/iu, "")
      .replace(/\s+\d+$/u, tail => new RegExp(tail + "(?:,(?!\\d)|:)", "u").test(text) ? tail : "").trim();
    const length = text.match(/(?<![\d.,x×])(\d{1,2})\s*(?:[-–]\s*meters?\s*bassäng|meter lång|m(?:eters)?\b)/iu)
      ?? name.match(/(?<![\d.,])(\d{1,2})\s+meter$/iu);
    const temperature = text.match(/(?<![\d.,])(\d{2})(?:\s*[-–]\s*(\d{2}))?\s*(?:°\s*C|grader)/iu);
    const low = Number(temperature?.[1]), high = Number(temperature?.[2] ?? temperature?.[1]);
    // Only the city's pool-specific inventory can date a reading. Other callers
    // also use parsePools for fragments of free-form facility descriptions.
    const reading = source && text.match(/(?:\b(?:vatten)?temperatur(?: på)?|meter djup,)\s+(cirka )?(\d{2})(?:\s*[-–]\s*(\d{2}))?\s+grader(?: \(\d{2} grader på torsdagar\))?\.?$/iu);
    const verified = reading && Number(reading[2]) === low && Number(reading[3] ?? reading[2]) === high &&
      !/bastu|lufttemperatur|tidigare|normalt inte/iu.test(text);
    const water = low > 0 && low <= high && high <= 45
      ? { ...(verified && reading[1] && low === high ? { temperatureApproximate: low } : { temperature: [low, high] }),
        ...(verified && { temperatureSource: source }) } : {};
    const lanes = text.match(/\b(\d+)\s+simbanor\b/iu);
    const quantity = numbers[text.toLowerCase().split(" ")[0]];
    const kind = /undervisning|terapi|varm(?:vatten|bassäng)/iu.test(name) ? "teaching" : /hopp/iu.test(name) ? "diving"
      : /äventyr|barn|lek|plask/iu.test(name) ? "leisure" : "lap";
    return [{ name, kind, ...(quantity ? { quantity } : {}), ...(length ? { length: Number(length[1]) } : {}),
      ...water,
      ...(lanes ? { lanes: Number(lanes[1]) } : {}) }];
  });
}

function amenity(entries, expression) {
  const evidence = entries.find(entry => expression.test(entry));
  if (!evidence) return { available: null };
  if (/^(?:ingen|inget|inga|saknar)\s/iu.test(evidence)) return { available: false };
  if (/\b(?:ej|inte) finns\b|\binte (?:någon|något|några)\b/iu.test(evidence)) return { available: false };
  const count = evidence.match(/\b(\d+|två|tre|fyra|fem)\s+(?:stycken\s+)?(?:bastu(?:r)?|bastur|bubbelpooler|bubbelbad)\b/iu);
  const words = { två: 2, tre: 3, fyra: 4, fem: 5 };
  return { available: true, ...(count ? { count: words[count[1].toLowerCase()] ?? Number(count[1]) } : {}) };
}

export function applyEriksdalLaneInventory(section) {
  if (section.id !== theatre || section.environment !== "indoor") return;
  // The city's 2026 indoor inventory lists 14 × 25 m and 10 × 50 m lane capacity.
  const source = fieldSource(`${cityFacilityInventory}#page=36`, "2026-12-03T20:10:49Z");
  for (const pool of section.pools) {
    if (pool.kind !== "lap") continue;
    if (pool.length === 25 && pool.name === "Tävlingsbassängen 25 meter") Object.assign(pool, { lanes: 14, lanesSource: source });
    if (pool.length === 50 && pool.name === "Simbassängen 50 meter") Object.assign(pool, { lanes: 10, lanesSource: source });
  }
}

export async function refreshEriksdalAdventure(section, previous, fetchOfficial, trySource, checkedAt) {
  const url = city + "/trana-gymma-simma/eriksdalsbadet/aventyrsbadet/";
  const name = "Äventyrsbadet";
  const current = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if (normal($("main h1").text()) !== name) throw new Error("Unexpected Eriksdalsbadet adventure page");
    const source = fieldSource(url, checkedAt);
    const opening = accordion($, $("main")).find(([title]) => title === "Öppettider Äventyrsbadet")?.[1];
    const week = parseWeek(opening ? opening.find("p").toArray().flatMap(node => lines($, node)) : []);
    const readings = facilityPageText($, "Fakta om äventyrsbadet")
      .map(line => line.match(/^Vattnet är cirka (\d{2}) grader varmt\.?$/iu)).filter(Boolean);
    const degrees = readings.length === 1 && Number(readings[0][1]);
    return {
      hours: { label: name, kind: "swim", poolName: name, week, notes: [], source },
      ...(degrees > 0 && degrees <= 45 ? { temperature: [degrees, degrees], temperatureSource: source } : {}),
    };
  });
  const hours = current?.hours ?? previous?.hours.find(group => group.poolName === name && group.source.url === url);
  if (hours) section.hours.push(hours);
  const reading = current ?? previous?.pools.find(pool => pool.temperatureSource?.url === url);
  if (!reading?.temperature) return;
  const { temperature, temperatureSource } = reading;
  const adventure = section.pools.find(pool => pool.name === name);
  if (adventure) Object.assign(adventure, { temperature, temperatureSource });
  else section.pools.push({ name, kind: "leisure", temperature, temperatureSource });
}

function groupVisitNotes($, main, id) {
  const title = { [theatre]: "Besök av grupper och skolor", husbybadet: "Föranmäl ert gruppbesök" }[id];
  if (!title) return [];
  const group = accordion($, main).find(([heading]) => heading === title)?.[1];
  if (!group || !/grupp[^.!?]*(?:förbokas via e-post|föranmäla besöket)/iu.test(normal(group.text()))) return [];
  const email = group.find("a[href^='mailto:']").first().attr("href")?.match(/^mailto:([a-z0-9._-]+@stockholm\.se)$/iu)?.[1];
  return email ? [`${id === theatre ? "Grupper och skolor bokar i förväg" : "Gruppbesök föranmäls"} via ${email}.`] : [];
}

function outdoorPoolDepthNotes(facts, pools, id) {
  const measurement = String.raw`(\d{1,3}(?:[.,]\d+)?(?:[–-]\d{1,3}(?:[.,]\d+)?)? (?:meter|cm))`;
  const listedDepth = new RegExp(String.raw`^, (?:\d{1,2} meter lång, )?djup ${measurement}\.?$`, "iu");
  const sentenceDepth = new RegExp(String.raw`^ är ${measurement} djup\.?$`, "iu");
  const coveredDepth = new RegExp(String.raw`^ med tält över sig\.\s*Djup ${measurement}, temperatur \d{2} grader\.?$`, "iu");
  return pools.flatMap(pool => {
    const covered = id === yearRound && pool.length === 50;
    const name = pool.name.toLocaleLowerCase("sv");
    const depths = facts.filter(line => line.toLocaleLowerCase("sv").startsWith(name)).flatMap(line => {
      const description = line.slice(pool.name.length);
      const depth = (listedDepth.exec(description) ?? sentenceDepth.exec(description) ?? (covered && coveredDepth.exec(description)))?.[1];
      return depth ? [depth.replaceAll("-", "–").replaceAll(".", ",")] : [];
    });
    if (!depths.length || depths.some(depth => depth !== depths[0])) return [];
    const title = covered ? "50-metersbassängen har tält över sig"
      : pool.name.charAt(0).toLocaleUpperCase("sv") + pool.name.slice(1).replace(/ avsedd för motionssim och lek$/iu, "");
    return [`${title}. Djup ${depths[0]}.`];
  });
}

const cityIndoorDepths = {
  "farsta-simhall": ["Farsta simhall", [
    ["25-metersbassängen", /^25-metersbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter[.] Temperatur/iu],
    ["Undervisningsbassängen", /^Undervisningsbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter[.] Temperatur/iu],
  ]],
  "tensta-simhall": ["Tensta simhall", [
    ["25-metersbassängen", /^25-metersbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter, temperatur/iu],
    ["Undervisningsbassängen", /^Undervisningsbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter, temperatur/iu],
  ]],
  sandsborgsbadet: ["Sandsborgsbadet", [
    ["25-metersbassängen", /^25-metersbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter, temperatur/iu],
  ]],
  "forsgrenska-badet": ["Forsgrénska badet", [
    ["25-metersbassängen", /^En 25-metersbassäng, djup ([0-9,]+) meter[–-]([0-9,]+) meter[.]/iu],
  ]],
  "husbybadet": ["Husbybadet", [
    ["25-metersbassängen", /^25-metersbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter, temperatur/iu],
    ["Undervisningsbassängen", /^Undervisningsbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter, temperatur/iu],
  ]],
  "hogdalens-simhall": ["Högdalens simhall", [
    ["25-metersbassängen", /^25-metersbassäng ([0-9,]+)[–-]([0-9,]+) meter djup,/iu],
    ["Undervisningsbassängen", /^Undervisningsbassäng ([0-9,]+)[–-]([0-9,]+) meter djup,/iu],
    ["Småbarnsäventyret", /^Litet småbarnsäventyr för små barn, ([0-9,]+) meter djup,/iu],
  ]],
  "skarholmens-simhall": ["Skärholmens simhall", [
    ["25-metersbassängen", /^25-metersbassäng[.] Djup ([0-9,]+)[–-]([0-9,]+) meter, temperatur/iu],
    ["Undervisningsbassängen", /^Undervisningsbassäng[.] Djup ([0-9,]+) meter, temperatur/iu],
    ["Plaskdammen", /^Plaskdamm[.] Djup ([0-9,]+) meter, temperatur/iu],
  ]],
};

export function cityIndoorDepthNotes(item, title, facts) {
  const match = cityIndoorDepths[item.id];
  if (!match || item.environment !== "indoor" || title !== match[0] ||
      item.url !== city + "/trana-gymma-simma/" + item.id + "/") return [];
  return match[1].flatMap(([name, pattern]) => {
    const values = new Set(facts.flatMap(line => {
      const row = pattern.exec(line);
      if (!row) return [];
      const [, low, high = low] = row;
      const a = Number(low.replace(",", ".")), b = Number(high.replace(",", "."));
      if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || a > b || b > 10) return [];
      return [a === b ? low : low + "–" + high];
    }));
    return values.size === 1 ? [name + ": " + [...values][0] + " m djup."] : [];
  });
}

function akeshovVisitorDetails(item, facts, ordinary) {
  if (item.id !== "akeshovs-simhall" || item.environment !== "indoor" ||
    item.url !== city + "/trana-gymma-simma/akeshovs-simhall/") return [];
  const descriptions = facts.flatMap(text => {
    const match = text.match(/^((?:25-metersbassäng|Undervisningsbassäng) [12]): (Djup \d,\d[–-]\d,\d meter|Höj- och sänkbar från 0 till \d,\d meter), temperatur \d{2} grader[.]$/u);
    return match ? [[match[1], match[2]]] : [];
  });
  const details = [...Map.groupBy(descriptions, ([name]) => name)].flatMap(([name, matches]) =>
    new Set(matches.map(([, detail]) => detail)).size === 1 ? [name + ": " + matches[0][1] + "."] : []);
  if (ordinary.some(line => /(?:^|\s)äventyrsbadet \(för barn 0[–-]6 år\)/iu.test(line))) {
    details.push("Äventyrsbadet är avsett för barn 0–6 år.");
  }
  return details;
}

// A source can describe a full-pool play interval in a lap-opening row.
// Keep those intervals available to families without claiming a swimming lane.
function splitStockholmPlayOnly($, item, source, heading, hours, exceptions, notices) {
  const specs = {
    "farsta-simhall": { name: "Farsta simhall", label: "Stora bassängen", day: 6, start: 720, end: 900,
      witness: interval => /^lektid 12[.]00–15[.]00, inget motionssim då$/u.test(interval.note ?? "") },
    "vastertorps-simhall": { name: "Västertorps simhall", label: "Stora bassängen", day: 5, start: 750, end: 900,
      witness: (_interval, group) => group.notes.includes("Lördagar 12.30–15.00 är hela stora bassängen reserverad för hopp och lek och inga simbanor är tillgängliga då.") },
    "sandsborgsbadet": { name: "Sandsborgsbadet", label: "Simhall och gym (ordinarie tider)", day: 5, start: 600, end: 780,
      witness: interval => /^lek i hela bassängen och inget motionssim 10[.]00–13[.]00$/u.test(interval.note ?? "") },
  };
  const spec = specs[item.id];
  if (!spec || item.environment !== "indoor" || heading !== spec.name || item.url !== city + "/trana-gymma-simma/" + item.id + "/" ||
      $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== item.url) return;
  const group = hours.find(row => row.kind === "swim" && row.label === spec.label);
  if (!group || !group.week?.[spec.day]?.some(interval => interval.start <= spec.start && interval.end >= spec.end && spec.witness(interval,group))) return;
  if (item.id === "sandsborgsbadet") {
    // This is the entire single named pool, not multiple family basins.
    const facts = facilityPageText($, "Fakta om anläggningen");
    if (!facts.some(line => /^25-metersbassäng[.] Djup 0,7–1,4 meter, temperatur cirka 30 grader[.]$/u.test(line))) return;
    group.poolKind = "lap";
    group.poolLength = 25;
  } else if (group.poolKind !== "lap") return;
  const cut = (windows, start, end) => windows.flatMap(window => {
    if (window.end <= start || window.start >= end) return [window];
    const { note, ...interval } = window;
    const remaining = note && !spec.witness(window,group) ? { ...interval, note } : interval;
    return [{ ...remaining, end: Math.min(window.end,start) }, { ...remaining, start: Math.max(window.start,end) }]
      .filter(row => row.start < row.end);
  });
  // Combined swim/gym groups initially share the same week array.
  group.week = group.week.map((day,index) => index === spec.day ? cut(day,spec.start,spec.end) : day);
  const play = { label: "Lek i stora bassängen", kind: "swim", poolKind: "leisure",
    week: days.map((_, index) => index === spec.day ? [{ start: spec.start, end: spec.end }] : []), notes: [], source };
  hours.push(play);
  if (item.id !== "farsta-simhall" || !/^2026-12-22$/.test($("main .last-updated time").attr("datetime") ?? "")) return;
  const header = $("main h2").filter((_, node) => normal($(node).text()) === "Ändringar för stora bassängen på jullovet");
  const text = normal(header.next("p").text());
  if (header.length !== 1 || text !== "Tisdagen 5 januari kl. 13-15 och onsdagen 6 januari 12-15 är det bara lek i stora bassängen för jullovslediga barn och ungdomar.") return;
  for (const [date,start,end] of [["2027-01-05",780,900],["2027-01-06",720,900]]) {
    if (source.checkedAt.slice(0,10) > date || !group.week[weekday(date)]?.some(interval => interval.start <= start && interval.end >= end)) continue;
    exceptions.push({ from:date,to:date,label:group.label,kind:"swim",intervals:cut(group.week[weekday(date)],start,end) });
    exceptions.push({ from:date,to:date,label:play.label,kind:"swim",intervals:[{ start,end,restricted:true,note:"Endast lek för jullovslediga barn och ungdomar" }] });
    notices.push({ from:date,to:date,url:item.url,text });
  }
}

// The unchanged five-item competition list was the November–December
// 2026 programme. Its dates are also corroborated by the 2026 Hammarby
// calendar and Svensk Simidrott season programme; do not make a new 2027 event.
// https://www.hammarbysimidrott.se/kalender/2026/november
// https://www.hammarbysimidrott.se/kalender/2026/december
// https://svensksimidrott.se/download/18.648bafd71a1a170d2926aef3/1793957591032/Sasongskalender%202026-2027_6_nov_2026.pdf
const eriksdal2026CompetitionTexts = [
  "14–15 november: Movember Cup vattenpolo (50 meter)",
  "21–22 november: Nordiskt mästerskap, U18 vattenpolo (50 meter)",
  "28–29 november: USM-Regional simning (25 meter)",
  "5–6 december: USM grundserie vattenpolo (50 meter)",
  "12–13 december: Nordic Waterpolo League (50 meter)",
];
function anchorEriksdalCompetitionNotices(item, heading, notices) {
  if (item.id !== "eriksdalsbadet" || item.environment !== "indoor" ||
      item.url !== city + "/trana-gymma-simma/eriksdalsbadet/" || heading !== "Eriksdalsbadet" ||
      !eriksdal2026CompetitionTexts.every(text => notices.some(n => n.url === item.url && n.text === text))) return;
  for (const notice of notices) {
    if (notice.url === item.url && eriksdal2026CompetitionTexts.includes(notice.text)) {
      // Historical published planned restriction, not a claim of actual closure.
      [notice.from, notice.to] = dateSpan(notice.text, 2026);
    }
  }
}

export function parseSection(html, item, checkedAt, extras = {}) {
  const $ = load(html);
  const main = $("main");
  const source = fieldSource(item.url, checkedAt);
  if (main.find("h1").length !== 1) throw new Error("Facility header missing");
  const hoursRoot = $("h2").filter((_index, element) => normal($(element).text()) === "Öppettider").first().parent();
  const groups = accordion($, hoursRoot);
  const hours = groups.filter(([label]) => /ordinarie/iu.test(label))
    .flatMap(([label, container]) => parseHours($, container, label, source));
  const visitorGuidance = facilityPageText($, "Bra att veta");
  const teachingPoolClosure = visitorGuidance.map(line => line.match(
    /^(?:Under simskolan är undervisningsbassängen upptagen|Undervisningsbassängen är stängd för allmänheten när det är (?:simskola|simundervisning))\./iu)?.[0]).find(Boolean);
  if (teachingPoolClosure) {
    for (const group of hours.filter(group => group.poolKind === "teaching")) group.notes.push(teachingPoolClosure);
  }
  if (hoursRoot.find(".regular-opening-hours-list").length) {
    const text = hoursRoot.find(".regular-opening-hours-list dt").toArray().map(element => normal($(element).text() + " " + $(element).next("dd").text()));
    const week = parseWeek(text);
    const restricted = item.id === "stora-skondals-bassangbad";
    const receptionHours = item.environment === "outdoor" && main.find("li").toArray().some(element =>
      /^(?:Du får (?:träna och )?simma|Aktivitet möjlig) en halvtimme efter receptionens stängning\.$/iu.test(normal($(element).text())));
    if (week.every(day => day !== null)) {
      hours.push({ label: "", kind: "swim", week: week.map(day => day.map(interval => ({
        ...interval,
        ...(restricted && { restricted: true }),
        ...(receptionHours && { end: Math.min(1440, interval.end + 30) }),
      }))), notes: restricted ? ["Tillträde för personer med funktionsnedsättning och deras gäster."] : [], source });
      if (receptionHours) hours.push({ label: "Insläpp", kind: "entry", week, notes: [], source });
    }
  }
  const heading = normal(main.find("h1").text());
  const lead = main.find("p").toArray().slice(0, 8).map(node => normal($(node).text()));
  const alvsjobadetClosure = item.id === "alvsjobadet" ? lead.find(text => alvsjobadetSeasonClosure.test(text)) : undefined;
  const closureText = alvsjobadetClosure ?? (/stängd för renovering/iu.test(heading) ? lead.find(text => /har stängt|är stängd/iu.test(text)) ?? heading
    : lead.find(text => /^(?:anläggningen|simhallen|badet|utomhusbadet) (?:är|har) stäng(?:d|t) (?:för säsongen|tills vidare|tillsvidare|för renovering)|^stängt för säsongen|^badet renoveras och är stängt/iu.test(text)));
  const closureYear = closureText?.match(/\b(?:stängt|säsongen) (20\d{2})\b/iu)?.[1];
  const closure = closureText ? { text: closureText, url: item.url, ...(closureYear ? { to: closureYear + "-12-31" } : {}) } : undefined;
  if (!closure && !hours.some(group => group.kind === "swim") && item.id !== "nalstabadet-outdoor-directory") {
    throw new Error("Unrecognized public opening hours");
  }
  const holidayGroup = groups.find(([label]) => /helgdagar/iu.test(label));
  const year = Number(checkedAt.slice(0, 4));
  const notices = groups.filter(([label]) => /driftstatus|avvikande|tävling|ändrade|tillfällig/iu.test(label)).flatMap(([, body]) =>
    body.find("p, li").toArray().flatMap(node => lines($, node)).filter(line =>
      /(?:stäng|öppet|underhåll|tävling|upptagen|\b\d{1,2}\s*[-–]?\s*(?:\d{1,2}\s+)?(?:januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december)\b)/iu.test(line)
        && !/bassängschema|boka|klicka|här hittar|ingen rapporterad/iu.test(line))
      .map(text => {
        const [from, to] = dateSpan(text, year);
        return { text, url: item.url, ...(from ? { from, to } : {}) };
      }));
  anchorEriksdalCompetitionNotices(item, heading, notices);
  const alertDetails = [];
  let saunaOperatingNormally = false;
  for (const top of main.find("h2").toArray()) {
    const title = normal($(top).text());
    if (/^vi öppnar senare\b/iu.test(title)) {
      const text = normal($(top).next("p").text());
      const override = laterOpeningOverride(text, item.name, year);
      if (override) {
        alertDetails.push(override);
        notices.unshift({ text, url: item.url, from: override.from, to: override.to });
      }
    }
    if (item.id === "beckomberga-simhall" && item.environment === "indoor" &&
        item.url === city + "/trana-gymma-simma/beckomberga-simhall/" && heading === "Beckomberga simhall" &&
        /^Stängt 21[–-]22 december på grund av underhåll$/iu.test(title) &&
        main.find(".last-updated time").attr("datetime") === "2026-12-15") {
      const text = normal($(top).next("p").text());
      if (/^Måndag 21 december och tisdag 22 december håller Beckomberga sim- och idrottshall stängt på grund av planerat elunderhåll\.$/iu.test(text)) {
        const [from, to] = dateSpan(text, 2026);
        alertDetails.push({ from, to, intervals: [] });
        notices.unshift({ text, url: item.url, from, to });
      }
    }
    if (/pågående underhåll|driftstörning i|stängd för renovering|stängt för renovering|stängda \d|vi stänger tidigare/iu.test(title)) {
      const detail = $(top).next("p");
      const text = detail.length ? normal(detail.text()) : title;
      const [from, to] = dateSpan(text, year);
      const closingTime = text.match(/stänger[^.]*?klockan\s+(\d{1,2}[.:]\d{2})/iu);
      const twoDates = title.match(/(\d{1,2})\s+och\s+(\d{1,2}\s+[\p{L}]+)/u);
      const separate = twoDates && namedDate(twoDates[2], year);
      const exactDates = separate ? [separate.slice(0, 8) + twoDates[1].padStart(2, "0"), separate] : [];
      if (exactDates.length && closingTime) for (const date of exactDates) {
        alertDetails.push({ from: date, to: date, cap: minute(closingTime[1]) });
      }
      const gihDate = item.id === "gih-badet" && title.match(/^Bassängerna stängda (\d{1,2}\s+\p{L}+)$/iu);
      const gihClosed = gihDate && from && from === to && namedDate(gihDate[1], year) === from
        && text.match(/^(måndagen|tisdagen|onsdagen|torsdagen|fredagen|lördagen|söndagen)\s+(\d{1,2}\s+\p{L}+)\s+är våra bassänger stängda för allmänheten\./iu);
      const gihWeekdays = ["söndagen", "måndagen", "tisdagen", "onsdagen", "torsdagen", "fredagen", "lördagen"];
      const matchingGihClosure = gihClosed && namedDate(gihClosed[2], year) === from
        && gihClosed[1].toLowerCase() === gihWeekdays[new Date(from).getUTCDay()];
      if (from && to && (/alla bassänger stängda/iu.test(text) || matchingGihClosure)) {
        alertDetails.push({ from, to, kind: "swim", intervals: [] });
      }
      if (item.id === "farsta-simhall" && /^bassängerna stängda\b/iu.test(title)) {
        saunaOperatingNormally ||= $(top).nextUntil("h2, h3", "p").toArray()
          .some(paragraph => /\bbastu är igång precis som vanligt\b/iu.test(normal($(paragraph).text())));
      }
      if (!/driftstörning i äventyrsbadet/iu.test(title) || /stängd|stänger|stängda/iu.test(text)) {
        const notice = { text, url: item.url };
        if (exactDates.length) notices.unshift(...exactDates.map(date => ({ ...notice, from: date, to: date })));
        else if (from && to) notices.unshift({ ...notice, from, to });
        else notices.unshift({ ...notice, ...(/pågående underhåll|driftstörning i|stäng[dt] för renovering/iu.test(title) ? { ongoing: true } : {}) });
      }
    }
  }
  const exceptions = [...alertDetails, ...notices.flatMap(notice => {
    if (!notice.from || !notice.to || /bassäng|bastu|gym|omkläd|tävling|duschar/iu.test(notice.text)) return [];
    if (/\b(?:simhallen|anläggningen|utomhusbadet)\b.*\bstäng[dt]/iu.test(notice.text)) {
      return [{ from: notice.from, to: notice.to, kind: "swim", intervals: [] }];
    }
    return [];
  })];
  splitStockholmPlayOnly($, item, source, heading, hours, exceptions, notices);
  if (item.id === "hogdalens-simhall" && item.environment === "indoor" && heading === "Högdalens simhall" &&
      item.url === city + "/trana-gymma-simma/hogdalens-simhall/" && $("link[rel=canonical]").attr("href") === item.url &&
      main.find(".last-updated time").attr("datetime") >= "2026-12-21" &&
      main.find(".last-updated time").attr("datetime") <= "2027-01-10" &&
      source.checkedAt.slice(0,10) <= "2027-01-10") {
    const title = main.find("h2").filter((_, node) => normal($(node).text()) === "Jullovstider i undervisningsbassängen");
    const actual = "Fram till och med 10 januari gäller samma öppettider i undervisningsbassängen som i stora bassängen. Den 28–30 december och 4–6 januari klockan 17.10–18.50 kan simskola dock komma att använda undervisningsbassängen.";
    const large = hours.find(group => group.kind === "swim" && group.label === "Stora bassängen" && group.poolKind === "lap");
    const teaching = hours.find(group => group.kind === "swim" && group.label === "Undervisningsbassängen" && group.poolKind === "teaching");
    if (title.length === 1 && normal(title.next("p").text()) === actual && large && teaching && holidayGroup) {
      // The named teaching pool follows the main pool's published holiday
      // hours, but not its lane/hopptorn notes. Resolve holiday closure and
      // cap BEFORE recording the precise override.
      const context = { hours, holidays: holidays($, holidayGroup[1]), exceptions: exceptions.slice(), closure };
      const school = date => (date >= "2026-12-28" && date <= "2026-12-30") ||
        (date >= "2027-01-04" && date <= "2027-01-06");
      for (let date = "2026-12-21"; date <= "2027-01-10"; date = addDays(date,1)) {
        const largeWindows = hoursFor(context, large, date, "se");
        if (largeWindows === null) {
          exceptions.push({ from:date,to:date,label:teaching.label,kind:teaching.kind,unconfirmed:true });
          continue;
        }
        const intervals = largeWindows.flatMap(({start,end,restricted}) => {
          const value = { start,end,...(restricted && {restricted:true}) };
          if (!school(date)) return [value];
          return [{...value,end:Math.min(end,1030)},{...value,start:Math.max(start,1130)}].filter(w=>w.start<w.end);
        });
        exceptions.push({ from:date,to:date,label:teaching.label,kind:teaching.kind,intervals });
        if (school(date)) notices.push({ from:date,to:date,url:item.url,
          text:"Undervisningsbassängen kan vara upptagen av simskola kl. 17.10–18.50. Kontrollera tillgängligheten på plats." });
      }
    }
  }
  const inventory = main.find("h2").filter((_index, element) => normal($(element).text()) === "Fakta om anläggningen").first();
  const hiddenFacts = "[hidden],[aria-hidden=true i],[inert],template,noscript";
  const visible = inventory.nextUntil("h2").not(hiddenFacts).clone();
  visible.find(hiddenFacts).remove();
  const facts = visible.toArray().flatMap(element => element.name === "ul"
    ? $(element).children("li").toArray().map(node => normal($(node).text())) : lines($, element));
  const detail = extras.poolsHtml ? load(extras.poolsHtml) : null;
  const poolSections = detail ? detail("main h2").toArray().flatMap(element => {
    const title = normal(detail(element).text());
    if (!/bassäng|bubbelpool|äventyrsbad/iu.test(title) || /schema|utomhus|underhåll/iu.test(title)) return [];
    return [{ title, contents: detail(element).nextUntil("h2") }];
  }) : [];
  const poolDetails = poolSections.map(({ title, contents }) => normal(title + ". " + contents.text()));
  const canonical = $("link[rel=canonical]");
  const poolSource = canonical.length === 1 && canonical.attr("href") === item.url &&
    item.url === city + "/trana-gymma-simma/" + item.id + "/" && !inventory.closest(hiddenFacts).length ? source : undefined;
  const pools = [...parsePools(facts, poolSource), ...parsePools(poolDetails)];
  const whirlpoolSite = { "farsta-simhall": "Farsta simhall", "skarholmens-simhall": "Skärholmens simhall" }[item.id];
  if (whirlpoolSite && heading === whirlpoolSite && item.environment === "indoor" &&
      item.url === city + "/trana-gymma-simma/" + item.id + "/" &&
      facts.some(line => /^Bubbelpool[.]$/iu.test(line)) &&
      !pools.some(pool => /^bubbelpool\b/iu.test(pool.name))) {
    pools.push({ name: "Bubbelpool", kind: "leisure" });
  }
  if (item.id === "eriksdalsbadets-utomhusbassanger") {
    const lap = pools.find(pool => pool.length === 50 && /\bmotionssim\b/iu.test(pool.name));
    if (lap) lap.kind = "lap";
  }
  if (item.id === "vastertorps-simhall") {
    const length = lead.map(line => line.match(/\b(\d{1,2})-meters undervisningsbassäng\b/iu)).find(Boolean);
    const teaching = pools.find(pool => /^undervisningsbassäng$/iu.test(pool.name));
    if (teaching && length) teaching.length ??= Number(length[1]);
  }
  const laneInventory = cityLapLanes[item.id];
  if (laneInventory) {
    const lapPools = pools.filter(pool => pool.kind === "lap" && pool.length === (laneInventory.length ?? 25) && pool.quantity === undefined);
    if (lapPools.length === laneInventory.pools) for (const pool of lapPools) {
      if (pool.lanes !== undefined) continue;
      pool.lanes = laneInventory.count;
      pool.lanesSource = fieldSource(laneInventory.url ?? `${cityFacilityInventory}#page=${laneInventory.page}`,
        laneInventory.checkedAt ?? "2026-12-03T19:21:55Z");
    }
  }
  if (item.id === yearRound && main.find(`img[src*='${nalstabadetLapPhoto}']`).length) {
    const lap = pools.find(pool => pool.kind === "lap" && pool.length === 50);
    if (lap && lap.lanes === undefined) {
      // The City's photograph shows eight lengthwise lanes between the outer ropes.
      lap.lanes = 8;
      lap.lanesSource = fieldSource(city + nalstabadetLapPhoto, "2026-12-03T19:56:50Z");
    }
  }
  const vanadisChildPool = item.id === "vanadisbadet" && item.environment === "outdoor"
    && pools.some(pool => pool.kind === "lap" && pool.length === 25)
    && pools.some(pool => /^plaskbassäng\b/iu.test(pool.name))
    && pools.find(pool => /^barnbassäng$/iu.test(pool.name));
  const vanadisBuilderLength = vanadisChildPool && vanadisChildPool.length === undefined;
  if (vanadisBuilderLength) vanadisChildPool.length = 10;
  const jarvabadetLayout = item.id === "jarvabadet" && facts.some(line =>
    /^Badet har tre bassänger, en motionsbassäng, en undervisningsbassäng och en plaskpool\b/iu.test(line));
  if (jarvabadetLayout) {
    const lap = pools.find(pool => /^motionsbassäng(?:en)?$/iu.test(pool.name));
    const teaching = pools.find(pool => /^undervisningsbassäng(?:en)?$/iu.test(pool.name));
    if (lap) {
      lap.length ??= 25;
      if (lap.lanes === undefined && main.find(`img[src='${new URL(jarvabadetLapPhoto).pathname}']`).length) {
        // The city's photo shows eight lane target markings on the fixed dividing wall.
        lap.lanes = 8;
        lap.lanesSource = fieldSource(jarvabadetLapPhoto, "2026-12-03T19:25:32Z");
      }
    }
    if (teaching) teaching.length ??= 12.5;
    const splash = pools.find(pool => /^plask/iu.test(pool.name));
    if (splash) splash.length ??= 13;
    else pools.push({ name: "Plaskpool", kind: "leisure", length: 13 });
  }
  const links = safeLinks($, main);
  if (detail) links.push(...safeLinks(detail, detail("main")));
  const womensSwimming = item.id === "tensta-simhall"
    ? main.find("h3").filter((_, node) => normal($(node).text()) === "Öppettider för kvinnosim").first() : $();
  const womensGroup = number => womensSwimming.nextUntil("h3", "h4").filter((_, node) => normal($(node).text()) === "Grupp " + number)
    .first().nextUntil("h3, h4");
  const womensBooking = safeLinks($, womensGroup(2)).find(link =>
    link.url === "https://motionerawebbutik.stockholm.se/ticketshop/simhall");
  if (womensBooking) womensBooking.title = "Boka kvinnosim (grupp 2)";
  const schedules = [...new Map(links.filter(link => /bassängschema|schema\s.*(?:bassäng|simhopp)|bassangschema/iu.test(link.title + " " + link.url)
    && !/öppettider|#/.test(link.url)).map(link => [link.url, link])).values()].map(link => {
    const datedYear = link.title.match(/\b20\d{2}\b/u)?.[0];
    const [from, to] = datedYear ? dateSpan(link.title, Number(datedYear)) : [];
    const length = Number(link.title.match(/\b(25|50)[- ]meter/iu)?.[1]) || undefined;
    return { ...link, ...(from && to && from < to ? { from, to } : {}), ...(length ? { length } : {}) };
  });
  const booking = [...new Map(links.filter(link => /aktivitetsbokningen\.stockholm\.se|\/ticketshop\/|\/simskola\//iu.test(link.url)
    && !link.url.endsWith("simhallarna/")).map(link => [link.url, womensBooking?.url === link.url ? womensBooking : link])).values()].slice(0, 6);
  const address = item.address ?? normal(lines($, main.find("h3, h2").filter((_index, element) =>
    normal($(element).text()) === "Besöksadress").first().next().find("li").first())[0] ?? "");
  const count = facts.join(" ").match(/\b(\d+|två|tre|fyra|fem) bassänger\b/iu);
  const numbers = { två: 2, tre: 3, fyra: 4, fem: 5 };
  const venueLead = item.id === "vallingby-simhall" || item.id === "eriksdalsbadets-utomhusbassanger" ? [] : lead;
  const scopeEvidence = [...facts, ...poolDetails, ...venueLead];
  const visitorInfo = visitorInfoLines($);
  const amenities = {
    ...visitorAmenities([...scopeEvidence, ...visitorInfo, ...(detail ? visitorInfoLines(detail) : [])]),
    sauna: amenity(scopeEvidence, /\b(?:torr|ång)?bastu(?:r|n|ar)?\b/iu),
    hotTub: amenity(scopeEvidence, /\bbubbelpool(?:er|en)?\b|\bbubbelbad\b/iu),
    gym: hours.some(group => group.kind === "gym") ? { available: true } : amenity(scopeEvidence, /\bgym(?:met)?\b/iu),
    classes: amenity([...scopeEvidence, ...groups.map(([label]) => label)], /\bgruppträning(?:ssal|spass)?\b|\bvattengympa\b|\bträningspass\b/iu),
  };
  if (item.id === "eriksdalsbadets-utomhusbassanger" && facts.some(line => /^Bastu\.?$/iu.test(line))) {
    amenities.sauna = { available: true, source };
  }
  const nalstaMotion = item.id === yearRound && visitorGuidance.find(line =>
    /^I anslutning till badet ligger Nälsta Motion där gruppträning och bastu finns\.$/iu.test(line));
  if (nalstaMotion) {
    amenities.sauna = { available: true, source };
    amenities.classes = { available: true, source };
  }
  if (item.id === yearRound && hours.some(group => group.kind === "gym")) amenities.gym.source = source;
  const cityCafe = item.environment === "indoor" && Object.hasOwn(cityCafes, item.id) && cityCafes[item.id];
  if (cityCafe) amenities.cafe ??= { available: true, source: fieldSource(cityCafeReport, cityCafeReviewedAt) };
  if (notices.some(notice => /bubbelpoolen.*stängda/iu.test(notice.text) && !notice.to)) {
    amenities.hotTub = { available: false, source };
  }
  if (notices.some(notice => /bastu är igång/iu.test(notice.text))) amenities.sauna = { available: true, source };
  if (amenities.sauna.available === null && saunaOperatingNormally) amenities.sauna = { available: true, source };
  const confirmedKiosk = item.environment === "outdoor" && outdoorRefreshmentKiosks.has(item.id)
    && facilityPageText($, "Bra att veta").some(line => /^Det finns en kiosk på området som drivs i privat regi\.$/iu.test(line));
  if (item.environment === "outdoor" &&
      (confirmedKiosk || facts.some(line => /^servering(?: som ligger i anslutning till badet\.)?$/iu.test(line)))) {
    amenities.cafe = { available: true, source };
  }
  const divingTower = facts.find(line => /^Hopptorn på \d+(?:[,.]\d+)? meter\.?$/iu.test(line));
  if (divingTower) amenities.divingTower = { available: true, source };
  // GIH's tower is independently documented. The city only specifies springboard heights.
  if (item.id === "gih-badet" && item.environment === "indoor" && item.url === city + "/trana-gymma-simma/gih-badet/") {
    amenities.divingTower ??= { available: true, source: fieldSource("https://thatsup.se/stockholm/aktivitet/gih-badet", "2026-12-28T00:29:08Z") };
  }
  const swimmingFloorAccess = item.id === "vastertorps-simhall" && visitorInfo.find(line =>
    /^Simhallen ligger på ett helt separat plan, utan hiss eller ramp\./iu.test(line));
  if (swimmingFloorAccess) amenities.accessible = { available: false, source };
  const photos = venuePhotos($, item, source.url);
  if (detail) photos.push(...venuePhotos(detail, item, extras.poolsUrl));
  const uniquePhotos = [...new Map(photos.map(photo => [new URL(photo.url).pathname.replace(/^.*?(?=\/(?:siteassets|filer)\/)/u, ""), photo])).values()];
  const poolDetailNotes = detail ? poolSections.flatMap(({ title, contents }) =>
    contents.find("li").toArray().map(node => normal(detail(node).text()))
      .filter(note => note.length < 230 && (/bassänglift/iu.test(note) || namedIndoorPool.test(title) && indoorPoolDepth.test(note)))
      .map(note => title + " – " + note))
    : (extras.priorPoolNotes ?? []).filter(note => namedIndoorPool.test(note.split(" – ", 1)[0]));
  const accessDetails = facilityPageText($, "Mer om tillgängligheten");
  const accessEquipment = accessDetails.filter(note =>
    /^(?:lyft till (?:bassängerna|stora bassängen|stora \(50-meters\) bassängen)|mobil lyft|duschstol (?:på|utan) hjul|duschstol\/pall utan hjul|duschsängar på hjul|hörselslinga i 25-metersbassängen och i aktivitetssalarna)$/iu.test(note) &&
      !(note === "Lyft till stora (50-meters) bassängen" && poolDetailNotes.some(detail => /^Simbassängen 50 meter – .*\bbassänglift\b/iu.test(detail))));
  const accessibility = ["För dig som har en funktionsnedsättning", "För dig med funktionsnedsättning"]
    .flatMap(title => facilityPageText($, title));
  const accessibleToilets = accessibility.filter(note =>
    /^(?:Tillgänglig toalett|Toalett med plats för eldriven rullstol)\.?$/iu.test(note));
  if (accessibleToilets.length && amenities.accessible?.available !== false) {
    amenities.accessible = { available: true, source };
  }
  const assistanceDogRules = accessibility.filter(note =>
    /^Ledar- och assistanshundar är välkomna, dock inte i dusch och bassängutrymmen\.(?: Förvaring av dessa hundar är också möjlig\.)?$/iu.test(note));
  const visitOffers = groupVisitNotes($, main, item.id);
  const practicalRules = facilityPageText($, "Bra att veta");
  if (item.id === "husbybadet" && item.url === city + "/trana-gymma-simma/husbybadet/" &&
      practicalRules.includes("Du kan sitta och äta eller fika egen mat inne i badet.")) {
    visitOffers.push("Du får äta medhavd mat inne i badet.");
  }
  if (item.id === "hogdalens-simhall" && item.url === city + "/trana-gymma-simma/hogdalens-simhall/" &&
      practicalRules.includes("Dusch och ombyte är tillåtet i 30 minuter efter stängningstid.")) {
    visitOffers.push("Dusch och ombyte är tillåtna 30 minuter efter stängning; det förlänger inte badtiden.");
  }

  if (item.id === theatre) {
    visitOffers.push(...accessibility.filter(note => /^Tillgänglig entré och entréhall\.?$/iu.test(note)));
    if (facilityPageText($, "Motionskurser för dig som har en funktionsnedsättning").some(line =>
      /^Vi erbjuder motionskurser som är anpassade för dig som har en funktionsnedsättning\. Du hittar mer information och bokar kursen i Aktivitetsbokningen\. Du kan också prata med oss i receptionen eller i bad- och servicedisken för att få hjälp eller tips\.$/iu.test(line))) {
      visitOffers.push("Du kan få hjälp med anpassade motionskurser i receptionen eller vid bad- och servicedisken. Kurserna bokas i Aktivitetsbokningen.");
    }
  }
  if (item.id === "gih-badet" && visitorGuidance.some(line =>
    /^Vi erbjuder dig med Fysisk aktivitet på recept ett gratis samtal och rundvandring i anläggningen\. Boka i vår reception eller ring oss!$/iu.test(line))) {
    visitOffers.push("Du som har fysisk aktivitet på recept kan boka ett kostnadsfritt samtal och en rundvandring per telefon eller i receptionen.");
  }
  if (item.id === "beckomberga-simhall" && visitorGuidance.some(line =>
    /^Motionskurser för personer som har en funktionsnedsättning finns på flera av Stockholms stads simhallar\. Även på Beckomberga\.$/iu.test(line))) {
    visitOffers.push("Beckomberga simhall erbjuder motionskurser för personer med funktionsnedsättning.");
  }
  if (cityCafe) visitOffers.push(`${cityCafe} finns i anläggningen.`);
  const visitNotes = item.environment === "outdoor" ? outdoorSwimmingGuidance($, item.id) : [];
  const outdoorVenueUrl = city + "/hitta-utomhusbassang/utomhusbassang/" + item.id;
  const exactOutdoorPage = item.environment === "outdoor" && item.url === outdoorVenueUrl + "/" &&
    ["", "/"].some(suffix => $("head link[rel=canonical]").attr("href") === outdoorVenueUrl + suffix);
  if (exactOutdoorPage) {
    if (item.id === "nytorpsbadet" && facts.includes("Endast utedusch.")) visitNotes.push("Det finns bara utomhusduschar.");
    if (item.id === "jarvabadet") {
      if (facts.includes("Grillplats")) visitNotes.push("Det finns grillplats.");
      if (visitorInfo.some(line => /^Det är inte tillåtet att fotografera eller filma utan tillstånd[.]?$/iu.test(line))) {
        visitNotes.push("Fotografering och filmning kräver tillstånd.");
      }
    }
    if (item.id === "vanadisbadet" || item.id === "kampementsbadet") {
      if (practicalRules.includes("Grillning på området är inte tillåtet.")) visitNotes.push("Grillning är inte tillåten.");
      if (practicalRules.includes("Fotografering är inte tillåtet.")) visitNotes.push("Fotografering är inte tillåten.");
    }
  }
  const exactIndoorPage = item.environment === "indoor" &&
    $("head link[rel=canonical]").attr("href") === item.url;
  if (exactIndoorPage && item.id === "skarholmens-simhall" && main.find("li").toArray().some(node =>
    /^25-metersbassäng[.] Djup 0,9[–-]1,8 meter, temperatur 27 grader [(]29 grader på torsdagar[)][.]$/iu.test(normal($(node).text())))) {
    visitNotes.push("25-metersbassängen håller 27 °C utom på torsdagar, då den håller 29 °C.");
  }
  if (exactIndoorPage && item.id === "vastertorps-simhall") {
    const depths = [
      [/^25-metersbassäng, (\d+,\d+)\s*[–-]\s*(\d+,\d+) meter djup[.] Temperatur \d+ grader[.]$/iu, "25-metersbassängen"],
      [/^Undervisningsbassäng, (\d+,\d+)\s*[–-]\s*(\d+,\d+) meter djup[.] Temperatur \d+ grader[.]$/iu, "Undervisningsbassängen"],
    ];
    for (const [pattern, name] of depths) {
      const matches = visitorInfo.map(line => pattern.exec(line)).filter(Boolean);
      if (matches.length === 1 && Number(matches[0][1].replace(",", ".")) <= Number(matches[0][2].replace(",", "."))) {
        visitNotes.push(name + " är " + matches[0][1] + "–" + matches[0][2] + " meter djup.");
      }
    }
    if (visitorInfo.some(line => /^Torrbastu[.]?$/iu.test(line))) visitNotes.push("Det finns torrbastu.");
    if (visitorInfo.some(line => /^På tisdagar 17[.]00–19[.]00 och torsdagar 17[.]00–21[.]00 finns bara tre simbanor för motionssimning och ingen plats för lek[.] Observera också att hela bassängen är upptagen under en period de dagarna[.]$/iu.test(line))) {
      visitNotes.push("Tisdag kl. 17.00–19.00 och torsdag kl. 17.00–21.00 är det bara motionssim i de öppna delarna. Under en del av tiden är hela bassängen bokad.");
    }
  }
  if (nalstaMotion) visitNotes.push(nalstaMotion);
  if (item.id === "stora-skondals-bassangbad" && item.environment === "outdoor") {
    const outdoorGym = visitorGuidance.find(line => /^I anslutning till badet finns även ett anpassat utegym och motionsspår\.$/iu.test(line));
    if (outdoorGym) visitNotes.push(outdoorGym);
  }
  if (item.environment === "outdoor") {
    visitNotes.push(...visitorGuidance.filter(line =>
      /^Ingen badbevakning förekommer,? men livräddningskunnig personal finns på området under (?:ovanstående )?öppettider(?:na)?\.$/iu.test(line)));
  }
  const variablePoolHours = visitorGuidance.find(line =>
    /^Öppettiderna kan variera på grund av simskola och andra aktiviteter, se separata anslag på anläggningen för mer information\.$/iu.test(line));
  if (variablePoolHours && hours.some(group => group.poolKind === "teaching")) visitNotes.push(variablePoolHours);
  if (item.id === "sandsborgsbadet") {
    if (visitorGuidance.some(line =>
      /^För dig som har en funktionsnedsättning och behöver tillgång till medhjälparrummet rekommenderar vi att du bokar det i förväg\. Ring oss eller boka direkt i receptionen\.$/iu.test(line))) {
      visitNotes.push("Staden rekommenderar att du bokar medhjälparrummet i förväg per telefon eller i receptionen.");
    }
    const dropoff = facilityPageText($, "Besöksadress").map(line => line.match(/\bFärdtjänstadress:\s+([\p{L}][\p{L} .-]{0,70} \d{1,4}[A-Za-z]?)$/iu)?.[1]).find(Boolean);
    if (dropoff) visitNotes.push("Ange " + dropoff + " som adress för färdtjänst.");
  }
  if (womensSwimming.length) {
    const first = normal(womensGroup(1).text());
    if (first.includes("Åldersgräns 11 år.") && first.includes("Kom ihåg att hämta ut din bokningsbiljett senast 12 minuter innan passet börjar.")) {
      visitNotes.push("Kvinnosim grupp 1 är för dig från 11 år. Hämta ut bokad biljett senast 12 minuter före passet.");
    }
    const second = normal(womensGroup(2).text());
    if (womensBooking && second.includes("Bokningen öppnar måndagen samma vecka som passet du vill gå på.") && second.includes("Ingen åldersgräns.")) {
      visitNotes.push("Kvinnosim grupp 2 har ingen åldersgräns. Bokningen öppnar på måndagen samma vecka.");
    }
  }
  if (item.id === "eriksdalsbadets-utomhusbassanger" && visitorGuidance.some(line =>
    /^Utomhusbadet är en rökfri zon, lämnas området erläggs ny avgift\.$/iu.test(line))) {
    visitNotes.push("Du betalar ny entréavgift om du lämnar utebadet och går in igen.");
  }
  if (item.id === yearRound && facilityPageText($, "Priser").some(line =>
    /^Om du har ett kort som gäller på våra vanliga simhallar så gäller det också för Nälstabadet\.$/iu.test(line))) {
    visitNotes.push("Kort som gäller på Stockholms stads vanliga simhallar gäller också på Nälstabadet.");
  }
  if (swimmingFloorAccess) {
    const accessibleToilet = visitorInfo.some(line => /^Toalett med plats för eldriven rullstol \(i entrén\)\.?$/iu.test(line));
    visitNotes.push("Tillgänglighet – Simhallen ligger på ett annat plan utan hiss eller ramp." + (accessibleToilet ? " Entrén har anpassad toalett." : ""));
  }
  if (item.id === "stora-skondals-bassangbad" && item.environment === "outdoor") {
    if (lead.some(line => /Har du en funktionsnedsättning, är du välkommen att hämta ditt badkort på badet\./iu.test(line))) {
      visitNotes.push("Hämta ditt badkort på badet om du har en funktionsnedsättning.");
    }
    visitNotes.push(...visitorGuidance.filter(line =>
      /^Intyg krävs för dig som inte har en synlig funktionsnedsättning\.$|^Kortinnehavaren måste vara med vid varje badtillfälle och får ta med sig upp till fyra medföljande\.?$/iu.test(line))
      .map(line => line.endsWith(".") ? line : line + "."));
    if (visitorGuidance.some(line => /^Tillfälliga begränsningar av en persons funktionsförmåga, som till exempel arm- eller benbrott, är inte en funktionsnedsättning\.$/iu.test(line)) &&
        visitorGuidance.some(line => /^Åldersrelaterade åkommor, som till exempel artros, räknas inte som en funktionsnedsättning\.?$/iu.test(line))) {
      visitNotes.push("Staden undantar tillfälliga skador och åldersrelaterade åkommor när den bedömer rätten till badkort.");
    }
    visitNotes.push(...facts.filter(line => /^Handikapparkering, cirka \d{1,2} platser\.$/iu.test(line)));
  }
  if (item.id === "stora-skondals-bassangbad" && pools.length === 1 && pools[0].kind === "lap" && pools[0].length === 25) {
    const readings = facts.map(line => line.match(/^Temperaturen ligger på cirka (\d{1,2}(?:[.,]\d+)?) grader, beroende på väder och vind\.?$/iu)).filter(Boolean);
    const degrees = readings.length === 1 ? Number(readings[0][1].replace(",", ".")) : 0;
    if (degrees > 0 && degrees <= 45) {
      Object.assign(pools[0], { temperatureApproximate: degrees, temperatureSource: source });
      visitNotes.push("Vattentemperaturen varierar med väder och vind.");
    }
  }
  if (item.id === "hagerstensbadet") {
    const largePool = facts.find(line =>
      /^Stora bassängen är \d+(?:,\d+)? meter lång och \d+(?:,\d+)? meter bred\. Bottendjupet är endast \d+(?:,\d+)?[–-]\d+(?:,\d+)? meter, vilket innebär att dykförbud gäller på Hägerstensbadet\.$/iu.test(line));
    if (largePool) {
      amenities.divingTower = { available: false, source };
      visitNotes.push(largePool);
    }
    const heating = facilityPageText($, "Bra att veta").find(line =>
      /^Bassäng och duschvatten värms upp av solceller och varierar därför i temperatur beroende på väder\.$/iu.test(line));
    if (heating) visitNotes.push(heating);
  }
  if (divingTower) visitNotes.push(divingTower.endsWith(".") ? divingTower : divingTower + ".");
  const divingHours = hoursRoot.find("p").toArray().flatMap(node => lines($, node)).find(line =>
    /^Hopptornet är öppet på (?:måndagar|tisdagar|onsdagar|torsdagar|fredagar|lördagar|söndagar) \d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2}\.?$/iu.test(line));
  if (divingHours) visitNotes.push(divingHours);
  const springboards = facts.find(line => /^Sviktbrädor, på en och tre meters höjd\.$/iu.test(line));
  if (springboards) visitNotes.push(springboards);
  const divingPool = item.id === theatre && poolSections.find(({ title }) => title === "Hoppbassängen");
  if (divingPool) {
    const accessNotes = divingPool.contents.find("li").toArray().map(node => normal(detail(node).text()));
    visitNotes.push(...accessNotes.filter(note => note.length < 230 && (publicDivingHours.test(note) || publicDivingRestrictions.test(note))));
  }
  if (item.id === "forsgrenska-badet") {
    const adjustable = facts.find(line => /^Två undervisningsbassänger med höj- och sänkbara bottnar\.$/iu.test(line));
    if (adjustable) visitNotes.push(adjustable);
  }
  if (jarvabadetLayout) {
    visitNotes.push("Motionsbassängen är den djupare delen av den stora bassängen, som är delad med en fast vägg.");
    visitNotes.push("Plaskpoolen är 12 × 13 meter och upp till 0,4 meter djup enligt stadens slutredovisning.");
    if (amenities.accessible?.available) {
      visitNotes.push("Ramper förbinder badområdets olika nivåer och det finns flexomklädningsrum.");
      visitNotes.push("Den största bassängen har en trappa anpassad för rullstolsburna.");
    }
  }
  for (const element of main.find("h2, h3").toArray()) {
    const heading = normal($(element).text());
    if (!/^(?:bra att veta|för dig (?:som har en|med) funktionsnedsättning|tillgänglighet|fakta om anläggningen)/iu.test(heading)) continue;
    for (const node of $(element).nextUntil("h2, h3").find("li").toArray()) {
      const note = normal($(node).text());
      if (note.length < 310 && /lift|hiss|rullstol|anpassad|omklädningsrum|hänglås|barn under|sällskap|stegfri|entréavgift|hörselteknisk|kontrastmarkering|nedsatt rörelseförmåga|assistanshund|^det finns en kiosk på området/iu.test(note)) visitNotes.push(note);
    }
  }
  const visitLinks = [...new Map(links.filter(link => /^(?:priser|tillgänglighet|mer om tillgängligheten|inför ditt besök)$/iu.test(link.title))
    .map(link => [link.url, link])).values()].slice(0, 5);
  if ((accessibleToilets.length || swimmingFloorAccess) && !visitLinks.some(link => link.url === source.url)) {
    visitLinks.push({ title: "Tillgänglighet på anläggningen", url: source.url });
  }
  if (item.id === "stora-skondals-bassangbad" && item.environment === "outdoor" && visitNotes.some(note => note.includes("badkort")) &&
      !visitLinks.some(link => link.url === source.url)) {
    visitLinks.push({ title: "Badkort och tillgänglighet", url: source.url });
  }
  const safetyRules = links.find(link => link.url === city + "/trana-gymma-simma/trivsel-och-trygghet/");
  if (safetyRules && teachingPoolClosure) visitLinks.push(safetyRules);
  const maintenance = item.id === theatre && links.find(link => link.url === eriksdalMaintenance);
  if (maintenance) visitLinks.push(maintenance);
  if (womensBooking) visitLinks.push(womensBooking);
  if (exactIndoorPage && item.id === "vallingby-simhall" && closure &&
      main.find("p").toArray().some(node => /^Vi har istället öppnat Nälstabadet för allmänheten[.]/iu.test(normal($(node).text())))) {
    const alternate = links.find(link => link.url === city + "/trana-gymma-simma/nalstabadet/");
    if (alternate) visitLinks.push({ title: "Bad under renoveringen: Nälstabadet", url: alternate.url });
  }
  const projectUrl = renovationProjects[item.id];
  const projectLink = closure && links.find(link => link.url === projectUrl);
  if (projectLink) {
    visitLinks.push(projectLink);
    // The operator links these approved designs during construction. Keep them out of the public pool inventory.
    if (item.id === "vallingby-simhall") {
      visitNotes.push("Enligt stadens beslut från 2024 planeras en 25-metersbassäng och två undervisningsbassänger med höj- och sänkbar botten.");
      visitLinks.push({ title: "Stadens beslut om renoveringen", url: vallingbyDecision });
    } else {
      visitNotes.push("Efter renoveringen planeras tre uppvärmda bassänger – en simbassäng (25 × 13,2 m), en undervisningsbassäng (20 × 12 m) och en barnbassäng (7 × 7 m).");
      visitLinks.push({ title: "Bassängernas mått enligt bassängbyggaren", url: alvsjobadetPoolBuilder });
    }
  }
  if (item.id === "nytorpsbadet") {
    const works = main.find(".unit-message p").toArray().map(node => normal($(node).text())).find(text =>
      /^Arbete pågår med badets reningssystem för att förbättra kvalitén på badvattnet\. Klart sommaren 20\d{2}\.$/iu.test(text));
    if (works) {
      notices.unshift({ text: works, url: item.url, ongoing: true });
      visitLinks.push({ title: "Stadens beslut om renoveringen", url: nytorpsbadetDecision });
    }
  }
  if (jarvabadetLayout) {
    visitLinks.push({ title: "Bassängernas mått", url: jarvabadetCompletionReport });
    if (amenities.accessible?.available) {
      visitLinks.push({ title: "Ramper och omklädningsrum enligt stadens slutredovisning", url: jarvabadetAccessibilityReport });
      visitLinks.push({ title: "Anpassad bassängtrappa enligt arkitekten", url: jarvabadetArchitect });
    }
    visitLinks.push({ title: "Stora bassängens grundare del", url: jarvabadetMainPoolReport });
  }
  if (vanadisBuilderLength) visitLinks.push({ title: "Bassängernas mått enligt entreprenören", url: vanadisbadetPoolBuilder });
  if (extras.poolsUrl && (poolDetailNotes.length || divingPool)) {
    visitLinks.push({ title: "Bassänginformation från Stockholms stad", url: extras.poolsUrl });
  }
  const divingEquipment = item.id === theatre &&
    (divingPool || !detail && extras.priorPoolNotes?.includes(eriksdalDivingEquipmentNote));
  if (divingEquipment) visitLinks.push(eriksdalDivingEquipmentLink);
  const outdoorDepths = item.environment === "outdoor" ? outdoorPoolDepthNotes(facts, pools, item.id) : [];
  if (jarvabadetLayout) {
    outdoorDepths.push("Den grundare delen av stora bassängen är 25 × 20 meter och 0,7–0,9 meter djup.",
      "Undervisningsbassängen är 12,5 × 12,5 meter.");
  }
  const generalVisitNotes = [...new Set(visitNotes)].slice(0, 10);
  const localDetails = akeshovVisitorDetails(item, facts, groups.filter(([label]) => /ordinarie/iu.test(label))
    .flatMap(([, body]) => lines($, body.find("li"))));
  return { id: item.id, name: item.name, environment: item.environment, address, district: item.district, website: item.url,
    contact: stockholmVisitorContact($, main, item),
    location: item.location ?? coordinates(mapPoints(html).find(feature =>
      feature.properties.url && slug(feature.properties.url) === item.id || folded(feature.properties.name ?? "") === folded(item.name))?.geometry.coordinates),
    hours, holidays: holidayGroup ? holidays($, holidayGroup[1]) : [], exceptions,
    closure, notices, pools, poolCount: count ? numbers[count[1].toLowerCase()] ?? Number(count[1]) : pools.length ? pools.reduce((total, pool) => total + (pool.quantity ?? 1), 0) : undefined,
    amenities, schedules, booking, photos: uniquePhotos,
    visit: { notes: [...new Set([...visitOffers, ...poolDetailNotes, ...accessEquipment, ...accessibleToilets, ...assistanceDogRules, ...generalVisitNotes,
      ...outdoorDepths, ...localDetails, ...cityIndoorDepthNotes(item, heading, facilityPageText($, "Fakta om anläggningen")),
      ...(item.id === "vallingby-simhall" && item.environment === "indoor" &&
        item.url === city + "/trana-gymma-simma/vallingby-simhall/" && closure &&
        lead.some(line => /^Vällingby sim- och idrottshall har stängt för en stor renovering[.] Vi räknar med att öppna igen i augusti 2028[.]/u.test(line))
        ? ["Anläggningens sida anger augusti 2028 som preliminär öppning. Något öppningsdatum är inte bekräftat."] : []),
      ...(divingEquipment ? [eriksdalDivingEquipmentNote] : [])])], links: visitLinks },
    sources: { hours: source, facts: projectLink ? { ...source, referenceDate: pageUpdateDate($) } : source,
      ...(detail ? { details: fieldSource(extras.poolsUrl, checkedAt) } : {}) },
    outdoorStatusRequired: item.environment === "outdoor",
  };
}

// Publisher only: reviewed exact Motionera hero assets. Do not imply a
// photographer or a reuse licence, or change which photo the card uses.
const cityReviewedHero = {
  "beckomberga-simhall": "beckomberga.jpg",
  "tensta-simhall": "tensta_simhall_2.jpg",
  "vastertorps-simhall": "vastertorps-simhall.jpg",
  "hogdalens-simhall": "hogdalen/hogdalens-simhalls-stora-bassang.jpg",
};

function venuePhotos($, item, source) {
  return $("main img").toArray().flatMap((element, index) => {
    const src = $(element).attr("src");
    if (!src) return [];
    const url = new URL(src, city);
    if (url.origin !== city || !url.pathname.startsWith("/optimized/") || !/\.(?:jpe?g|png|webp)$/iu.test(url.pathname)) return [];
    const caption = normal($(element).attr("alt") ?? "");
    const dedicated = url.pathname.includes("/" + item.facilityId + "/");
    const hero = index === 0 && /\/c2x1_|\/b16x9_|\/serviceunitspage\//u.test(url.pathname);
    if (!dedicated && !hero) return [];
    const preview = advertisedPreview($, element, url.origin);
    const reviewedHero = cityReviewedHero[item.id];
    const publisher = hero && reviewedHero && source === city + "/trana-gymma-simma/" + item.id + "/" &&
      url.href === city + "/optimized/c2x1_medium/siteassets/motionera-simma-och-trana/simhallar/" + reviewedHero + "?format=jpeg"
      ? "Stockholms stad (Motionera, simma och träna)" : undefined;
    return [{ url: url.href, source, caption, ...(preview ? { preview } : {}), ...(publisher ? { publisher } : {}) }];
  });
}

export function advertisedPreview($, element, origin) {
  const picture = $(element).closest("picture");
  const sets = [$(element).attr("srcset"), ...picture.find("source[srcset]").toArray().map(node => $(node).attr("srcset"))].filter(Boolean);
  const sizes = sets.flatMap(set => set.split(/,\s*(?=\S)/u)).flatMap(candidate => {
    const match = candidate.trim().match(/^(\S+)\s+(\d+)w$/u);
    if (!match) return [];
    try {
      const url = new URL(match[1], origin);
      return url.origin === origin && url.protocol === "https:" ? [{ url: url.href, width: Number(match[2]) }] : [];
    } catch { return []; }
  }).sort((a, b) => a.width - b.width);
  return sizes.find(entry => entry.width >= 240 && entry.width <= 1000)?.url;
}

export function parseOutdoorStatus(html) {
  const $ = load(html);
  const aliases = new Map([
    ["eriksdalsbadetsutomhusbassanger", "eriksdalsbadets-utomhusbassanger"], ["hagerstensbadet", "hagerstensbadet"],
    ["jarvabadet", "jarvabadet"], ["kampementsbadet", "kampementsbadet"], ["nytorpsbadet", "nytorpsbadet"],
    ["nalstabadet", "nalstabadet"], ["storaskondalsbassangbad", "stora-skondals-bassangbad"],
    ["vanadisbadet", "vanadisbadet"], ["alvsjobadet", "alvsjobadet"],
  ]);
  const records = new Map();
  for (const element of $("section").toArray()) {
    const id = aliases.get(folded(normal($(element).text())));
    if (!id) continue;
    const text = normal($(element).next("section").text());
    if (text && !aliases.has(folded(text))) records.set(id, text);
  }
  if (records.size < 7) throw new Error("Unrecognized outdoor status page");
  return records;
}

export function outdoorLandingClosure(html) {
  const $ = load(html);
  const text = $("main p").toArray().map(node => normal($(node).text()))
    .find(line => /Nu är alla våra utomhusbassänger stängda/iu.test(line));
  return text;
}

export function applyOutdoorDirectoryClosure(section, text, today) {
  if (!text || section.id === yearRound || section.id === "nalstabadet-outdoor-directory") return;
  if (!section.closure || section.closure.to && section.closure.to < today) {
    section.closure = { text, url: outdoorDirectory };
  }
}

export function parseIndoorStatus(html) {
  const $ = load(html);
  const records = new Map();
  for (const element of $("section").toArray()) {
    const section = $(element);
    const name = normal(section.find("h2").first().text());
    if (!name) continue;
    const entries = section.find("p").toArray().flatMap(element => lines($, element))
      .filter(text => text.length > 20);
    records.set(folded(name), entries);
  }
  if (records.size < 10) throw new Error("Unrecognized indoor status page");
  return records;
}

const indoorStatusMonths = [...new Set(months.flatMap(month => [month, month.slice(0, 3)]))].join("|");
const indoorStatusDate = "(?:20\\d{2}-\\d{2}-\\d{2}|(?:\\d{1,2}\\s*[-–—]\\s*)?\\d{1,2} (?:" + indoorStatusMonths + ")\\b\\.?(?: 20\\d{2})?)";
const indoorStatusDatePrefix = new RegExp("^(?:(?:" + days.join("|") + ") )?(?:den )?" + indoorStatusDate
  + "(?:\\s*[-–—]\\s*" + indoorStatusDate + ")?\\s*[-–—:]?\\s*", "iu");

function wholeIndoorClosure(text) {
  const afterDate = text.replace(indoorStatusDatePrefix, "");
  const message = afterDate === text ? text : afterDate.replace(/^(?:är|har|håller) /iu, "");
  return message.match(/^(?:hela )?(?:simhallen|anläggningen|badet) (?:är |har |håller )?stäng[td]\b([^.!?]*)/iu)?.[1];
}

const farstaMusicInterruption="15 oktober pågrund av tekniskt problem så har vi ingen lugn musik mellan 20-21 tills vidare.";
function farstaUndatedMusic(id,notice){
  if(id!=="farsta-simhall"||notice.url!==indoorStatus||notice.text!==farstaMusicInterruption||!notice.ongoing)return notice;
  // The published current message has no year. January refresh must
  // not move an already ongoing interruption to the following October.
  const {from:_,to:__,...undated}=notice;
  return undated;
}

const eriksdal2026ChangingRoom = "Omklädningsrum DAM stängt fr.o.m. måndag 23 november och ca 4 veckor framåt .";
function anchorEriksdalChangingRoom(id, notice) {
  if (id !== "eriksdalsbadet" || notice.url !== indoorStatus || notice.text !== eriksdal2026ChangingRoom) return notice;
  // The explicitly published Monday 23 November was in 2026, not 2027.
  // Keep the advertised approximate four-week duration, not a reopening guarantee.
  return { ...notice, from:"2026-11-23", to:"2026-12-20" };
}

export function applyIndoorStatus(section, entries, checkedAt, prior) {
  section.statusRequired = true;
  let notices;
  if (entries) {
    section.sources.status = fieldSource(indoorStatus, checkedAt);
    notices = entries;
  } else if (prior?.sources.status?.url === indoorStatus) {
    section.sources.status = prior.sources.status;
    notices = prior.notices.filter(notice => notice.url === indoorStatus);
    if (prior.closure?.url === indoorStatus) section.closure ??= prior.closure;
  }
  if (!notices) return;
  notices=notices.map(notice=>anchorEriksdalChangingRoom(section.id,farstaUndatedMusic(section.id,notice)));
  section.notices.push(...notices);
  const closures = notices.flatMap(notice => {
    const qualifier = wholeIndoorClosure(notice.text);
    return qualifier === undefined ? [] : [{ notice, qualifier }];
  });
  const dated = closures.flatMap(({ notice: { from, to } }) => from && to ? [{ from, to, intervals: [] }] : []);
  if (entries) section.exceptions.push(...dated);
  // Overrides are evaluated in order. A fresh venue-specific override beats a cached status update.
  else section.exceptions.unshift(...dated);
  section.closure ??= closures.find(({ notice, qualifier }) => notice.ongoing && /\btills\s*vidare\b/iu.test(qualifier))?.notice;
}

export function indoorNotices(status, item, year) {
  const entries = status?.get(folded(item.name));
  if (!entries) return undefined;
  return entries.map(text => {
    const [from, to] = dateSpan(text, year);
    const entireVenue = wholeIndoorClosure(text) !== undefined;
    const datedClosure = entireVenue
      && !/(?:tills vidare|tillsvidare|fram till|ca \d|fr\.o\.m\.)/iu.test(text);
    const notice = { text, url: indoorStatus };
    const historical = anchorEriksdalChangingRoom(item.id, notice);
    if (historical !== notice) return historical;
    const dated = text.match(/^20\d{2}-\d{2}-\d{2}\b/u)?.[0] ?? from;
    const weeks = Number(text.match(/\bca\.?\s+(\d{1,2})\s+veck(?:or|a)\b/iu)?.[1]);
    if (!entireVenue && dated && weeks > 0) {
      const end = new Date(dated + "T00:00:00Z");
      if (Number.isFinite(end.getTime())) {
        end.setUTCDate(end.getUTCDate() + weeks * 7 - 1);
        return { ...notice, from: dated, to: end.toISOString().slice(0, 10) };
      }
    }
    if (datedClosure && from) return { ...notice, from, to };
    if (!entireVenue && from && !/(?:fram till|fr\.o\.m\.|tillsvidare|tills vidare)/iu.test(text)) return { ...notice, from, to };
    if (dated && /^20\d{2}-\d{2}-\d{2} Elfel i basturna som gör att temperaturen har sjunkit\. Felanmälan skickad\.$/iu.test(text)) {
      return { ...notice, from: dated, ongoing: true };
    }
    if (/\btills ?vidare\b/iu.test(text)) return farstaUndatedMusic(item.id, { ...notice, ...(dated ? { from: dated } : {}), ongoing: true });
    if (!dated && /\b(?:pågår|är stäng[td]|är avstäng[td]|är ur funktion)\b/iu.test(text)) return { ...notice, ongoing: true };
    return notice;
  });
}
