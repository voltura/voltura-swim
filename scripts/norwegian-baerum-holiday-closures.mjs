import { load } from "cheerio";

const base = "https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/";
const nadderud = "no-nadderudhallen";
const bip = "no-baerum-idrettspark-svommehall";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const yearEnd = "2027-01-01";
const editions = new Map([
  [nadderud, {
    url: base + "nadderudhallen/",
    banner: "Åpningstider julen 2026 - Mandag 21. desember og tirsdag 22. desember: billettsalg 1000-1600, lille julaften: billettsalg 1000-1600, julaften: billettsalg 0800-1000, 1. og 2. juledag: stengt, 27. - 30. desember: billettsalg 1000-1600, nyttårsaften: stengt, 1. nyttårsdag: stengt - BIP svømmehall holder åpent nyttårsaften.",
    closures: ["2026-12-25", "2026-12-26", "2026-12-31", yearEnd],
  }],
  [bip, {
    url: base + "barum-idrettspark-svommehall/",
    banner: "Åpningstider julen 2026 - Mandag 21. desember: Fagdag livredding, stengt, tirsdag 22. desember: billettsalg 1000-1600, lille julaften: billettsalg 1000-1600, julaften: stengt, 1. og 2. juledag: stengt, 27. - 30. desember: billettsalg 1000-1600, nyttårsaften: billettsalg 1000-1300, 1. nyttårsdag: stengt - Nadderud svømmehall holder åpent julaften 0800-1000",
    closures: ["2026-12-21", "2026-12-24", "2026-12-25", "2026-12-26", yearEnd],
  }],
]);

export function parseBaerumHolidayClosures(html, source, id) {
  const descriptor = editions.get(id);
  const localDate = oslo.format(new Date(source.checkedAt));
  if (!descriptor || source.url !== descriptor.url || localDate < "2026-12-10" || localDate > yearEnd) {
    throw new Error("No reviewed Bærum holiday edition for today");
  }
  const $ = load(html);
  const banners = $("main aside[role='note'] > p").map((_, p) => $(p).text().replace(/\s+/gu, " ").trim())
    .get().filter(text => text.startsWith("Åpningstider julen "));
  if (banners.length !== 1 || banners[0] !== descriptor.banner) {
    throw new Error("Bærum venue holiday notice changed; re-review");
  }
  // Banner lists ticket sales, not when swimmers must leave the water.
  // Only its explicit closures are structured swim information.
  return { hours: [], exceptions: descriptor.closures.map(date => ({ from: date, to: date, kind: "swim", intervals: [] })) };
}

export const baerumHolidayPools = [...editions].map(([id, descriptor]) => ({
  id, url: actual => actual === id ? descriptor.url : undefined, parse: parseBaerumHolidayClosures, through: yearEnd,
}));
