import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { load } from "cheerio";
import { isDeepStrictEqual } from "node:util";

const id = "dk-strandpark-wellness";
const previous = "https://www.scandichotels.com/da/hoteller/danmark/kobenhavn/scandic-cph-strandpark/wellness";
const url = "https://www.scandichotels.com/da/hoteller/scandic-cph-strandpark/wellness";
const photo = "https://imagevault.scandichotels.com/publishedmedia/daicwg27azk2bkra53to/Scandic_CPH_Strandpark_wellness_walking-_wide.jpg";
const matches = (facility, section) => facility?.id === id && facility.name === "Strandpark Wellness" &&
  facility.operator === "Scandic Hotels" && facility.municipalityCode === "185" &&
  facility.hotel === "Scandic CPH Strandpark" && facility.sections.length === 1 &&
  section.id === id && section.name === facility.name && section.environment === "indoor" &&
  section.address === "Amager Strandvej 401, 2770 Kastrup" && section.reservationOnly === true;

// The operator retired its Copenhagen path. Retain the original verification
// dates and leave independent photos, measurements and other sources alone.
export function migrateStrandpark(candidate, facility, section, entry) {
  const review = entry?.section;
  if (!matches(facility, section) || !matches(entry?.facility, review) ||
      section.website !== previous || review.website !== url) return false;
  section.website = url;
  if (facility.directory === previous && entry.facility.directory === url) facility.directory = url;
  if (section.spaSource === previous && review.spaSource === url) section.spaSource = url;
  for (const group of ["booking", "visit"]) {
    const links = s => (group === "booking" ? s.booking : s.visit?.links) ?? [];
    for (const link of links(section)) {
      if (link.url === previous && links(review).some(v => v.url === url && v.title === link.title)) link.url = url;
    }
  }
  for (const item of section.photos ?? []) {
    if (item.url === photo && item.source === previous && review.photos?.some(p => p.url === photo && p.source === url)) item.source = url;
  }
  const rebase = (old, current) => {
    if (old?.url === previous && current?.url === url && old.checkedAt === current.checkedAt) old.url = url;
  };
  rebase(section.sources.facts, review.sources.facts);
  for (const key of ["sauna", "relaxArea"]) {
    if (section.amenities[key]?.available === true && review.amenities[key]?.available === true)
      rebase(section.amenities[key].source, review.amenities[key].source);
  }
  if (section.hours.length === 1 && review.hours.length === 1 &&
      isDeepStrictEqual({ ...section.hours[0], source: review.hours[0].source }, review.hours[0]) &&
      isDeepStrictEqual(section.exceptions, review.exceptions)) {
    rebase(section.hours[0].source, review.hours[0].source);
    rebase(section.sources.hours, review.sources.hours);
  }
  const coverage = candidate.coverage?.find(row => row.municipalityCode === facility.municipalityCode);
  if (coverage?.sources?.includes(previous)) {
    coverage.sources = [...new Set(coverage.sources.map(link => link === previous ? url : link))];
  }
  return true;
}

const text = element => element.text().replace(/\s+/gu, " ").trim();
function strandparkPage($) {
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  if ($('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== url ||
      $("meta[http-equiv=refresh i]").length || !$("main").length ||
      !text($("main")).includes("besøg i Strandpark Wellness")) throw Error("Strandpark identity changed");
}

export const strandparkFilters = {
  id, url, matches,
  read($) {
    strandparkPage($);
    const heading = $("main h5").filter((_, node) => text($(node)) === "Faciliteter");
    const list = heading.next("ul").find("li").toArray().map(node => text($(node)));
    if (heading.length !== 1 || !list.includes("Pool- og loungeområde")) throw Error("Strandpark amenities changed");
    return { amenities: { gym: list.includes("Fitnesslokale"), sauna: list.includes("Finsk sauna"), relaxArea: true } };
  },
};

function interval(value) {
  const m = /^([01]\d|2[0-3])\.([0-5]\d)\s*-\s*([01]\d|2[0-3])\.([0-5]\d)$/u.exec(value);
  if (!m) throw Error("Strandpark time changed");
  const start = Number(m[1]) * 60 + Number(m[2]), end = Number(m[3]) * 60 + Number(m[4]);
  if (start >= end) throw Error("Strandpark interval reversed");
  return [{ start, end }];
}

function parse(html, source, venueId) {
  if (venueId !== id || source.url !== url) throw Error("Wrong Strandpark source");
  const $ = load(html);
  strandparkPage($);
  $("s,del,strike").remove();
  $("[style]").filter((_, el) =>
    /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test($(el).attr("style") ?? "")).remove();
  $("br").replaceWith(" ");
  const heading = $("main h5").filter((_, node) => text($(node)) === "Praktiske oplysninger og priser");
  const rows = heading.nextUntil("h2");
  const parts = rows.map((_, el) => text($(el))).get();
  const access = rows.last().children("li").map((_, el) => text($(el))).get();
  const ages = "Alle fra 16 år er velkomne i wellnessområdet - Børn fra 5 år er velkomne i særlige familie-wellness-tidsrum";
  if (heading.length !== 1 || rows.toArray().map(n => n.tagName).join() !== "p,p,p,ul" ||
      !parts[0].startsWith("Åbningstider: Mandag kl. ") || !parts[1].startsWith("Tirsdag - søndag kl. ") ||
      !(isDeepStrictEqual(access, ["adgang til pool og termisk område", ages]) || isDeepStrictEqual(access, [
        "Adgang inkluderer håndklæde, badekåbe og skabsleje, samt adgang til pool og termisk område",
        "Behandlinger er ikke inkluderet i prisen men kan tilkøbes separat",
        ages, "Mulighed for parkering ved hotellet mod ekstra gebyr",
      ]))) throw Error("Strandpark access changed");
  const week = [interval(parts[0].slice("Åbningstider: Mandag kl. ".length)),
    ...Array.from({ length: 6 }, () => interval(parts[1].slice("Tirsdag - søndag kl. ".length)))];
  // The wellness block omits the year. On 12 Dec the hotel page one level
  // up explicitly confirmed the 24–25 Dec and 1 Jan 2027 closures.
  const outside = $("main").clone();
  outside.find("h5").filter((_, node) => text($(node)) === "Praktiske oplysninger og priser").nextUntil("h2").remove();
  if (/lukket|lukning|lukkedage|åbningstider/iu.test(text(outside)))
    throw Error("Additional Strandpark opening notice needs review");
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  const holiday = /^Særlige åbningstider i julen 26\. december: (\d\d\.\d\d-\d\d\.\d\d) 31\. december: (\d\d\.\d\d-\d\d\.\d\d) Wellnessområdet holder lukket den 24\.-25\. december samt den 1\. januar\. /u.exec(parts[2]);
  if (holiday ? day < "2026-12-01" || day > "2027-01-01" : day <= "2027-01-01")
    throw Error("Strandpark holiday edition needs review");
  const rates = /^For hotelgæster Fra \d+ kr\. for 2 timers adgang For eksterne gæster Fra ([1-9]\d{1,3}) kr\. for 2 timers adgang$/u.exec(parts[2].slice(holiday?.[0].length ?? 0));
  if (!rates) throw Error("Strandpark external guest terms changed");
  const exceptions = holiday ? [
    { from: "2026-12-24", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: interval(holiday[1]) },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: interval(holiday[2]) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ] : [];
  const hours = [{ kind: "swim", label: "Wellness", week, notes: [], source }];
  const admission = { ...source, title: "Strandpark Wellness", scope: "Eksterne gæster, 2 timers adgang",
    prices: ["Fra " + rates[1] + " kr."], terms: ["Fra 16 år. Børn fra 5 år kun i særlige familie-wellness-tidsrum."] };
  return { hours, exceptions, admission };
}

export const strandparkPool = {
  id, url, parse, fields: ["admission"],
  extra({ facility, section, source }) {
    if (!matches(facility, section) || section.website !== url || section.spaSource !== url ||
        section.hours.length !== 1 || section.hours[0].kind !== "swim" || section.hours[0].label !== "Wellness" ||
        section.hours[0].source?.url !== url || section.sources.hours?.url !== url ||
        !(Date.parse(section.sources.hours.checkedAt) <= Date.parse(source.checkedAt)))
      throw Error("Strandpark destination changed");
  },
  applyDetails(_facility, section, { admission }) {
    const prior = section.admission?.[0];
    if (section.admission?.length) {
      // Only our single external-guest rate is refreshed. Keep independently
      // edited terms and additional tickets. A changed rate applies at once.
      if (section.admission.length !== 1 || prior.prices?.length !== 1 || !/^Fra [1-9]\d{1,3} kr\.$/u.test(prior.prices[0]) ||
          !isDeepStrictEqual(prior, { ...admission, checkedAt: prior.checkedAt, prices: prior.prices })) return;
      const elapsed = Date.parse(admission.checkedAt) - Date.parse(prior.checkedAt);
      if (!(elapsed >= (prior.prices[0] === admission.prices[0] ? 12 * 60 * 60_000 : 0))) return;
    }
    section.admission = [admission];
  },
};

// On Lenovo only this operator's direct 403 was resolved by the Swedish
// desktop headers used for Ersbodabadet. Never forward a caller-supplied URL.
async function recoverStrandpark(run, signal) {
  const args = [
    "--disable", "--fail", "--silent", "--show-error", "--max-time", "8",
    "--max-filesize", "2000000",
    "-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
    "-H", "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "-H", "Accept-Language: sv-SE,sv;q=0.9,en;q=0.8",
    "-H", "Upgrade-Insecure-Requests: 1",
    "-H", 'Sec-CH-UA: "Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
    "-H", "Sec-CH-UA-Mobile: ?0",
    "-H", 'Sec-CH-UA-Platform: "Windows"',
    "-H", "Sec-Fetch-Dest: document",
    "-H", "Sec-Fetch-Mode: navigate",
    "-H", "Sec-Fetch-Site: none",
    "-H", "Sec-Fetch-User: ?1",
    "--proto", "=https", "--max-redirs", "0",
    "--write-out", "\n%{http_code}\t%{num_redirects}\t%{url_effective}\t%{content_type}",
    url,
  ];
  const { stdout } = await run(process.platform === "win32" ? "curl.exe" : "curl", args, {
    encoding: "utf8", maxBuffer: 2_000_000, timeout: 10_000, windowsHide: true, signal,
  });
  const split = stdout.lastIndexOf("\n");
  const [status, redirects, effective, type] = stdout.slice(split + 1).split("\t");
  if (split < 1 || status !== "200" || redirects !== "0" || effective !== url ||
      !/^text\/html(?:;|$)/iu.test(type)) throw Error("Strandpark fallback rejected response");
  const html = stdout.slice(0, split);
  strandparkPage(load(html));
  return html;
}

// One recovery per refresh, even if a failed filter download is retried by
// the timetable. The ordinary shared-page cache handles successful downloads.
export function withStrandparkFallback(request, run = promisify(execFile)) {
  let recovery;
  return async (target, options) => {
    const response = await request(target, options);
    if (target !== url || response.status !== 403 || response.url !== url || response.redirected ||
        (options?.method ?? "GET") !== "GET") return response;
    await response.body?.cancel();
    recovery ??= recoverStrandpark(run, options?.signal);
    try {
      return new Response(await recovery, { headers: { "content-type": "text/html; charset=utf-8" } });
    } catch (error) {
      throw new Error("Strandpark HTTP 403 and fallback failed: " + (error.code ?? error.message), { cause: error });
    }
  };
}
