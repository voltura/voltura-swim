import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const requestUrl = "https://www.ksls.se/start/?ID=432782";
const canonicalUrl = "https://ksls.web.sportadmin.se/start/?ID=432782";
const pools = new Map([
  ["arkelstorpsbadet", "Arkelstorp"], ["forsakarsbadet", "Degeberga"],
  ["huarodsbadet", "Huaröd"], ["tollarpsbadet", "Tollarp"], ["torsebrobadet", "Torsebro"],
  ["vabadet", "Vä"], ["kantarellbadet", "Åhus"],
]);

export function kristianstadPrivateSwimPoolIds(html) {
  const $ = load(html);
  const canonical = $('link[rel="canonical"]');
  const heading = $("p:has(> strong)").filter((_, node) =>
    normal($(node).text()) === "P r i v a t u n d e r v i s n i n g");
  if (canonical.length !== 1 || canonical.attr("href") !== canonicalUrl ||
    normal($("title").text()) !== "Kristianstads SLS — Kurser" || heading.length !== 1 ||
    heading.next("p").length !== 1) return;
  const locales = normal(heading.next("p").text()).match(
    /^Privatundervisningen erbjuds året runt på Badriket och under utomhussäsongen på de utomhusbad som är öppna[.] Utomhusbassängerna är belägna i (.+)[.]$/u)?.[1];
  if (!locales) return;
  const names = new Set(locales.split(/,\s*|\s+och\s+/u));
  return new Set([...pools].filter(([, name]) => names.has(name)).map(([id]) => id));
}

export function kristianstadPrivateSwimCollector(fetchOfficial, trySource, checkedAt) {
  let shared;
  return async (section, prior) => {
    if (!pools.has(section.id) || section.environment !== "outdoor" || section.amenities.classes?.available === false) return;
    shared ??= Promise.resolve(trySource(requestUrl, async () => kristianstadPrivateSwimPoolIds(await fetchOfficial(requestUrl))));
    const matches = await shared;
    const current = section.amenities.classes;
    const previous = prior?.amenities.classes;
    if (current?.available === true && current.source?.url && current.source.url !== canonicalUrl) return;
    if (matches?.has(section.id)) {
      section.amenities.classes = { available: true, source: { url: canonicalUrl, checkedAt } };
    } else if (current?.available == null && previous?.available === true && previous.source?.url === canonicalUrl) {
      // The seasonal course page names pools that are open; omission proves neither withdrawal nor closure.
      section.amenities.classes = previous;
    }
  };
}
