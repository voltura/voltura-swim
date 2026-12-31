import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { isMunkeboMeasuredChild } from "./funen-visitor-facts.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const calendar = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const from = "2026-12-11";
const norm = value => value.replace(/\s+/gu, " ").trim();

const haarby = "https://haarby-hallerne.dk/";
const munkebo = "https://www.kertemindesport.dk/";
export const munkeboPoster = munkebo + "wp-content/uploads/2026/04/Kalender_2026_a4.png";
const posterHash = "899e45293162d7bfbf17a93d5a03165d96de0fa817a38237ffc52060ec5821aa";
const fallbackDirectory = "https://svomning.dk/haller/";

const haarbyHoliday = {
  "2026-12-21": [[350,480],[600,840],[1140,1260]], "2026-12-22": [[600,840],[1140,1260]],
  "2026-12-23": [[350,480],[600,840],[1140,1260]], "2026-12-24": [], "2026-12-25": [], "2026-12-26": [],
  "2026-12-27": [[600,960]], "2026-12-28": [[350,480],[600,840],[1140,1260]],
  "2026-12-29": [[600,840],[1140,1260]], "2026-12-30": [[350,480],[600,840],[1140,1260]],
  "2026-12-31": [], "2027-01-01": [], "2027-01-02": [[600,840]], "2027-01-03": [[600,960]],
};
const munkeboHoliday = {
  "2026-12-21": [[390,720]], "2026-12-22": [[390,720]], "2026-12-23": [[390,720]], "2026-12-24": [[390,720]],
  "2026-12-25": [], "2026-12-26": [], "2026-12-28": [[420,780]], "2026-12-29": [[420,780]],
  "2026-12-30": [[420,780]], "2026-12-31": [],
};
const definitions = [
  {
    id: "dk-haarby-svoemmehal", name: "Haarby Svømmehal", home: haarby, municipality: "Assens", code: "420",
    address: "Svinget 1, 5683 Haarby", point: [55.2214473, 10.1225982],
    url: haarby + "aabningstider.aspx", supplement: haarby + "svoemmehal.aspx",
    pages: [
      [haarby + "aabningstider.aspx", "Åbningstider", "Åbningstider i Haarby Hallerne", null, "b3ff0f9b6595482e42f0def06c9a001dfd64956015e3e6909c6035a2d8056529"],
      [haarby + "svoemmehal.aspx", "Svømmehal i Haarby | Haarby-Hallerne - Læs mere her", "En svømmehal for alle", haarby + "svoemmehal.aspx",
        "db26519174b49be9a8a85f6a7cc653df8dfe4b647b603aa38cb1c03de10e0143"],
    ],
    last: "2027-01-03", ordinaryLast: "2026-12-20", waterOut: 15,
    week: [[[350,480],[570,690],[1140,1260]], [[1140,1260]], [[350,480],[600,840],[1140,1290]],
      [[720,960]], [[350,480],[960,1110]], [[600,840]], [[600,960]]],
    holiday: haarbyHoliday,
    notes: [
      "Opkald af bassinerne 15 minutter før hver lukketid.",
      "Ved morgensvømning kan en enkeltbillet købes med betalingskort i automaten. Sidste indgang er ikke angivet.",
      "Nogle tider er uden leg i 25-meterbassinet. Mandag kl. 09.30–11.30 er det varme bassin kun for babyer med en voksen; 25-meterbassinet er åbent for svømmere.",
    ],
  },
  {
    id: "dk-munkebo-idraetscenter", name: "Munkebo Idrætscenter", home: munkebo, municipality: "Kerteminde", code: "440",
    address: "Mosevangen 2, 5330 Munkebo", point: [55.4551213, 10.5478879],
    url: munkebo, supplement: munkeboPoster,
    pages: [
      [munkebo, "", "", munkebo, "e30789fe14d86b0cadfec73160ee1726d37f43ef957a1367c84c43b625681bba"],
      [munkebo + "aabningstider/", "Åbningstider og priser", "Åbningstider og priser", munkebo + "aabningstider/",
        "76682c95685d571cbfcf3645a7f6541e17a8d0ee0db0fe3c1db29b74ce2fa166"],
      [munkebo + "portfolio/svoemmehal/", "Svømmehal", "Svømmehal", munkebo + "portfolio/svoemmehal/",
        "fbe98c4ac37bbee584caaeb59e5e21ba6b473d0d0b64a06f51506b86aa548c46"],
    ],
    last: "2026-12-31", ordinaryLast: "2026-12-31",
    week: [[[390,720]], [[540,660]], [[390,600]], [[1140,1260]], [[390,720],[900,1200]], [[420,780]], [[420,780]]],
    holiday: munkeboHoliday,
    notes: [
      "Tiderne er svømmehallens offentliggjorte åbningstider, ikke et særskilt tidspunkt for opkald fra vandet.",
      "Billetsalget slutter 35 minutter før lukketid, den 24. december kl. 11.25. Det er ikke bekræftet, hvornår sidste indgang er.",
      "Kalenderen skelner mellem banesvømning og fri svømning; se det officielle skema. Varmtvandsbassinet er åbent i de offentlige åbningstider.",
    ],
  },
];

function verifyPage([url, title, heading, canonical, digest], html) {
  const page = load(html);
  const links = page('head link[rel~="canonical" i]');
  if (page("head title").length !== 1 || norm(page("head title").text()) !== title ||
      page("h1").length !== 1 || norm(page("h1").text()) !== heading ||
      (canonical ? links.length !== 1 || links.attr("href") !== canonical : links.length !== 0) ||
      page('head base,head meta[http-equiv="refresh" i]').length) throw Error("Funen official page identity changed: " + url);
  // Bind the current schedule and notices anywhere on the page, including a
  // dated alert and image-only changes outside the normal timetable.
  page("script,style,template").remove();
  page("br").replaceWith(" ");
  const media = page("body img,body source,body object,body iframe,body video,body embed").toArray().map(node =>
    [node.name, ...["src", "srcset", "data-src", "data-srcset", "data", "poster", "alt"].map(key => node.attribs[key] ?? "")]);
  if (hash(JSON.stringify([norm(page("body").text()), media])) !== digest) throw Error("Funen timetable or notice changed: " + url);
  if (url === munkebo && page("a[href]").toArray().filter(node => {
    const href = page(node).attr("href");
    return href === munkeboPoster || href === munkeboPoster.replace("https:", "http:");
  }).length !== 1) throw Error("Munkebo reviewed poster is no longer linked");
}

function snapshot(v, source) {
  const span = ([start, close]) => ({ start, end: close - (v.waterOut ?? 0) });
  const hours = [
    { label: v.waterOut ? "Offentlig svømning" : "Offentlig åbningstid i svømmehallen", kind: "swim", facilityOnly: true,
      validFrom: from, validTo: v.ordinaryLast, week: v.week.map(day => day.map(span)), notes: [...v.notes], source },
    { label: "Sidste indgang ikke bekræftet", kind: "entry", validFrom: from, validTo: v.ordinaryLast,
      week: Array(7).fill(null), notes: [], source },
  ];
  const exceptions = Object.entries(v.holiday).flatMap(([date, periods]) => ["swim", "entry"].map(kind => ({
    from: date, to: date, kind,
    ...(periods.length && kind === "entry" ? { unconfirmed: true } : { intervals: periods.map(span) }),
  })));
  return { hours, exceptions, hoursSupplement: { ...source, url: v.supplement } };
}

function checkRecord(v, facility, section, source) {
  const day = calendar.format(new Date(source.checkedAt));
  const proof = section.sources?.hours;
  const previous = proof?.url === v.url && Date.parse(proof.checkedAt) <= Date.parse(source.checkedAt) && snapshot(v, proof);
  const existing = section.hours.length === 0 && section.exceptions.length === 0 && !section.sources.hoursSupplement &&
    proof?.url === v.home && proof.checkedAt === "" ||
    previous && isDeepStrictEqual(section.hours, previous.hours) && isDeepStrictEqual(section.exceptions, previous.exceptions) &&
      isDeepStrictEqual(section.sources.hoursSupplement, previous.hoursSupplement);
  const pool = section.pools?.[0];
  if (source.url !== v.url || day < from || day > v.last ||
      facility?.id !== v.id || facility.name !== v.name || facility.municipality !== v.municipality ||
      facility.municipalityCode !== v.code || facility.operator !== "" || facility.directory !== fallbackDirectory ||
      facility.hotel || facility.upcoming || facility.sections?.length !== 1 || facility.sections[0] !== section ||
      section.id !== v.id || section.name !== v.name || section.address !== v.address || section.website !== v.home ||
      section.environment !== "indoor" || !isDeepStrictEqual(section.location, v.point) ||
      section.pools?.length !== 1 || pool.kind !== "lap" || pool.length !== 25 || pool.swimLength !== undefined ||
      pool.restricted || (pool.quantity !== undefined && pool.quantity !== 1) || section.reservationOnly ||
      section.memberSwimming || section.statusRequired || section.outdoorStatusRequired || section.closure ||
      section.holidays.length || !existing) throw Error("Funen venue identity, timetable or edition needs review");
}

async function fetchExact(url, format, fetchImpl) {
  const type = format === "bytes" ? "image/png" : "text/html";
  const result = await fetchSourceResponse(url, { signal: AbortSignal.timeout(10000), headers: { accept: type } },
    (destination, options) => {
      if (destination.href !== url) throw Error("Funen evidence redirected: " + url);
      return fetchImpl(destination.href, options);
    });
  if (result.url !== url || result.status !== 200 || result.headers.get("content-type")?.split(";")[0] !== type) {
    await result.body?.cancel();
    throw Error("Funen supporting evidence unavailable: " + url);
  }
  return readSourceResponse(result, format);
}

export const funenPoolHours = definitions.map(v => ({
  id: v.id, url: v.url,
  async extra({ source, facility, section, html, fetchImpl }) {
    checkRecord(v, facility, section, source);
    verifyPage(v.pages[0], html);
    await Promise.all(v.pages.slice(1).map(async item => verifyPage(item, await fetchExact(item[0], "text", fetchImpl))));
    if (v.supplement === munkeboPoster && hash(await fetchExact(munkeboPoster, "bytes", fetchImpl)) !== posterHash) {
      throw Error("Munkebo exact poster bytes changed");
    }
    return true;
  },
  parse(html, source, requested, verified) {
    if (requested !== v.id || source.url !== v.url || verified !== true) throw Error("Funen venue record and supporting evidence not verified");
    verifyPage(v.pages[0], html);
    return snapshot(v, source);
  },
}));

// The operator removed the annual 2026 poster link and published a new
// dated announcement. It establishes the holiday only, not a 2027 timetable.
const munkNews = munkebo + "nyhed-1/";
const munkPool = munkebo + "portfolio/svoemmehal/";
const munkModernFrom = "2026-12-31";
const munkHolidayFrom = "2026-12-21", munkHolidayUntil = "2027-01-01";
const munkSwimLabel = "Offentlig svømning i juleferien";
const munkEntryLabel = "Sidste indgang ikke bekræftet i juleferien";
const munkSources = [
  [munkebo, "38d19b9927189257457a91d30bc75c7c08d643d128ad95c4ac9e1621185a1558"],
  [munkNews, "837624366216d4c2b6035041b4c43179f291d667ec3aa31cdd5e67669a284a44"],
  [munkPool, "010b12d20b9e0aebd93dc4fa1609799199d5353e407ae351ae7361f4809793c1"],
];

function munkModernDestination(facility, section) {
  const v = definitions[1], pool = section?.pools?.[0], child = section?.pools?.[1];
  return facility.id === v.id && facility.name === v.name && facility.municipality === v.municipality &&
    facility.municipalityCode === v.code && facility.operator === "" && facility.directory === fallbackDirectory &&
    !facility.hotel && !facility.upcoming && facility.sections.length === 1 && section.id === v.id &&
    section.name === v.name && section.address === v.address && section.website === v.home && section.environment === "indoor" &&
    isDeepStrictEqual(section.location, v.point) && !section.reservationOnly && !section.memberSwimming &&
    !section.statusRequired && !section.outdoorStatusRequired && !section.closure && !section.holidays.length &&
    pool?.name === "25 m bassin" && pool.kind === "lap" && pool.length === 25 && pool.lanes === 6 && !pool.restricted &&
    pool.swimLength === undefined && pool.lanesSource?.url === fallbackDirectory + "haller_info.php?id=155&tilf=111" &&
    (section.pools.length === 1 || section.pools.length === 2 && isMunkeboMeasuredChild(child));
}

function munkVerifyModern(home, news, pool) {
  for (const [i, html] of [home, news, pool].entries()) {
    const [url, digest] = munkSources[i], page = winterDocument(html);
    if (page.canonical !== url || page.digest !== digest) throw Error("Munkebo December holiday source changed: " + url);
  }
  const $ = load(home);
  const title = $('h3.entry-title a[href="' + munkNews + '"]').filter((_, node) => norm($(node).text()) === "Åbningstider – jul & nytår");
  const dated = title.parent().parent().find('span.entry-date a[href="' + munkNews + '"]');
  if (title.length !== 1 || dated.length !== 1 || norm(dated.text()) !== "15. december 2026")
    throw Error("Munkebo holiday announcement year changed");
  const article = load(news);
  article("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  article("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(article(node).attr("style") ?? "")).remove();
  const heading = article("p").filter((_, node) => norm(article(node).children("strong").first().text()) === "Svømmehallen:");
  if (heading.length !== 1) throw Error("Munkebo public swimming block changed");
  heading.find("br").replaceWith("\n");
  if (!isDeepStrictEqual(heading.text().split("\n").map(norm).filter(Boolean), [
    "Svømmehallen:", "21.-24. dec. – kl. 06:30-12:00", "25. & 26. dec. – Lukket",
    "27.-30. dec. – kl. 07:00-13:00", "31. dec. & 1. jan. – Lukket",
  ])) throw Error("Munkebo holiday swimming dates changed");
  const facts = load(pool);
  if (!facts("body").text().includes("Billetsalget slutter 35 minutter før lukketid."))
    throw Error("Munkebo ticket cutoff changed");
}

function munkModernSnapshot(source, historical = []) {
  const hours = [...historical,
    { label: munkSwimLabel, kind: "swim", facilityOnly: true, week: Array(7).fill(null), validFrom: munkHolidayFrom,
      validTo: munkHolidayUntil, source, notes: ["Tiderne er svømmehallens offentliggjorte åbningstider."] },
    { label: munkEntryLabel, kind: "entry", week: Array(7).fill(null), validFrom: munkHolidayFrom, validTo: munkHolidayUntil,
      source, notes: ["Billetsalget slutter 35 minutter før lukketid; sidste indgang er ikke angivet."] },
  ];
  const exceptions = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 11, 21 + i)).toISOString().slice(0, 10);
    const intervals = i <= 3 ? [{ start: 390, end: 720 }] : i >= 6 && i <= 9 ? [{ start: 420, end: 780 }] : [];
    return ["swim", "entry"].map(kind => ({
      from: date, to: date, kind, label: kind === "swim" ? munkSwimLabel : munkEntryLabel,
      ...(intervals.length && kind === "entry" ? {unconfirmed:true} : {intervals}),
    }));
  }).flat();
  return { hours, exceptions, hoursSupplement: { url:munkebo, checkedAt:source.checkedAt } };
}

function munkHistorical(section, source) {
  const v = definitions[1], prior = section.sources?.hours;
  if (prior && !section.hours.length && !section.exceptions.length && !prior.checkedAt &&
      prior.url === munkebo && !section.sources.hoursSupplement) return [];
  if (!prior || !(Date.parse(prior.checkedAt) <= Date.parse(source.checkedAt))) throw Error("Munkebo prior hours date changed");
  if (prior.url === munkebo) {
    const old = snapshot(v, prior);
    if (!isDeepStrictEqual(section.hours, old.hours) || !isDeepStrictEqual(section.exceptions, old.exceptions) ||
        !isDeepStrictEqual(section.sources.hoursSupplement, old.hoursSupplement)) throw Error("Munkebo prior annual poster programme changed");
    return old.hours.map(group => ({ ...group, validTo: "2026-12-20" }));
  }
  if (prior.url !== munkNews) throw Error("Munkebo existing hours source changed");
  const archived = section.hours.filter(group => group.source.url === munkebo);
  if (archived.length) {
    const archive = archived[0].source;
    if (!(Date.parse(archive.checkedAt) <= Date.parse(prior.checkedAt)) ||
        !isDeepStrictEqual(archived, snapshot(v, archive).hours.map(group => ({ ...group, validTo: "2026-12-20" }))))
      throw Error("Munkebo historical hours changed");
  }
  const old = munkModernSnapshot(prior, archived);
  if (!isDeepStrictEqual(section.hours, old.hours) || !isDeepStrictEqual(section.exceptions, old.exceptions) ||
      !isDeepStrictEqual(section.sources.hoursSupplement, old.hoursSupplement)) throw Error("Munkebo current holiday programme changed");
  return archived;
}

const munkModernRoute = {
  id: definitions[1].id, url: munkNews, extraUrl: munkebo, through: munkHolidayUntil,
  matches: munkModernDestination,
  async collect({source, facility, section, fetchImpl}) {
    const date = calendar.format(new Date(source.checkedAt));
    if (source.url !== munkNews || date < munkModernFrom || date > munkHolidayUntil || !munkModernDestination(facility,section))
      throw Error("Munkebo dated holiday programme needs review");
    const historical = munkHistorical(section,source);
    const [home,news,pool] = await Promise.all(munkSources.map(([url]) => fetchExact(url,"text",fetchImpl)));
    munkVerifyModern(home,news,pool);
    return munkModernSnapshot(source,historical);
  },
};

export function munkeboHolidayRoute(facility, now) {
  if (facility.id !== definitions[1].id || calendar.format(now) < munkModernFrom) return;
  if (calendar.format(now) > munkHolidayUntil) return {...munkModernRoute,matches:()=>false};
  return munkModernRoute;
}
