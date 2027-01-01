import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { admissionVisible } from "../src/model.ts";
import { validFinnishOfferShape } from "./fi-admission-shape.mjs";
import { reviewSlot } from "./nordic-review-slots.mjs";
import { stableFinnishTariffSlots } from "./fi-stable-tariff-slots.mjs";
import { finnishTariffArticle, readFinnishTicketDocument } from "./fi-ticket-documents-proof.mjs";
import { finnishTicketDocumentReviews } from "./fi-ticket-documents-reviewed.mjs";
import { finnishAnnualPredecessor } from "./fi-expired-annual-tickets.mjs";

const slots = stableFinnishTariffSlots(finnishTicketDocumentReviews.map(item => item.url), "document");
const venues = Map.groupBy(finnishTicketDocumentReviews, item => item.facility ?? item.section);
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" });
const digest = value => createHash("sha256").update(value).digest("hex");

function validWindow(item, checkedAt) {
  const ms = Date.parse(checkedAt);
  // A ticket remains visible for 24 hours, including across local midnight.
  // Never publish the next year's tariff early or carry the old rate over.
  return Number.isFinite(ms) &&
    (!item.from || day.format(new Date(ms)) >= item.from) &&
    (!item.through || day.format(new Date(ms + 86_400_000)) <= item.through);
}

function current(item, checkedAt) {
  // The oldest observation controls expiry. Every supporting request
  // must already have completed.
  return Date.parse(checkedAt) >= Date.parse(item.verifiedAt ?? item.checkedAt) &&
    (!item.retiredAt || Date.parse(checkedAt) < Date.parse(item.retiredAt)) && validWindow(item, checkedAt);
}

function matches(item, section) {
  return section?.id === item.section && section.name === item.name &&
    section.website === item.website && section.environment === item.environment &&
    [item, ...(item.alternateIdentity ? [item.alternateIdentity] : [])].some(identity =>
      (section.address ?? null) === identity.address &&
      Boolean(section.reservationOnly) === Boolean(identity.reservationOnly));
}

// The old edition may have been a PDF, a price poster or a superseded
// municipality decision. Its complete archived row (including the old URL
// and timestamp) is pinned so later operator corrections always take priority.
function matchOffer(item, section, checkedAt) {
  const historical=finnishAnnualPredecessor(item,section,checkedAt);
  if(historical){
    const originalSection={...section,admission:section.admission.map(row=>row===historical.marker?historical.original:row)};
    return matchOffer(item,originalSection,checkedAt)===historical.original?historical.marker:undefined;
  }
  // Tammisaari's old row concerns lane hire. Add the public entrance
  // separately only when that exact rental is still the sole known rate.
  // Either service can reach its scheduled slot first.
  const rentOnly = item.separate && section.admission?.length === 1;
  const entries = section.admission?.filter(row => row.url === item.url ||
    ((!item.separate || rentOnly) && row.url === item.formerUrl));
  if (entries?.length !== 1) return;
  const [entry] = entries;
  const { checkedAt: _at, url, ...terms } = entry;
  if (url === item.url && (isDeepStrictEqual(item.offer, terms) ||
      // Explicit dated edition may supersede the exact complete previously
      // reviewed offer on this same operator URL, independent of its latest check time.
      (item.from && item.previousOffer && isDeepStrictEqual(item.previousOffer, terms)))) return entry;
  if (rentOnly && url === item.formerUrl) {
    const rental = venues.get(item.facility ?? item.section)?.find(row =>
      row.section === item.section && row.url === url && !row.separate);
    if (rental && isDeepStrictEqual(terms, rental.offer)) return entry;
  }
  // These two January 4 Mikkeli editions supersede a still-renewable
  // prior document. An exact canonical previous offer may be rechecked
  // before the effective date without changing any substantive field.
  // Do not authorize other source migrations with this exception.
  if (item.from === "2027-01-04" &&
      item.url === "https://mikkeli.fi/wp-content/uploads/2026/11/Liikuntapalveluiden-hinnasto-2027-1-1.pdf" &&
      ((item.section === "fi-naisvuoren-uimahalli" && url === "https://mikkeli.fi/wp-content/uploads/2024/12/NV-hinnasto-KEVAT-2025.jpg") ||
       (item.section === "fi-viihdeuimala-rantakeidas" && url === "https://mikkeli.fi/wp-content/uploads/2025/01/RK-hinnasto-2025.pdf")) &&
      url === item.formerUrl && item.formerOffer &&
      Date.parse(entry.checkedAt) < Date.parse(checkedAt) &&
      isDeepStrictEqual(item.formerOffer, terms)) return entry;
  // Oulu's ordinary 2026 shared tariff may be rechecked before New Year.
  // Match its exact terms, not an already superseded observation timestamp.
  if (item.from === "2027-01-01" && item.url === "https://www.ouka.fi/media/21678/download" &&
      ["fi-haukiputaan-uimahalli-vesi-jatuli", "fi-raatin-uimahalli"].includes(item.section) &&
      url === "https://www.ouka.fi/en/sport-services-price-list" && url === item.formerUrl &&
      Date.parse(entry.checkedAt) < Date.parse(checkedAt) && item.formerOffer &&
      isDeepStrictEqual(terms, item.formerOffer)) return entry;
  if (url === item.formerUrl && digest(JSON.stringify(entry, Object.keys(entry).sort())) === item.formerDigest) {
    return entry;
  }
}

export function finnishTicketDocuments(market, facility, checkedAt, planning = false) {
  if (!["fi", "ax"].includes(market)) return [];
  const result = [];
  for (const item of venues.get(facility.id) ?? []) {
    const section = facility.sections.find(s => s.id === item.section);
    if (item.market !== market || item.code !== facility.municipalityCode || !matches(item, section) ||
        (item.owner && (facility.name !== item.owner || facility.operator !== item.operator)) ||
        !current(item, checkedAt) || !matchOffer(item, section, checkedAt) ||
        (!planning && reviewSlot(checkedAt) % 24 !== slots.get(item.url))) continue;
    result.push({ sectionId: section.id, url: item.url, keys: ["admission"], item,
      ...(item.listing && { readDocument: (url, fetchImpl) => readFinnishTicketDocument(item, url, fetchImpl) }) });
  }
  return result;
}

// The normal planner already owns the precise archived row. Only a
// still-uninstalled dated edition gets first-day activation priority.
export function finnishTicketDocumentActivationAge(item, section, checkedAt) {
  if (!item.from || !current(item,checkedAt) || day.format(new Date(checkedAt))!==item.from) return;
  const entry=matchOffer(item,section,checkedAt);
  if (!entry || (!entry.prices?.length&&!finnishAnnualPredecessor(item,section,checkedAt)) || !Number.isFinite(Date.parse(entry.checkedAt)) ||
      Date.parse(entry.checkedAt)>=Date.parse(checkedAt)) return;
  const {url,checkedAt:_at,...values}=entry;
  if (url===item.url && isDeepStrictEqual(values,item.offer) && day.format(new Date(entry.checkedAt))>=item.from) return;
  return Date.parse(entry.checkedAt);
}

function install(item, section, checkedAt) {
  const entry = matchOffer(item, section, checkedAt);
  if (!entry) return false;
  const adding = item.separate && entry.url === item.formerUrl;
  if (!adding && !(Date.parse(entry.checkedAt) < Date.parse(checkedAt))) return false;
  if (!validFinnishOfferShape(item.offer)) throw Error("Invalid reviewed Finnish document admission shape");
  const updated = { ...structuredClone(item.offer), url: item.url, checkedAt };
  if (adding) section.admission.unshift(updated);
  else section.admission[section.admission.indexOf(entry)] = updated;
  return true;
}

export function applyFinnishTicketDocument(page, section, data, checkedAt) {
  const { item } = page;
  if (page.url !== item.url || page.sectionId !== item.section || !matches(item, section) || !current(item, checkedAt)) {
    throw Error("Unexpected Finnish tariff destination or validity period");
  }
  if (item.listing && (!(data?.bytes instanceof Uint8Array) || digest(data.bytes) !== item.sha256)) {
    throw Error("Finnish ticket document changed");
  }
  const article = finnishTariffArticle(item.listing ? data.html : data, item, data?.decisions);
  if (article.digest !== item.digest || !item.evidence.every(phrase => article.text.includes(phrase))) {
    throw Error("Finnish tariff or official document listing changed");
  }
  return install(item, section, checkedAt);
}

// The first release may precede the next twelve-hour slot. Keep the
// earlier of the two reviewed fetch times and never advance it offline.
export function applyReviewedFinnishTicketDocuments(catalogue, checkedAt, report = console.warn) {
  if (!["fi", "ax"].includes(catalogue.market)) return false;
  let changed = false;
  const now = new Date(checkedAt);
  for (const facility of catalogue.facilities) {
    for (const { sectionId, item } of finnishTicketDocuments(catalogue.market, facility, checkedAt, true)) {
      // A replacement based on multiple council decisions needs a live check.
      if (item.decisions || !validWindow(item, item.checkedAt) || !admissionVisible(item, now)) continue;
      const section = facility.sections.find(s => s.id === sectionId);
      // A malformed static document descriptor must not write an invalid
      // row into the market or erase the previous verified price.
      if (!validFinnishOfferShape(item.offer)) {
        report(section.id + " · reviewed Finnish ticket document · invalid admission shape; previous prices retained");
        continue;
      }
      if (install(item, section, item.checkedAt)) changed = true;
    }
  }
  return changed;
}
