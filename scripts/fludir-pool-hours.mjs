import { isDeepStrictEqual as same } from "node:util";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { assertCapturedLines, checkEdition, icelandInterval, normalized, pageLines,
  regularHours } from "./iceland-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const fludirPoolUrl = "https://www.fludir.is/is/thjonusta/ithrottir-og-utivist/ithrottamannvirki/sundlaug";
export const fludirHolidayUrl = "https://www.fludir.is/is/frettir/opnunartimi-sundlaugar-og-ithrottahuss-yfir-hatidarnar";

const identity=Object.freeze({
  id:"is-sundlaugin-a-fludum", name:"Sundlaugin á Flúðum", municipality:"Hrunamannahreppur", code:"8710",
  address:"Flúðum, 846 Flúðum (dreifbýli)", point:[64.1288661,-20.3245354],
});
const websites=new Set([fludirPoolUrl,"https://laug.is/laug/sundlaugin-a-fludum"]);
const knownPool={name:"25 m laug",kind:"lap",length:25};
export function fludirDestination(facility,section) {
  const prior=section?.sources?.hours;
  return !!(facility?.id===identity.id&&section?.id===identity.id&&facility.sections?.length===1&&
    facility.name===identity.name&&section.name===identity.name&&facility.operator===""&&
    facility.municipality===identity.municipality&&facility.municipalityCode===identity.code&&
    section.address===identity.address&&same(section.location,identity.point)&&websites.has(section.website)&&
    section.environment==="outdoor"&&!facility.hotel&&!facility.upcoming&&!section.reservationOnly&&!section.memberSwimming&&
    same(section.pools,[knownPool])&&(
      same(prior,{url:section.website,checkedAt:""})&&!section.hours?.length&&!section.sources.specialHours ||
      prior?.url===fludirPoolUrl&&Number.isFinite(Date.parse(prior.checkedAt))&&
      (!section.sources.specialHours||section.sources.specialHours.url===fludirHolidayUrl)
    ));
}

const posterPath = "/static/files/_blob/8ulbv1wtfzvcoarm3i8roo.png";
export const fludirPosterUrl = new URL(posterPath, fludirHolidayUrl).href;
const posterHash = "f6e515c8e8a33975aeca4c5848efe0c5ca42f68e6d62f346176b4f8cc8a25941";
const holidayEnd = "2027-01-01";

// The municipality's dated article identifies this poster. Transcribe the
// Sundlaug column only, separate from the sports hall and its family sessions.
const holiday = [
  ["2026-12-23", "09:00-12:00"], ["2026-12-24", "Lokað"], ["2026-12-25", "Lokað"],
  ["2026-12-26", "13:00-18:00"], ["2026-12-27", "13:00-18:00"],
  ["2026-12-28", "16:00-20:30"], ["2026-12-29", "16:00-20:30"], ["2026-12-30", "16:00-20:30"],
  ["2026-12-31", "09:00-12:00"], ["2027-01-01", "Lokað"],
];

export function parseFludirPool(html, source, notice, poster) {
  if(source.url!==fludirPoolUrl) throw new Error("Flúðir source identity changed");
  const today = checkEdition(source);
  assertCapturedLines(pageLines(load(html)), [
    "Sundlaugin á Flúðum",
    "845 – Flúðir Sími 480 6625 Opnunartími sundlaugarinnar:",
    "Vetraropnun: ( 16. ágúst - 31. maí)",
    "Opið alla virka daga frá kl. 16:00 - 20:30 Morgunopnun á fimmtudögum frá kl. 06:00 - 09:00 Laugardaga og sunnudaga frá kl. 13:00 - 18:00.",
    "Sumaropnun ( 1. júní til 15. ágúst) Á virkum dögum: 10:00-20:00 Um helgar: 10:00-18:00",
  ]);
  if (today <= holidayEnd) {
    const $ = load(notice);
    assertCapturedLines(pageLines($), [
      "Opnunartími sundlaugar og íþróttahúss yfir hátíðarnar",
      "Breyttur opnunartími verður í sundlauginni og íþróttahúsinu á Flúðum yfir jólin og áramótin, frá 23. desember 2026 til 1. janúar 2027",
    ]);
    const links = $("#main img").filter((_, node) =>
      [posterPath, fludirPosterUrl].includes(normalized($(node).attr("src") ?? "")));
    if (links.length !== 1 || !poster || createHash("sha256").update(poster).digest("hex") !== posterHash) {
      throw new Error("Flúðir holiday poster missing or changed: " + fludirPosterUrl);
    }
  }
  const afternoon = icelandInterval("16:00-20:30");
  const weekend = icelandInterval("13:00-18:00");
  const winter = [afternoon, afternoon, afternoon, [...icelandInterval("06:00-09:00"), ...afternoon], afternoon, weekend, weekend];
  const summer = Array.from({ length: 7 }, (_, index) => icelandInterval(index < 5 ? "10:00-20:00" : "10:00-18:00"));
  return {
    hours: [
      {...regularHours("Vetraropnun", "swim", winter, today, "2027-05-31", source),facilityOnly:true},
      {...regularHours("Sumaropnun", "swim", summer, "2027-06-01", "2027-08-15", source),facilityOnly:true},
      regularHours("Síðasti aðgangur óstaðfestur", "entry", Array(7).fill(null), today, "2027-08-15", source),
    ],
    exceptions: today <= holidayEnd ? holiday.map(([date, value]) => ({
      from: date, to: date, kind: "swim", intervals: icelandInterval(value),
    })) : [],
    ...(today <= holidayEnd && { specialHours: { ...source, url: fludirHolidayUrl } }),
  };
}

async function fetchPoster(fetchImpl) {
  const response = await fetchSourceResponse(fludirPosterUrl, { signal: AbortSignal.timeout(12000) },
    (destination, options) => fetchImpl(destination.href, options));
  if (!response.ok || !/^image\/png\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("Flúðir holiday poster unavailable: " + fludirPosterUrl);
  }
  return readSourceResponse(response, "bytes");
}

export function fludirPoolForRefresh() {
  return {
    slug: "fludir", url: fludirPoolUrl, destination: fludirDestination,
    async collect(source, _slug, { fetchImpl }) {
      const today = checkEdition(source);
      const [html, notice, poster] = await Promise.all([
        fetchNordicSource(fludirPoolUrl, { fetchImpl }),
        today <= holidayEnd ? fetchNordicSource(fludirHolidayUrl, { fetchImpl }) : "",
        today <= holidayEnd ? fetchPoster(fetchImpl) : undefined,
      ]);
      return parseFludirPool(html, source, notice, poster);
    },
  };
}
