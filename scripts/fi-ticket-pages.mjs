import {correctedSaunatemppeliSection} from "./finnish-places.mjs";
import {vammalaSpring153Ticket} from "./fi-vammala-spring153-ticket.mjs";
import {winterCurrentTickets} from "./fi-zoolandia-santtio-current-tickets.mjs";
import {stallorenCurrentTicket} from "./fi-stalloren-current-tickets.mjs";
import {kiperiWinterTicket} from "./fi-kiperi-winter-ticket.mjs";
import {saloWinterTickets} from "./fi-salo-winter-tickets.mjs";
import { vitorenFreeTickets } from "./fi-vitoren-free-ticket.mjs";
import { espooLakeWaterTickets } from "./fi-espoo-lake-water-tickets.mjs";
import { admissionVisible } from "../src/model.ts";
import { validFinnishOfferShape as validOfferShape } from "./fi-admission-shape.mjs";
import { isDeepStrictEqual } from "node:util";
import { finnishTicketArticle } from "./fi-ticket-articles.mjs";
import { retirePriceNote } from "./nordic-ticket-notes.mjs";
import { reviewSlot } from "./nordic-review-slots.mjs";
import { stableFinnishTariffSlots } from "./fi-stable-tariff-slots.mjs";
import { mustikkamaaCurrentTicket } from "./fi-mustikkamaa-current-programme.mjs";
import { finnishTicketReviews } from "./fi-reviewed-tickets.mjs";
import { yrjonkatu2027Ticket } from "./fi-yrjonkatu-2027-ticket.mjs";
import { impivaaraClosureTicket } from "./fi-impivaara-admission-note.mjs";
import { hellnasDayTicket } from "./fi-hellnas-day-ticket.mjs";
import { oltermanniExerciseTicket } from "./fi-oltermanni-waterexercise-ticket.mjs";
import { koivusaariFreeTicket } from "./fi-koivusaari-free-ticket.mjs";
import { raumaSummerSaunaTickets } from "./fi-rauma-summer-sauna-tickets.mjs";
import { stGeorgeMembershipTicket } from "./fi-st-george-membership-ticket.mjs";
import { lonnaSeasonTicket } from "./fi-lonna-season-ticket.mjs";
import { violaCourseTicket } from "./fi-viola-course-ticket.mjs";
import { puuharyhmaPresaleTickets } from "./fi-puuharyhma-presale.mjs";
import { goparkSummerPresale } from "./fi-gopark-summer-presale.mjs";
import { kirjosieppoTicket } from "./fi-kamppi-kirjosieppo-ticket.mjs";
import { finnishTicketTables } from "./fi-ticket-tables.mjs";
import { stansvikWinterTicket } from "./fi-stansvik-public-programme.mjs";

import { finnishSaunaVisitorTickets } from "./fi-sauna-visitor-tickets.mjs";

import { finnishGeoparkTickets } from "./fi-geopark-ticket.mjs";
import { localTicketOffers } from "./fi-dec31-local-ticket-offers.mjs";

import { finnishWinterTickets } from "./fi-winter-tickets.mjs";
import { solbackaCourseTicket } from "./fi-solbacka-course-ticket.mjs";

import { finnishBookingTickets } from "./fi-booking-tickets.mjs";

import { puikkariTickets } from "./northern-ostrobothnia-pool-hours.mjs";
import { uunisaunaTickets } from "./fi-uunisauna-tickets.mjs";
import { finnishMissingTickets } from "./fi-missing-tickets.mjs";
import { tampere2027IndoorTickets,tampere2027OutdoorTicket,tampere155AdditionalProducts } from "./fi-tampere-2027-ticket.mjs";
import { tampereChildPass } from "./fi-tampere-child-pass.mjs";
import { helsinkiFamilyTickets } from "./fi-helsinki-family-tickets.mjs";
import { hehkuTicket } from "./fi-hehku-ticket.mjs";
import { finnishAnnualPredecessor } from "./fi-expired-annual-tickets.mjs";
import { ronolaYogaTickets } from "./fi-ronola-yoga-ticket.mjs";
import { scandicPublicVouchers } from "./fi-scandic-public-vouchers.mjs";
import { niskalampiJan2EventTicket } from "./fi-niskalampi-jan2-event-ticket.mjs";
import { narvijokiVoluntaryTicket } from "./fi-narvijoki-voluntary-ticket.mjs";
import { pirttikylaFreeTickets } from "./fi-pirttikyla-free-ticket.mjs";

// A replacement link or booking quote must be read successfully on the
// publisher before it can supersede an earlier price, even on the first run.
const liveChecks = new Set([
  yrjonkatu2027Ticket,
  ...puuharyhmaPresaleTickets,
  goparkSummerPresale,
  kirjosieppoTicket,
  violaCourseTicket,
  ...puikkariTickets,
  ...uunisaunaTickets,
  ...finnishBookingTickets,
  solbackaCourseTicket,
  ...finnishWinterTickets,
  ...localTicketOffers,
  ...finnishGeoparkTickets,
  impivaaraClosureTicket,
  hellnasDayTicket,
  oltermanniExerciseTicket,
  koivusaariFreeTicket,
  ...raumaSummerSaunaTickets,
  stGeorgeMembershipTicket,
  lonnaSeasonTicket,
  ...finnishSaunaVisitorTickets,
  ...finnishMissingTickets,
  ...tampereChildPass,
  ...tampere2027IndoorTickets,tampere2027OutdoorTicket,
  ...helsinkiFamilyTickets,
  hehkuTicket,
]);
const tampere2027Ids=new Set(tampere2027IndoorTickets.map(item=>item.section));
// The previous tariffs were current until the new edition was actually
// reviewed; preserve all historical object identities and slots.
const tamperePredecessors=new Set(finnishTicketTables.filter(item=>tampere2027Ids.has(item.section)));
const reviews = [...winterCurrentTickets, stallorenCurrentTicket, kiperiWinterTicket, ...saloWinterTickets, ...vitorenFreeTickets, ...espooLakeWaterTickets, mustikkamaaCurrentTicket, ...finnishTicketReviews, ...finnishTicketTables, stansvikWinterTicket(), ...ronolaYogaTickets, ...pirttikylaFreeTickets, vammalaSpring153Ticket, narvijokiVoluntaryTicket, niskalampiJan2EventTicket, ...scandicPublicVouchers, ...liveChecks, ...tampere155AdditionalProducts];
export function finnishTicketRuleOfferSchemaFailures() {
  const failures = [];
  for (const item of reviews) {
    for (const [field, rows] of [
      ["offers", item.offers], ["updated", item.updated], ["seedOffers", item.seedOffers],
      ["initialAdmission", item.initialAdmission], ["supplementalAdmission", item.supplementalAdmission?.offers],
      ...(item.alternateSupplementalAdmissions ?? []).map((value,index) => ["alternateSupplementalAdmissions:"+index,value.offers]),
    ]) {
      if (rows !== undefined && (!Array.isArray(rows) || !rows.every(validOfferShape)))
        failures.push({ section:item.section, field });
    }
  }
  return failures;
}

const slots = stableFinnishTariffSlots(reviews.map(item => item.url), "page");
const venues = Map.groupBy(reviews, item => item.facility ?? item.section);
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" });
const current = (item, checkedAt) => Date.parse(checkedAt) >= Date.parse(item.checkedAt) &&
  (!item.retiredAt || Date.parse(checkedAt) < Date.parse(item.retiredAt)) &&
  !(tamperePredecessors.has(item) && Date.parse(checkedAt)>=Date.parse(tampere2027OutdoorTicket.checkedAt)) &&
  (!item.from || day.format(new Date(checkedAt)) >= item.from) &&
  (!item.expiresAt || Date.parse(checkedAt) + 86_400_000 < Date.parse(item.expiresAt)) &&
  // Never let a full 24-hour price window extend beyond a seasonal tariff.
  (!item.through || day.format(new Date(Date.parse(checkedAt) + 86_400_000)) <= item.through);

function matchesSection(item, section, checkedAt) {
  // Public bookable sessions can replace an older reservation-only listing.
  // Only an explicitly reviewed current identity may change the expected
  // guard; the collector never changes the section's access classification.
  const reservationOnly = ticketProofAt(item, checkedAt).reservationOnly ?? item.reservationOnly;
  return section?.id === item.section && section.website === item.website && section.environment === item.environment &&
    section.name === item.name && ((section.address ?? null) === item.address ||
      item.section==="fi-saunatemppeli-tampere"&&item.address===null&&correctedSaunatemppeliSection(section)) &&
    Boolean(section.reservationOnly) === Boolean(reservationOnly) &&
    (!item.matchesExactSection || item.matchesExactSection(section));
}

export function finnishTicketPages(market, facility, checkedAt, planning = false) {
  if (!["fi", "ax"].includes(market) || !facility.id.startsWith(market + "-")) return [];
  const result = [];
  for (const item of venues.get(facility.id) ?? []) {
    const section = facility.sections.find(s => s.id === item.section);
    if (facility.municipalityCode !== item.code || !matchesSection(item, section, checkedAt) || !current(item, checkedAt) ||
        (item.owner && (facility.name !== item.owner || ((facility.operator ?? null) !== item.operator && !(item.section==="fi-saunatemppeli-tampere"&&item.operator===""&&facility.operator==="Saunatemppeli"&&correctedSaunatemppeliSection(section))))) ||
        (!planning && reviewSlot(checkedAt) % 24 !== slots.get(item.url))) continue;
    result.push({ sectionId: section.id, url: item.url, keys: ["admission"], item });
  }
  return result;
}

// Announcements can later be independently re-reviewed after their effective
// date. Retain the original evidence for historical planning, but never
// replay a newer proof before its own actual observation time.
function ticketProofAt(item, checkedAt) {
  const proof = item.currentProof;
  if (proof && Date.parse(proof.checkedAt) > Date.parse(item.checkedAt) &&
      Date.parse(proof.checkedAt) <= Date.parse(checkedAt) && current(item, proof.checkedAt)) return proof;
  return item;
}

export function applyFinnishTicketPage(page, section, html, checkedAt) {
  const { item } = page;
  if (page.url !== item.url || !matchesSection(item, section, checkedAt) || page.sectionId !== section.id ||
      !current(item, checkedAt)) throw Error("Unexpected Finnish ticket destination or date");
  if (item.verify) {
    if (item.verify(html, checkedAt) !== true) throw Error("Finnish ticket evidence changed");
  } else {
    const article = finnishTicketArticle(html, item.url);
    const proof = ticketProofAt(item, checkedAt);
    if (article.digest !== proof.digest || !proof.evidence.every(phrase =>
      article.text.toLowerCase().includes(phrase.toLowerCase()))) {
      throw Error("Finnish entry price or ticket conditions changed");
    }
  }
  if (item.correctAdmission) return item.correctAdmission(section, checkedAt);
  return updateOffers(item, section, checkedAt);
}

// First publication can precede this URL's next twelve-hour slot. Only
// use the timestamp of the actual reviewed fetch, never the build time.
export function applyReviewedFinnishTickets(catalogue, checkedAt, report = console.warn) {
  if (!["fi", "ax"].includes(catalogue.market)) return false;
  const now = new Date(checkedAt);
  let changed = false;
  for (const facility of catalogue.facilities) {
    for (const { sectionId, item } of finnishTicketPages(catalogue.market, facility, checkedAt, true)) {
      // An announced price needs an actual check on or after its effective date.
      const proof = ticketProofAt(item, checkedAt);
      if (liveChecks.has(item) || !current(item, proof.checkedAt) || !admissionVisible(proof, now)) continue;
      const section = facility.sections.find(s => s.id === sectionId);
      // A malformed authored rule must not invalidate the entire market
      // or erase its previous verified section. Commit this static mutation
      // only after checking the resulting admission rows.
      const draft = structuredClone(section);
      if (updateOffers(item, draft, proof.checkedAt)) {
        if (!Array.isArray(draft.admission) || !draft.admission.every(validOfferShape)) {
          report(section.id + " · reviewed Finnish ticket · invalid admission shape; previous prices retained");
          continue;
        }
        Object.assign(section, draft);
        changed = true;
      }
    }
  }
  return changed;
}

// Match the exact same source ownership for a renewal and its recovery.
function ownedOffers(item, section, checkedAt) {
  const historical=finnishAnnualPredecessor(item,section,checkedAt);
  if(historical){
    const originalSection={...section,admission:section.admission.map(row=>row===historical.marker?historical.original:row)};
    const owned=ownedOffers(item,originalSection,checkedAt);
    if(owned?.offers.includes(historical.original))return {...owned,offers:owned.offers.map(row=>
      row===historical.original?historical.marker:row)};
    return;
  }
  const offers = section.admission?.filter(row => row.prices?.length &&
    (row.url === item.url || row.url === item.previousUrl)) ?? [];
  if (!offers.length || !offers.every(row => Date.parse(row.checkedAt) < Date.parse(checkedAt))) return;
  const values = offers.map(({ checkedAt: _at, url: _url, ...row }) => row);
  const updated = item.updated ?? item.offers;
  if (!offers.every(row => row.url === offers[0].url)) return;
  const original = isDeepStrictEqual(values, item.offers) ||
    (item.previousUrl === offers[0].url && item.seedOffers && isDeepStrictEqual(values, item.seedOffers));
  const renewed = offers[0].url === item.url && isDeepStrictEqual(values, updated);
  if ((!original && !renewed) || !updated.length) return;
  return { offers, updated };
}

// Only an exact, entirely old-source priced offer is eligible to migrate.
// The same ownership guard is used at application time; unrelated offers
// are retained, but mixed old/new ownership is never recovered.
export function finnishTicketMigrationAge(item, section, checkedAt) {
  const historical=finnishAnnualPredecessor(item,section,checkedAt);
  if (!item.previousUrl || item.previousUrl === item.url ||
      section.admission?.some(row => row.url === item.url ||
        (row.url === item.previousUrl && !row.prices?.length && row!==historical?.marker))) return;
  const owned = ownedOffers(item, section, checkedAt);
  if (!owned || owned.offers[0].url !== item.previousUrl) return;
  return Math.min(...owned.offers.map(row => Date.parse(row.checkedAt)));
}

// Only the first local day of an explicitly reviewed effective edition
// gets activation priority. Reuse exactly the same ownership predicates as
// installation; a changed/user-edited offer never becomes an eligible job.
export function finnishTicketActivationAge(item, section, checkedAt) {
  if (!item.from || !current(item, checkedAt) || day.format(new Date(checkedAt)) !== item.from ||
      item.read || item.correctAdmission) return;
  const owned = ownedOffers(item, section, checkedAt);
  if (owned) {
    const {offers,updated}=owned;
    const values=offers.map(({url:_url,checkedAt:_at,...row})=>row);
    if (offers[0].url===item.url && isDeepStrictEqual(values,updated) &&
        offers.every(row=>day.format(new Date(row.checkedAt))>=item.from)) return;
    return Math.min(...offers.map(row=>Date.parse(row.checkedAt)));
  }
  const supplements = [item.supplementalAdmission, ...(item.alternateSupplementalAdmissions ?? [])].filter(Boolean);
  if (item.offers?.length && Array.isArray(section.admission) && section.admission.length &&
      supplements.some(supplement=>section.admission.every(row=>row.url===supplement.url&&
        Number.isFinite(Date.parse(row.checkedAt))&&Date.parse(row.checkedAt)<=Date.parse(checkedAt))&&
        isDeepStrictEqual(section.admission.map(({url:_url,checkedAt:_at,...row})=>row),supplement.offers))) {
    return Math.min(...section.admission.map(row=>Date.parse(row.checkedAt)));
  }
  if (item.initialAdmission && (isDeepStrictEqual(section.admission,item.initialAdmission) ||
      (item.initialAdmissionMayBeAbsent===true&&item.initialAdmission.length===0&&section.admission===undefined)) &&
      item.initialAdmission.every(row=>!row.prices?.length&&Date.parse(row.checkedAt)<Date.parse(checkedAt)) &&
      item.updated?.length&&item.updated.every(row=>row.prices?.length)) {
    return item.initialAdmission.length ? Math.min(...item.initialAdmission.map(row=>Date.parse(row.checkedAt))) : Date.parse(item.checkedAt);
  }
}

// Only first publication of an explicitly reviewed empty admission state.
// Its normal application still proves the same exact ownership, source and
// current local date. The short age window excludes old unreviewed backlog.
export function finnishTicketInitialPublicationAge(item, section, checkedAt) {
  if (!current(item, checkedAt) || item.read || item.correctAdmission ||
      !item.initialAdmission || Date.parse(checkedAt) - Date.parse(item.checkedAt) > 86_400_000 ||
      !(isDeepStrictEqual(section.admission,item.initialAdmission) ||
        (item.initialAdmissionMayBeAbsent === true && item.initialAdmission.length === 0 && section.admission === undefined)) ||
      !item.initialAdmission.every(row=>!row.prices?.length&&Date.parse(row.checkedAt)<Date.parse(checkedAt)) ||
      !item.updated?.length || !item.updated.every(row=>row.prices?.length)) return;
  return item.initialAdmission.length ? Math.min(...item.initialAdmission.map(row=>Date.parse(row.checkedAt))) : Date.parse(item.checkedAt);
}

function updateOffers(item, section, checkedAt) {
  // A new independent product can accompany the exact reviewed ordinary
  // tariff, without re-dating or replacing it. Do not duplicate a separately
  // edited offer or overwrite newer evidence. Later renewal uses the normal
  // same-source ownership check below.
  const supplements = [item.supplementalAdmission, ...(item.alternateSupplementalAdmissions ?? [])].filter(Boolean);
  if (supplements.length && Array.isArray(section.admission) && supplements.some(supplement =>
      section.admission.every(row => row.url === supplement.url &&
        Number.isFinite(Date.parse(row.checkedAt)) && Date.parse(row.checkedAt) <= Date.parse(checkedAt)) &&
      isDeepStrictEqual(section.admission.map(({ url: _url, checkedAt: _at, ...row }) => row), supplement.offers))) {
    section.admission = [...section.admission, ...item.offers.map(value => ({ ...structuredClone(value), url: item.url, checkedAt }))];
    return true;
  }
  // A new published tariff may replace only an explicitly reviewed empty
  // admission state, never independently edited or already priced data.
  if (item.initialAdmission && (isDeepStrictEqual(section.admission, item.initialAdmission) ||
      (item.initialAdmissionMayBeAbsent === true && item.initialAdmission.length === 0 && section.admission === undefined)) &&
      item.initialAdmission.every(row => !row.prices?.length && Date.parse(row.checkedAt) < Date.parse(checkedAt)) &&
      item.updated?.length && item.updated.every(row => row.prices?.length)) {
    section.admission = item.updated.map(value => ({ ...structuredClone(value), url: item.url, checkedAt }));
    retirePriceNote(section, item, checkedAt);
    return true;
  }
  // Another page may cover a different service at the same site. Do not
  // re-date its ticket, a later decision, or an edited translation.
  const owned = ownedOffers(item, section, checkedAt);
  if (!owned) return false;
  const { offers, updated } = owned;
  // A page may now list sauna admission separately from a changing-room
  // key. Replace only this source's exact offers and retain all others.
  section.admission = section.admission.flatMap(row => {
    if (row === offers[0]) return updated.map(value => ({ ...structuredClone(value), url: item.url, checkedAt }));
    return offers.includes(row) ? [] : [row];
  });
  // The shop can move its product and the associated booking link together.
  // Leave independently edited links and newer booking checks alone.
  if (item.previousBooking && isDeepStrictEqual(section.booking, [item.previousBooking]) &&
      (!section.sources?.booking || (section.sources.booking.url === item.previousBooking.url &&
        Date.parse(section.sources.booking.checkedAt) <= Date.parse(checkedAt)))) {
    section.booking[0] = { ...item.previousBooking, url: item.url };
    if (section.sources?.booking) section.sources.booking = { url: item.url, checkedAt };
  }
  retirePriceNote(section, item, checkedAt);
  return true;
}
