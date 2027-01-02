import { correctedNautholsvikDestination } from "./iceland-nautholsvik-address.mjs";
import {correctedOdenseUniversityDestination} from "./odense-university-location.mjs";
import { correctedSvendborgDestination } from "./danish-reviewed-locations.mjs";
import { correctedJessheimDestination, correctedDalenDestination, correctedFyresdalDestination, correctedGaustadDestination } from "./norwegian-reviewed-location.mjs";
import { exactReviewedDanish42Destination } from "./danish-42-identity.mjs";

// A seed and its cloned draft can both point to the wrong venue. Compare
// them with the operator identity captured by the original article review.
export function matchesNordicReviewPin(facility, section, destination) {
  const actual = [facility.name, facility.operator ?? "", facility.municipalityCode, section.name, section.address ?? null,
    section.environment, Boolean(section.reservationOnly)];
  if (!Array.isArray(destination) || destination.length !== actual.length ||
      !actual.every((value, i) => i === 4 || value === destination[i])) return false;
  if (actual[4] === destination[4] || correctedJessheimDestination(facility, section, destination[4]) || correctedDalenDestination(facility, section, destination[4]) || correctedFyresdalDestination(facility, section, destination[4]) || correctedGaustadDestination(facility, section, destination[4]) || correctedSvendborgDestination(facility,section,destination[4]) || correctedOdenseUniversityDestination(facility,section,destination[4]) || correctedNautholsvikDestination(facility,section,destination[4])) return true;
  // A handful of Danish entrance/postal address pairs already have exact
  // witnesses, including the street numbers, website and coordinates.
  return section.id.startsWith("dk-") && exactReviewedDanish42Destination(facility, section, facility,
    { ...section, address: destination[4] });
}

// Two older destination articles still identify Jetsmark by its retired
// opening-hours page. Only the same pinned pool has this replacement.
export function matchesReviewWebsite(section, expected) {
  // Mariehamn moved the same public bath to a new municipal navigation
  // path. On 2027-01-01 the former page returned HTTP 301 directly to the
  // new canonical Badhuset Mariebad page, which still names Österleden 68.
  // This narrowly scoped alias preserves the reviewed seed and live site
  // identities without admitting other baths or similarly named sections.
  const mariebadFormer="https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad";
  const mariebadCurrent="https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/badhuset-mariebad";
  if(section.id==="ax-mariebad"&&section.name==="Mariebad"&&section.address==="Österleden 68, 22100 Mariehamn"&&
      section.environment==="indoor"&&!section.reservationOnly&&(
        section.website===mariebadCurrent&&expected===mariebadFormer||
        section.website===mariebadFormer&&expected===mariebadCurrent))return true;
  // The former Vig municipal route was observed resolving normally to HTTP 200
  // on the exact new public route on 2027-01-01. Preserve seed/live identity.
  const vigFormer="https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/vig/";
  const vigCurrent="https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/vig/";
  if(section.id==="dk-vig-svoemmehal"&&section.name==="Vig Svømmehal"&&section.address==="Ravnsbjergvej 25, 4560 Vig"&&
      section.environment==="indoor"&&!section.reservationOnly&&(
        section.website===vigCurrent&&expected===vigFormer||section.website===vigFormer&&expected===vigCurrent))return true;
  // Virtaala's exact municipality-authored old .html and current no-suffix
  // pages were both read natively Jan1 23:55:26Z, both named the same
  // Monitoimikeskus and therapy basin. SHA54a533f2... and be886c61...
  // respectively. Only the exact bookable pool is eligible for this alias.
  const virtaalaCurrent="https://www.ristijarvi.fi/matkailu-ja-vapaa-aika/retkeily-hiihto-ja-maastopyoraily/monitoimikeskus-virtaala";
  const virtaalaFormer=virtaalaCurrent+".html";
  if(section.id==="fi-monitoimikeskus-virtaalan-uima-allas"&&section.name==="Monitoimikeskus Virtaalan uima-allas"&&section.address==="Koulutie 4, 88400 Ristijärvi"&&section.environment==="indoor"&&section.reservationOnly===true&&(
      section.website===virtaalaCurrent&&expected===virtaalaFormer||section.website===virtaalaFormer&&expected===virtaalaCurrent))return true;
  // The Skeiðalaug 2027 tariff is pinned to the same Brautarholt pool as
  // the existing municipal and directory access records. No other slug.
  if (section.id === "is-skeidalaug" && (
    expected === "https://laug.is/laug/skeidalaug" && section.website === "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti" ||
    section.website === "https://laug.is/laug/skeidalaug" && expected === "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti")) return true;
  if(section.id === "no-kippermoen-idrettssenter" && expected === "https://www.fritidivefsn.no/aktivitet/svommehall/" &&
      section.website === "https://kippermoen.no/") return true;
  return section.website === expected || section.id === "dk-jetsmark-svoemmehal" &&
    expected === "https://jic.dk/aabningstid/" && section.website === "https://jic.dk/svoemmehal.html";
}

// A reviewed fact belongs to one site and can only reach the same operator,
// physical venue and section. Keep the existing pinned-address exceptions.
export function isNordicReviewDestination(market, facility, section, entry, review, checkedAt) {
  const owner = entry?.facility;
  const seed = entry?.section;
  return Boolean(review && seed && owner && section.id.startsWith(market + "-") &&
    (!review.sectionId || review.sectionId === section.id) &&
    facility.id === (review.facilityId ?? section.id) && matchesReviewWebsite(section, review.website ?? review.url) &&
    (review.destination === undefined && !review.digest || matchesNordicReviewPin(facility, section, review.destination)) &&
    facility.id === owner.id && facility.name === owner.name && facility.operator === owner.operator &&
    facility.municipalityCode === owner.municipalityCode && section.id === seed.id &&
    matchesReviewWebsite(section, seed.website) && section.name === seed.name && section.environment === seed.environment &&
    (section.address === seed.address || market === "no" && (correctedJessheimDestination(facility, section, seed.address) || correctedDalenDestination(facility, section, seed.address) || correctedFyresdalDestination(facility, section, seed.address) || correctedGaustadDestination(facility, section, seed.address)) ||
      market === "dk" && (exactReviewedDanish42Destination(owner, seed, facility, section)||correctedSvendborgDestination(facility,section,seed.address)||correctedOdenseUniversityDestination(facility,section,seed.address))) &&
    Date.parse(review.checkedAt) <= Date.parse(checkedAt));
}
