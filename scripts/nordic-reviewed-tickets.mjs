import {recordForestStanding145} from "./forest-lagoon-booking-ticket.mjs";
import {recordNordnesOwnerTariff131,recordNordnesRetainedAutumn131,isNordnesTariff131Split,supersededNordnesTariff131} from "./norwegian-nordnes-owner-tariff131.mjs";
import {recordSagenePass123} from "./norwegian-sagene-pass123.mjs";
import {matchesHellulaugAccessSection} from "./iceland-hellulaug-access.mjs";
import {matchesSeljavallalaugAccessSection} from "./iceland-seljavallalaug-access.mjs";
import { isDeepStrictEqual } from "node:util";
import { retirePriceNote } from "./nordic-ticket-notes.mjs";
import { isNordicReviewDestination, matchesNordicReviewPin, matchesReviewWebsite } from "./nordic-review-destination.mjs";
import { danishTicketReviews } from "./danish-ticket-reviews.mjs";
import { norwegianTicketReviews } from "./norwegian-ticket-reviews.mjs";
import { icelandTicketReviews } from "./iceland-ticket-reviews.mjs";

import { alandTicketReviews } from "./aland-ticket-reviews.mjs";

export const nordicTicketReviews = Map.groupBy([...alandTicketReviews, ...danishTicketReviews, ...norwegianTicketReviews, ...icelandTicketReviews],
  review => review.sectionId);

function sameOffer(active, review) {
  return active && Date.parse(active.checkedAt) >= Date.parse(review.checkedAt) &&
    isDeepStrictEqual(active, { ...review.offer, url: review.url, checkedAt: active.checkedAt });
}

// A later seed merge can otherwise append the original price list again
// if the operator changed its URL, ticket title or conditions.
export function isSupersededNordicTicket(section, entry) {
  if(section.id==="no-nordnes-sjobad"&&supersededNordnesTariff131(section,entry,(nordicTicketReviews.get(section.id)??[]).find(r=>r.nordnes2027Tariff===true)))return true;
  return (nordicTicketReviews.get(section.id) ?? []).some(review =>
    [review.previous, ...(review.previousAlternatives ?? [])].some(prior => prior && isDeepStrictEqual(entry, prior)) &&
    section.admission?.some(offer => sameOffer(offer, review)));
}

// Do not replace an independent tariff, add a second interpretation of a
// ticket, or recheck a price outside the years covered by the tariff table.
export function recordNordicTicket(section, review, source, rechecked = false) {
  if(review.forestStanding145===true)return recordForestStanding145(section,review,source,rechecked);
  if(review.sagenePass123===true)return recordSagenePass123(section,review,source,rechecked);
  if(review.nordnesOwnerTariff131===true)return recordNordnesOwnerTariff131(section,review,source,(nordicTicketReviews.get(section.id)??[]).find(r=>r.nordnes2027Tariff===true),rechecked);
  if(review.nordnes2027Tariff===true&&isNordnesTariff131Split(section,review))return recordNordnesRetainedAutumn131(section,review,source,rechecked);
  if (!review.proofs?.length || !review.offer.prices?.length || section.id !== review.sectionId ||
      review.seljavallalaugAccess && !matchesSeljavallalaugAccessSection(section) ||
      review.hellulaugAccess && !matchesHellulaugAccessSection(section) ||
      source.url !== review.url || !(Date.parse(source.checkedAt) >= Date.parse(review.checkedAt)) ||
      (review.from && (!rechecked || !(Date.parse(source.checkedAt) >= Date.parse(review.from)))) ||
      (review.until && !(Date.parse(source.checkedAt) < Date.parse(review.until)))) return false;
  const previous = section.admission ?? [];
  if (previous.length > 1) {
    // An individually reviewed, exact set of duplicate legacy receipts may
    // be replaced together. Unknown, changed or independent receipts fail
    // closed; normal ticket rules can never replace multiple offers.
    const expected = [review.previous, ...(review.previousAlternatives ?? [])];
    if (review.exactPreviousSet !== true || expected.length !== previous.length ||
      expected.some(prior => !prior || Date.parse(prior.checkedAt) > Date.parse(source.checkedAt) ||
        previous.filter(active => isDeepStrictEqual(active, prior)).length !== 1) ||
      previous.some(active => expected.filter(prior => isDeepStrictEqual(active, prior)).length !== 1)) return false;
  } else if (previous.length === 1) {
    const [active] = previous;
    // A prior collector may have checked the same old ticket again.
    // Replacing a newer timestamp requires a fresh article match.
    const replacesReviewed = [review.previous, ...(review.previousAlternatives ?? [])].some(prior => prior && (rechecked
      ? isDeepStrictEqual(active, { ...prior, checkedAt: active.checkedAt }) &&
        Date.parse(active.checkedAt) <= Date.parse(source.checkedAt)
      : isDeepStrictEqual(active, prior) && Date.parse(active.checkedAt) < Date.parse(review.checkedAt)));
    if (!replacesReviewed && (!rechecked || !sameOffer(active, review) ||
        !(Date.parse(active.checkedAt) <= Date.parse(source.checkedAt)))) return false;
  }
  section.admission = [{ ...source, ...structuredClone(review.offer) }];
  if (rechecked || review.retireOnVerifiedImport === true && !review.from) retirePriceNote(section, review, source.checkedAt);
  return true;
}

export function applyNordicTicketReview(market, facility, section, entry, checkedAt) {
  for (const review of nordicTicketReviews.get(section.id) ?? []) {
    if (!isNordicReviewDestination(market, facility, section, entry, review, checkedAt) ||
        (review.until && !(Date.parse(checkedAt) < Date.parse(review.until)))) continue;
    if (recordNordicTicket(section, review, { url: review.url, checkedAt: review.checkedAt })) return true;
  }
  return false;
}

// The two named operators have independently reviewed 2026 tariffs with
// explicit year-end expiry and adopted, separately verified 2027 successors.
// If the successor fetch fails, the old price cannot remain publicly current
// merely because its source was checked less than 24 hours ago. Keep the
// exact historical receipt in the preceding immutable catalogue and the
// reviewed rule, and leave the visitor's original links untouched.
const norway2026Closed = new Set(["no-surnadal-svommehall", "no-bomlo-symjehall"]);
const norway2026End = "2026-12-31T23:00:00Z";
export function retireExpiredNorwegianYearTickets(candidate, checkedAt) {
  const at = Date.parse(checkedAt);
  const end = Date.parse(norway2026End);
  if (candidate.market !== "no" || !Number.isFinite(at) || at < end) return false;
  let changed = false;
  for (const facility of candidate.facilities) {
    if (!norway2026Closed.has(facility.id) || facility.sections.length !== 1) continue;
    const [section] = facility.sections;
    const rules = nordicTicketReviews.get(section.id) ?? [];
    const old = rules.find(rule => rule.until === norway2026End);
    const successor = rules.find(rule => rule.from === norway2026End);
    if (section.id !== facility.id || !old?.offer || !successor?.offer || !successor.previous ||
        section.admission?.length !== 1 ||
        !matchesNordicReviewPin(facility, section, old.destination) ||
        !matchesNordicReviewPin(facility, section, successor.destination) ||
        !matchesReviewWebsite(section, old.website ?? old.url) ||
        !matchesReviewWebsite(section, successor.website ?? successor.url)) continue;
    const [active] = section.admission;
    const observed = Date.parse(active.checkedAt);
    // Exact equality against both reviewed editions' ownership declarations.
    // No independent offer, amended later check, or mixed tariff is removed.
    if (!Number.isFinite(observed) || observed < Date.parse(old.checkedAt) || observed >= end ||
        !isDeepStrictEqual(active, { ...old.offer, url: old.url, checkedAt: active.checkedAt }) ||
        !isDeepStrictEqual(active, { ...successor.previous, checkedAt: active.checkedAt })) continue;
    section.admission = [];
    changed = true;
  }
  return changed;
}

// Bømlo's original visitor note predates the adopted 2027 tariff. Do not
// retire its uncertainty statement until the exact successor has actually
// been checked on/after its effective date and published in this section.
const bomloPreviousNote = "Barn under 12 år må ha med vaksen over 18 år (maks tre barn per vaksen); under 10 år skal den vaksne bade saman med barnet. Frå 10 år kan ein bade åleine med våtkort. Opplæringsbassenget har rampe med rekkverk ned i vatnet. Badebleie er påbode og inkludert i billetten for dei som treng bleie. Fotoforbod. Publisert prislista gjeld 2026; 2027-prisar er ikkje bekrefta.";
const bomloRetiredPricePhrase = " Publisert prislista gjeld 2026; 2027-prisar er ikkje bekrefta.";
export function retirePublishedBomloPriceNote(candidate, checkedAt) {
  const at = Date.parse(checkedAt);
  const end = Date.parse(norway2026End);
  if (candidate.market !== "no" || !Number.isFinite(at) || at < end) return false;
  const id = "no-bomlo-symjehall";
  const facility = candidate.facilities.find(f => f.id === id);
  if (facility?.sections.length !== 1) return false;
  const [section] = facility.sections;
  const successor = nordicTicketReviews.get(id)?.find(rule => rule.from === norway2026End);
  if (section.id !== id || !successor?.offer || section.admission?.length !== 1 ||
      !matchesNordicReviewPin(facility, section, successor.destination) ||
      !matchesReviewWebsite(section, successor.website ?? successor.url)) return false;
  const [active] = section.admission;
  const verified = Date.parse(active.checkedAt), visitAt = Date.parse(section.sources?.visit?.checkedAt);
  if (!Number.isFinite(verified) || verified < end || verified > at ||
      !Number.isFinite(visitAt) || visitAt > verified || !sameOffer(active, successor) ||
      !section.visit?.notes?.includes(bomloPreviousNote)) return false;
  const remaining = bomloPreviousNote.slice(0, -bomloRetiredPricePhrase.length);
  const previous = section.visit.notes;
  // A later review may have reintroduced the exact seed note alongside
  // the corrected version. Keep every other note and provenance unchanged.
  let seen = previous.includes(remaining);
  section.visit.notes = previous.flatMap(note => {
    if (note !== bomloPreviousNote) return [note];
    if (seen) return [];
    seen = true;
    return [remaining];
  });
  return true;
}

// A seed merge can restore the historical 2026-only price warning after
// the adopted 2027 price was imported. Remove the exact text only while
// the verified tariff is current, not if its independent successor differs.
function retirePublishedExactPriceNote(candidate,checkedAt,id,selector) {
  if(candidate.market!=="no")return false;
  const facility=candidate.facilities.find(f=>f.id===id);
  if(facility?.sections.length!==1)return false;
  const section=facility.sections[0],rule=nordicTicketReviews.get(section.id)?.find(r=>r.retireOnVerifiedImport&&r.retiredPriceNote&&selector(r));
  const at=Date.parse(checkedAt),active=section.admission?.[0],verified=Date.parse(active?.checkedAt);
  if(!rule||section.id!==facility.id||!Number.isFinite(at)||!Number.isFinite(verified)||at<verified||at-verified>86400000||
    !sameOffer(active,rule)||section.admission.length!==1||!matchesNordicReviewPin(facility,section,rule.destination)||
    !matchesReviewWebsite(section,rule.website)||Date.parse(section.sources?.visit?.checkedAt)>verified||
    !section.visit?.notes.includes(rule.retiredPriceNote))return false;
  const before=section.visit.notes;
  let seen=before.includes(rule.remainingNote);
  section.visit.notes=before.flatMap(note=>{
    if(note!==rule.retiredPriceNote)return [note];
    if(seen)return [];
    seen=true;return [rule.remainingNote];
  });
  return true;
}

export function retirePublishedRakkestadPriceNote(candidate,checkedAt) {
  return retirePublishedExactPriceNote(candidate,checkedAt,"no-rakkestad-folkebad",r=>r.framsiktTariff);
}

export function retirePublishedSaudaPriceNote(candidate,checkedAt) {
  return retirePublishedExactPriceNote(candidate,checkedAt,"no-saudahallen",r=>r.saudaAdmission);
}

export function retirePublishedKongsbergPriceNote(candidate,checkedAt) {
  return retirePublishedExactPriceNote(candidate,checkedAt,"no-kongsberg-svommehall",r=>r.framsiktTariff);
}
