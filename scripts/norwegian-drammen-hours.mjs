import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const root = "https://drammensbadet.no";
export const drammenPools = new Map([
  ["no-drammensbadet", {
    url: root + "/apningstider/",
    holiday: root + "/apningstider-julen-2026/",
    poster: root + "/wp-content/uploads/2026/12/Plakater-drammensbadet-1097x1536-png.webp",
    sha: "e5beda1f289fe09368044f2d765faf05aa238d7c982be33a91905a7a4158ee7e",
  }],
  ["no-eknes-svommehall", {
    url: root + "/eknes-svommehall/",
    holiday: root + "/eknes-svommehall/",
    poster: root + "/wp-content/uploads/2026/12/Plakater-drammensbadet-2-1097x1536-png.webp",
    sha: "88c1c0acefb556c59473fa70135915d48754f2a95ac08108388f722dfe920741",
  }],
]);

const seasonEnd = "2027-01-03";
const januaryOrdinaryThrough="2027-01-31";
// Jan2 public Badehallen table retains exact weekday rows, then appends
// the following dated future exceptions. They cannot change January hours.
const januaryFutureRows=[
  ["17 feb, 19 feb, 24 feb, 26 feb","10:00 - 20:00"],
  ["1 mai, 2 mai, 3 mai, 17 mai, 10 aug, 11 aug, 12 aug","Lukket"],
  ["14 mai, 25 mai","9:00 - 16:00"],
];
const plain = text => text.replace(/\s+/gu, " ").trim();
const dayLocal = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const days = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
const regularPattern = /^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})$/u;
const midnight = day => Date.parse(day + "T00:00:00Z");
const shift = (day, offset) => new Date(midnight(day) + offset * 86400000).toISOString().slice(0, 10);

function times(text) {
  const values = regularPattern.exec(plain(text))?.slice(1).map(Number);
  if (!values) throw new Error("Missing Drammen public swim interval");
  const [sh, sm, eh, em] = values;
  const start = sh * 60 + sm, end = eh * 60 + em;
  if (sh > 23 || sm > 59 || eh > 23 || em > 59 || end - start <= 30) {
    throw new Error("Invalid Drammen public swim interval");
  }
  return { start, end };
}

function ordinaryDrammen(html, today) {
  const $ = load(html);
  const heading = $("h3").filter((_, h) => plain($(h).text()) === "Badehallen");
  const table = heading.parent().find("table.mabel-bhi-businesshours");
  if (heading.length !== 1 || table.length !== 1 ||
      !plain($("body").text()).includes("Innslipp stenger 30 minutter før badehallen stenger.")) {
    throw new Error("Drammensbadet swim table or admission rule changed");
  }
  const week = Array(7).fill(null),future=[];
  const januaryEdition=today>="2027-01-02"&&today<=januaryOrdinaryThrough;
  for (const row of table.find("tbody > tr").toArray()) {
    const cells = $(row).children("td");
    if (cells.length !== 2) throw new Error("Unexpected Drammensbadet swim row");
    const day = plain(cells.first().text());
    const indices = day === "lørdag - søndag" ? [5, 6] : [days.indexOf(day)];
    if(januaryEdition&&indices[0]<0){
      const exception=[day,plain(cells.last().text())];
      if(!januaryFutureRows.some(r=>JSON.stringify(r)===JSON.stringify(exception)))throw new Error("Unexpected Drammensbadet future swim day");
      future.push(exception);continue;
    }
    if (indices.some(i => i < 0 || week[i])) throw new Error("Unexpected Drammensbadet swim day");
    for (const i of indices) week[i] = [times(cells.last().text())];
  }
  if (week.includes(null)) throw new Error("Incomplete Drammensbadet swim week");
  if((future.length||today>seasonEnd)&&JSON.stringify(future)!==JSON.stringify(januaryFutureRows))
    throw new Error("Incomplete or changed Drammensbadet January future notices");
  const offset = (new Date(midnight(today)).getUTCDay() + 6) % 7;
  return { week, from: shift(today, -offset), to: shift(today, 6 - offset) };
}

function ordinaryEknes(html) {
  const $ = load(html);
  const marker = $("p").filter((_, p) => plain($(p).text()) === "Ordinære åpningstider:");
  const rows = marker.next("ul").children("li").toArray();
  if (plain($("h1").text()) !== "Eknes Svømmehall" || marker.length !== 1 || rows.length !== 7 ||
      !plain(marker.parent().text()).includes("Innslipp stenger 30 minutter før bassenget stenger.")) {
    throw new Error("Eknes timetable or admission rule changed");
  }
  const week = Array(7).fill(null);
  rows.forEach((row, i) => {
    const localDay = i;
    const match = /^(i perioden 1\. oktober til 31\. mars:\s*)?(\p{L}+) kl\.\s*(.*?) \((voksne|alle)\)$/u
      .exec(plain($(row).text().replace(/mars:/u, "mars: ")).toLowerCase());
    if (!match || match[2] !== days[localDay] || Boolean(match[1]) !== (localDay === 6) ||
        (match[4] === "voksne") !== [0, 2].includes(localDay)) {
      throw new Error("Eknes access group or seasonal scope changed");
    }
    const interval = times(match[3]);
    week[localDay] = [match[4] === "voksne" ? { ...interval, restricted: true } : interval];
  });
  return { week, from: "2026-10-01", to: seasonEnd };
}

// Individually reviewed operator posters. A byte change requires human review.
const drDays = [
  ["12-21", "06:30", "20:00"], ["12-22", "10:00", "20:00"], ["12-23", "06:30", "17:00"],
  ["12-24"], ["12-25"], ["12-26", "09:00", "16:00"], ["12-27", "09:00", "16:00"],
  ["12-28", "06:30", "20:00"], ["12-29", "10:00", "20:00"], ["12-30", "06:30", "20:00"],
  ["12-31", "09:00", "14:00"], ["01-01"], ["01-02", "09:00", "16:00"], ["01-03", "09:00", "16:00"],
];
const ekDays = [
  ["12-18", "06:30", "19:00"], ["12-19", "09:00", "14:00"], ["12-20", "10:30", "14:00"],
  ["12-21", "18:00", "20:00", true], ["12-22", "15:00", "20:00"], ["12-23"], ["12-24"],
  ["12-25"], ["12-26"], ["12-27"], ["12-28"], ["12-29"], ["12-30"], ["12-31"], ["01-01"],
  ["01-02", "09:00", "14:00"], ["01-03", "10:30", "14:00"],
];
const lastEntry = interval => ({ ...interval, end: interval.end - 30 });

export function parseDrammenProgramme(id, html, source) {
  const today = dayLocal.format(new Date(source.checkedAt));
  const main = id === "no-drammensbadet";
  const ordinaryJanuary=main&&today>seasonEnd&&today<=januaryOrdinaryThrough&&source.url===drammenPools.get(id)?.url;
  if (today < "2026-12-10" || today > seasonEnd&&!ordinaryJanuary || !drammenPools.has(id)) {
    throw new Error("No reviewed Drammen winter timetable edition for today");
  }
  const { week, from, to } = main ? ordinaryDrammen(html, today) : ordinaryEknes(html);
  const hours = [
    { kind: "swim", label: "Publikumsbading", week, validFrom: from, validTo: to, notes: [], source },
    { kind: "entry", label: "Siste innslipp", week: week.map(day => day.map(lastEntry)),
      validFrom: from, validTo: to, notes: [], source },
  ];
  const exceptions = (ordinaryJanuary?[]:main ? drDays : ekDays).flatMap(([mmdd, start, end, uncertain]) => {
    const date = (mmdd.startsWith("01") ? "2027-" : "2026-") + mmdd;
    const slot = start ? times(start + "-" + end) : null;
    return ["swim", "entry"].map(kind => ({
      from: date, to: date, kind,
      ...(uncertain ? { unconfirmed: true } : { intervals: slot ? [kind === "entry" ? lastEntry(slot) : slot] : [] }),
    }));
  });
  return { hours, exceptions };
}

export async function fetchDrammenProgramme(id, checkedAt, fetchImpl = globalThis.fetch) {
  const config = drammenPools.get(id);
  const today=dayLocal.format(new Date(checkedAt));
  const ordinaryJanuary=id==="no-drammensbadet"&&today>seasonEnd&&today<=januaryOrdinaryThrough;
  if (!config || today>seasonEnd&&!ordinaryJanuary) {
    throw new Error("No reviewed Drammen winter timetable edition for today");
  }
  const html = await fetchNordicSource(config.url, { fetchImpl });
  if(ordinaryJanuary)return parseDrammenProgramme(id,html,{url:config.url,checkedAt});
  const holiday = config.holiday === config.url ? html : await fetchNordicSource(config.holiday, { fetchImpl });
  const $ = load(holiday);
  const matchingImage = $("img").filter((_, el) => ($(el).attr("srcset") ?? "").split(",")
    .some(source => source.trim().split(/\s+/u)[0] === config.poster));
  if (matchingImage.length !== 1) throw new Error("Operator holiday poster moved or changed");
  const response = await fetchSourceResponse(config.poster, { signal: AbortSignal.timeout(12000) },
    (destination, options) => fetchImpl(destination.href, options));
  const type = response.headers.get("content-type");
  // The operator currently omits Content-Type on these exact image URLs.
  // The WebP signature and exact approved digest are still both required.
  if (!response.ok || (type && !/^image\/webp\b/iu.test(type))) {
    await response.body?.cancel();
    throw new Error("Reviewed Drammen holiday poster unavailable");
  }
  const bytes = await readSourceResponse(response, "bytes");
  if (Buffer.from(bytes.subarray(0, 4)).toString() !== "RIFF" ||
      Buffer.from(bytes.subarray(8, 12)).toString() !== "WEBP" ||
      createHash("sha256").update(bytes).digest("hex") !== config.sha) {
    throw new Error("Drammen holiday poster changed; re-review");
  }
  return { ...parseDrammenProgramme(id, html, { url: config.url, checkedAt }),
    posterSource: { url: config.poster, checkedAt } };
}
