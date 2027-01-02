import { finnishAccordionArticle } from "./fi-visitor-accordion.mjs";
import { hayrylaCourseFingerprint } from "./fi-hayryla-course.mjs";
import { vierumakiAccessibilityFingerprint } from "./fi-vierumaki-accessibility.mjs";
import { flamingoSportLaneFingerprint } from "./fi-flamingo-sport-lane.mjs";
import { applySkyPoolPage, skyPoolPage } from "./fi-sky-pool.mjs";
import { finnishTariffFallback } from "./fi-browser-source.mjs";
import { createHash } from "node:crypto";
import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";
import { stGeorgeEventFingerprint, stGeorgeEventUrl } from "./fi-st-george-events.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import {adaptedAccessPairFingerprint,adaptedAccessSectionMatches,adaptedAccessMatches,adaptedAccessReviews,readAdaptedAccessPair} from "./fi-adapted-venue-source.mjs";
import { lieksaIndoorFingerprint } from "./fi-lieksa-indoor-article.mjs";
import { paaluCafeDirectoryFingerprint, tgCafeDirectoryFingerprint } from "./fi-operator-cafe-directory.mjs";
import { syotePuikkariFingerprint } from "./fi-datahub-tourism-product.mjs";
import { reviewSlot, weeklyReviewSlots } from "./nordic-review-slots.mjs";
import { stableFinnishTariffSlots } from "./fi-stable-tariff-slots.mjs";
import { finnishVisitorReviews } from "./fi-reviewed-visitor-facts.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import { matchesFinnishVisitorReview, matchesFinnishVisitorSite, recordFinnishVisitorFacts } from "./fi-visitor-facts.mjs";

const byFacility = Map.groupBy(finnishVisitorReviews, r => r.facility ?? r.section);
const pages = finnishVisitorReviews.flatMap(r => r.entries.filter(e => e.digest&&!e.adaptedAccessPair));
// New scoped spa evidence supplements existing sources without moving
// any previously deployed weekly visitor or tariff slots. Existing shared
// URLs keep their original slots; new exact physical sources use their own lane.
const slots = weeklyReviewSlots(pages.filter(e=>!e.spaPhysical121).map(e => e.url));
const spaPhysical121Slots=weeklyReviewSlots(pages.filter(e=>e.spaPhysical121&&!e.spaPhysical121Extra&&!slots.has(e.url)).map(e=>e.url));
const spaTowers121ExtraSlots=weeklyReviewSlots(pages.filter(e=>e.spaPhysical121Extra&&!slots.has(e.url)&&!spaPhysical121Slots.has(e.url)).map(e=>e.url));
// Separate weekly source lane: new accessibility pairs never shift an existing source slot.
const adaptedAccessSlots=weeklyReviewSlots(adaptedAccessReviews.flatMap(r=>r.entries.map(e=>e.url)));
const tariffs = stableFinnishTariffSlots(pages.filter(e => e.admission).map(e => e.url), "visitor");

function scheduled(entry, checkedAt) {
  // Published prices are hidden after 24 hours. Reserve a half-hour slot
  // twice a day per tariff, leaving time to recover after a missed run.
  const slot = reviewSlot(checkedAt);
  if(entry.adaptedAccessPair)return slot===adaptedAccessSlots.get(entry.url);
  if(entry.spaPhysical121Extra&&!slots.has(entry.url)&&!spaPhysical121Slots.has(entry.url))return slot===spaTowers121ExtraSlots.get(entry.url);
  if(entry.spaPhysical121&&!slots.has(entry.url))return slot===spaPhysical121Slots.get(entry.url);
  return tariffs.has(entry.url) ? slot % 24 === tariffs.get(entry.url) % 24 : slot === slots.get(entry.url);
}

function visitorDocument(url, fetchImpl) {
  return readNordicVisitorDocument(url, fetchImpl, { label: "Finnish", fallback: finnishTariffFallback });
}

export function finnishVisitorPages(market, facility, checkedAt, planning = false) {
  if (market !== "fi") return [];
  const sky = facility.id === "fi-hype-sky-pool" && skyPoolPage(facility, checkedAt);
  const result = sky ? [sky] : [];
  for (const review of byFacility.get(facility.id) ?? []) {
    const section = facility.sections.find(s => s.id === review.section);
    if (!section || !matchesFinnishVisitorReview(review, facility, section)) continue;
    for (const entry of review.entries) {
      if(entry.adaptedAccessPair&&!adaptedAccessMatches(entry.adaptedAccessPair,facility,section))continue;
      if (!entry.digest || !(Date.parse(entry.digestCheckedAt ?? entry.checkedAt) <= Date.parse(checkedAt)) ||
          (entry.lastAdmission && Date.parse(checkedAt) >= Date.parse(entry.lastAdmission)) ||
          (entry.courseValidTo && dateIn({checkedAt}) > entry.courseValidTo) ||
          (entry.positiveProofThrough && dateIn({checkedAt}) > entry.positiveProofThrough) ||
          (entry.negativeProofThrough && dateIn({checkedAt}) > entry.negativeProofThrough) ||
          (!planning && !scheduled(entry, checkedAt))) continue;
      const keys = Object.keys(entry.amenities ?? {});
      if (entry.note || entry.scopedNote || entry.plannedNotice) keys.push("visitor");
      if (entry.admission) keys.push("admission");
      if (entry.newPool || entry.geometry || entry.katariinaPoolScope || entry.matinkylaPoolScope139 || entry.spaPhysical121==="jarvi") keys.push("dimensions");
      if (["regatta","jarvi","naantali"].includes(entry.spaPhysical121) || entry.lieksaTemperatureCorrection || entry.matinkylaPoolScope139 || entry.katariinaPoolScope && entry.sectionId==="fi-kotkan-uimala-katariina" || entry.pools?.some(p => p.temperature || p.temperatureMinimum !== undefined ||
          p.temperatureApproximate !== undefined || p.temperatureRangeApproximate)) keys.push("temperature");
      result.push({ sectionId: section.id, url: entry.url, keys, review, entry,
        ...(entry.pdf && { readDocument: visitorDocument }),
        ...(entry.adaptedAccessPair && {readDocument:(url,fetchImpl)=>readAdaptedAccessPair(entry.adaptedAccessPair,url,fetchImpl)}) });
    }
  }
  return result;
}

export function applyFinnishVisitorPage(page, section, data, checkedAt) {
  if (page.skyPool) return applySkyPoolPage(section, data, checkedAt);
  const { entry, review } = page;
  const digest = entry.adaptedAccessPair ? adaptedAccessPairFingerprint(entry.adaptedAccessPair,page.url,data) :
    entry.lieksaIndoor ? lieksaIndoorFingerprint(data, page.url).digest :
    entry.hayrylaCourse ? hayrylaCourseFingerprint(data, page.url) :
    entry.vierumakiAccessibility ? vierumakiAccessibilityFingerprint(data, page.url).digest :
    entry.flamingoSportLane ? flamingoSportLaneFingerprint(data, page.url).digest :
    entry.paaluCafe ? paaluCafeDirectoryFingerprint(data, page.url, entry.paaluCafe) :
    entry.tgCafePanel ? tgCafeDirectoryFingerprint(data, page.url, entry.tgCafePanel).digest :
    entry.syotePuikkari ? syotePuikkariFingerprint(data, page.url).digest :
    entry.pdf ? createHash("sha256").update(data).digest("hex") :
    entry.panel ? finnishAccordionArticle(data, page.url, entry.panel).digest :
    page.sectionId === "fi-st-george-care" && page.url === stGeorgeEventUrl ? stGeorgeEventFingerprint(data, page.url).digest :
    nordicPageFingerprint(data, page.url).digest;
  if (page.sectionId !== section.id || !matchesFinnishVisitorSite(review, section) || page.url !== entry.url ||
      (entry.adaptedAccessPair&&!adaptedAccessSectionMatches(entry.adaptedAccessPair,section)) ||
      !(Date.parse(entry.digestCheckedAt ?? entry.checkedAt) <= Date.parse(checkedAt)) ||
      (entry.lastAdmission && Date.parse(checkedAt) >= Date.parse(entry.lastAdmission)) ||
      digest !== entry.digest) {
    throw new Error("Finnish visitor article changed. Check the current venue and terms before renewing its evidence.");
  }
  recordFinnishVisitorFacts(section, entry, checkedAt, true);
}
