import { nordicReviewedArticles } from "./nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesReviewedArticleDigest } from "./norwegian-roros-article-editions.mjs";
import {gardabaer2027TariffDigest} from "./gardabaer-2027-tariff-proof.mjs";
import { recordNordicTicket } from "./nordic-reviewed-tickets.mjs";

const halfDay = 12 * 60 * 60 * 1000;

// Only these exact Icelandic public 2027 tariff articles are also the
// normal timetable source. Their reviewed effective dates and exact
// offer ownership are independently enforced by fetchedAdmissionChanges.
const icelandNewYearRaw = new Map([
  ["is-asvallalaug", "https://hafnarfjordur.is/sundlaug/asvallalaug/"],
  ["is-sudurbaejarlaug", "https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/"],
  ["is-sundholl-hafnarfjardar", "https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/"],
  ["is-lagafellslaug", "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/"],
  ["is-varmarlaug", "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/"],
  ["is-alftaneslaug","https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug"],
  ["is-asgardslaug","https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug"],
  ["is-urridaholtslaug","https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/urridaholtslaug"],
]);
export function icelandFetchedAdmissionEligible(facility, url, checkedAt) {
  return Date.parse(checkedAt) >= Date.parse("2027-01-01T00:00:00Z") &&
    icelandNewYearRaw.get(facility.id) === url && facility.sections.length === 1 &&
    facility.sections[0].id === facility.id;
}


// Reuse only raw HTML already obtained by a venue's ordinary public-page
// loader. The scheduled article collector remains responsible for every
// other URL, documents, and independently reviewed field. This operation
// never downloads, retries, or changes the review schedule.
export function fetchedAdmissionChanges(market, facility, url, html, checkedAt) {
  if (typeof html !== "string" || !html.trim()) return [];
  const pages = nordicReviewedArticles(market, facility, checkedAt, true)
    .filter(page => page.url === url && !page.readDocument && page.keys.includes("admission"));
  if (!pages.length) return [];
  let digest;
  const changed = [];
  for (const page of pages) {
    const section = facility.sections.find(item => item.id === page.sectionId);
    const previous = section.admission ?? [];
    // Do not opportunistically replace another source or conflicting offers.
    // The existing scheduled collector still handles explicit prior editions.
    if (previous.length > 1 || previous.length && (previous[0].url !== url ||
      !(Date.parse(checkedAt) - Date.parse(previous[0].checkedAt) >= halfDay))) continue;
    try {
      digest ??= reviewedArticleFingerprint(html, url).digest;
    } catch {
      return changed;
    }
    for (const rule of page.rules) {
      if (!rule.offer) continue;
      try {
        if (!matchesReviewedArticleDigest(rule, rule.gardabaerTariff2027 ? gardabaer2027TariffDigest(html,url) : digest, checkedAt)) continue;
      } catch {
        continue;
      }
      const next = structuredClone(section);
      if (recordNordicTicket(next, rule, { url, checkedAt }, true)) {
        changed.push(next);
        break;
      }
    }
  }
  return changed;
}
