import { admissionVisible } from "../src/model.ts";
import { isDeepStrictEqual } from "node:util";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { reviewSlot, ticketReviewSlots } from "./nordic-review-slots.mjs";
import { finnishTicketReviews } from "./fi-reviewed-tickets.mjs";

const slots = ticketReviewSlots(finnishTicketReviews.map(item => item.url));
const venues = Map.groupBy(finnishTicketReviews, item => item.facility ?? item.section);
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" });
const current = (item, checkedAt) => Date.parse(checkedAt) >= Date.parse(item.checkedAt) &&
  // Never let a full 24-hour price window extend beyond a seasonal tariff.
  (!item.through || day.format(new Date(Date.parse(checkedAt) + 86_400_000)) <= item.through);

function matchesSection(item, section) {
  return section?.id === item.section && section.website === item.website && section.environment === item.environment &&
    section.name === item.name && (section.address ?? null) === item.address &&
    Boolean(section.reservationOnly) === Boolean(item.reservationOnly);
}

export function finnishTicketPages(market, facility, checkedAt, planning = false) {
  if (!["fi", "ax"].includes(market) || !facility.id.startsWith(market + "-")) return [];
  const result = [];
  for (const item of venues.get(facility.id) ?? []) {
    const section = facility.sections.find(s => s.id === item.section);
    if (facility.municipalityCode !== item.code || !matchesSection(item, section) || !current(item, checkedAt) ||
        (!planning && reviewSlot(checkedAt) % 24 !== slots.get(item.url))) continue;
    result.push({ sectionId: section.id, url: item.url, keys: ["admission"], item });
  }
  return result;
}

export function applyFinnishTicketPage(page, section, html, checkedAt) {
  const { item } = page;
  if (page.url !== item.url || !matchesSection(item, section) || page.sectionId !== section.id ||
      !current(item, checkedAt)) throw Error("Unexpected Finnish ticket destination or date");
  const article = nordicPageFingerprint(html, item.url);
  if (article.digest !== item.digest || !item.evidence.every(phrase =>
    article.text.toLowerCase().includes(phrase.toLowerCase()))) {
    throw Error("Finnish entry price or ticket conditions changed");
  }
  updateOffers(item, section, checkedAt);
}

// First publication can precede this URL's next twelve-hour slot. Only
// use the timestamp of the actual reviewed fetch, never the build time.
export function applyReviewedFinnishTickets(catalogue, checkedAt) {
  if (!["fi", "ax"].includes(catalogue.market)) return false;
  const now = new Date(checkedAt);
  let changed = false;
  for (const facility of catalogue.facilities) {
    for (const { sectionId, item } of finnishTicketPages(catalogue.market, facility, checkedAt, true)) {
      if (!admissionVisible(item, now)) continue;
      const section = facility.sections.find(s => s.id === sectionId);
      if (updateOffers(item, section, item.checkedAt)) changed = true;
    }
  }
  return changed;
}

function updateOffers(item, section, checkedAt) {
  // Another page may cover a different service at the same site. Do not
  // re-date its ticket, a later decision, or an edited translation.
  const offers = section.admission?.filter(row => row.url === item.url && row.prices?.length) ?? [];
  if (!offers.length || !offers.every(row => Date.parse(row.checkedAt) < Date.parse(checkedAt))) return;
  const values = offers.map(({ checkedAt: _at, url: _url, ...row }) => row);
  const updated = item.updated ?? item.offers;
  if (!isDeepStrictEqual(values, item.offers) && !isDeepStrictEqual(values, updated)) return;
  offers.forEach((offer, i) => Object.assign(offer, structuredClone(updated[i]), { checkedAt }));
  return true;
}
