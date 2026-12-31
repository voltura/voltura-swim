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
  const offers = section.admission ?? [];
  const ordinary = offers.filter(row=>[previousUrl,url].includes(row.url)||row.scope===offer.scope||row.title===offer.title);
  if(ordinary.length>1)return;
  const [active]=ordinary;
  if(active) {
    const original = active.url === previousUrl && active.checkedAt === "2026-12-07T14:42:13.411Z";
    const current = active.url === url && Date.parse(active.checkedAt) >= Date.parse(reviewedAt) &&
      Date.parse(active.checkedAt) < Date.parse(checkedAt);
    if ((!original && !current) || !isDeepStrictEqual(active,
      { ...offer, url: active.url, checkedAt: active.checkedAt })) return;
  } else if(offers.some(row=>!ownedRelax(row)))return;
  const updated={...structuredClone(offer),url,checkedAt};
  section.admission=active?offers.map(row=>row===active?updated:row):[updated,...offers];
}

// Private relax is a separate bookable product. Its prices do not replace
// ordinary swim entry, and the current repairs do not imply other pools open.
const relaxUrl=mariebad+"/relaxavdelning";
const relaxReviewedAt="2026-12-31T10:09:45.833Z";
const relaxDigest="20837b94d8443b4fc2ab63134f80afc609fc51cfb4677df21c3a06d5befd6d90";
const relaxOffer={
  title:"Prisexempel för privat relax",
  scope:"Hela relaxavdelningen, förbokning i två timmar",
  prices:["1–4 vuxna eller 1–6 barn och unga: 63 € per sällskap","5 vuxna eller fler: 16 € per vuxen","7 barn och unga eller fler (4–19 år): 11 € per person"],
  terms:["Bokas via receptionen. Handduk ingår samt tillgång till de delar av badhuset som är öppna."],
};
const ownedRelax=row=>row.url===relaxUrl&&Date.parse(row.checkedAt)>=Date.parse(relaxReviewedAt)&&
  isDeepStrictEqual(row,{...relaxOffer,url:relaxUrl,checkedAt:row.checkedAt});
export function mariebadRelaxTariffPage(market,facility,checkedAt,planning=false) {
  if(market!=="ax"||facility.id!=="ax-mariebad"||!matchesAlandSite(facility)||
      !(Date.parse(checkedAt)>=Date.parse(relaxReviewedAt))||(!planning&&reviewSlot(checkedAt)%24))return;
  return {sectionId:facility.id,url:relaxUrl,keys:["admission"]};
}
export function applyMariebadRelaxTariff(page,section,html,checkedAt) {
  if(section.id!=="ax-mariebad"||page.sectionId!==section.id||page.url!==relaxUrl||
      ![previousMariebad,mariebad].includes(section.website)||
      !(Date.parse(checkedAt)>=Date.parse(relaxReviewedAt))||
      nordicPageFingerprint(html,relaxUrl).digest!==relaxDigest)throw Error("Mariebad private relax tariff changed");
  const offers=section.admission??[];
  const candidates=offers.filter(row=>row.url===relaxUrl||row.scope===relaxOffer.scope||row.title===relaxOffer.title);
  if(candidates.length>1)return;
  const [active]=candidates;
  if(active&&(!ownedRelax(active)||!(Date.parse(active.checkedAt)<Date.parse(checkedAt))))return;
  // Add only to the known ordinary product or the empty state. Avoid
  // interpreting a different, independently edited offer as another ticket.
  if(!active&&offers.some(row=>![url,previousUrl].includes(row.url)||
    !isDeepStrictEqual(row,{...offer,url:row.url,checkedAt:row.checkedAt})))return;
  const updated={...structuredClone(relaxOffer),url:relaxUrl,checkedAt};
  section.admission=active?offers.map(row=>row===active?updated:row):[...offers,updated];
}
