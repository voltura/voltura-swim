import { isDeepStrictEqual } from "node:util";
import { matchesAlandSite } from "./aland-filter-pages.mjs";
import { mariebad, previousMariebad } from "./mariebad.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { reviewSlot } from "./nordic-review-slots.mjs";

const url = mariebad + "/biljetter-och-avgifter";
const previousUrl = "https://www.mariehamn.ax/idrott-och-fritid/mariebad/avgifter-och-biljetter";
const reviewedAt = "2026-12-30T04:32:55.467Z";
const digest = "77aeeba50084f9f133502c198a0b79d1dbe131fd4d12a269ec71347715da569b";
const offer = {
  title: "Enkelbiljett",
  scope: "Badhuset, upp till tre timmar",
  prices: ["Vuxna 10,30 €", "Barn och unga 4–19 år, studerande och pensionärer 6,15 €", "Vuxna vardagar före kl. 15, september–maj 6,15 €"],
  terms: ["Barn under 4 år går in gratis med en betalande vuxen från 20 år. Visa studieintyg och ID för studeranderabatt."],
};

export function mariebadTariffPage(market, facility, checkedAt, planning = false) {
  if (market !== "ax" || facility.id !== "ax-mariebad" || !matchesAlandSite(facility) ||
      !(Date.parse(checkedAt) >= Date.parse(reviewedAt)) || (!planning && reviewSlot(checkedAt) % 24)) return;
  return { sectionId: facility.id, url, keys: ["admission"] };
}

export function applyMariebadTariff(page, section, html, checkedAt) {
  if (section.id !== "ax-mariebad" || section.id !== page.sectionId || page.url !== url ||
      ![previousMariebad, mariebad].includes(section.website) || !(Date.parse(checkedAt) >= Date.parse(reviewedAt)) ||
      nordicPageFingerprint(html, url).digest !== digest) throw Error("Mariebad entry prices or ticket conditions changed");
  const [active] = section.admission ?? [];
  if (active) {
    const original = active.url === previousUrl && active.checkedAt === "2026-12-07T14:42:13.411Z";
    const current = active.url === url && Date.parse(active.checkedAt) >= Date.parse(reviewedAt) &&
      Date.parse(active.checkedAt) < Date.parse(checkedAt);
    if ((!original && !current) || !isDeepStrictEqual(section.admission,
      [{ ...offer, url: active.url, checkedAt: active.checkedAt }])) return;
  }
  section.admission = [{ ...structuredClone(offer), url, checkedAt }];
}
