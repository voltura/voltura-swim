import { isDeepStrictEqual } from "node:util";
import { finnishPlaces } from "./finnish-places.mjs";
import { finnishVisitorReviews } from "./fi-reviewed-visitor-facts.mjs";
import { recordNordicPoolReview } from "./nordic-reviewed-pools.mjs";
import { recordFlamingoSportLane } from "./fi-flamingo-sport-lane.mjs";
import {recordLeviFitnessLane} from "./fi-levi-fitness-lane.mjs";
import {recordLieksaPoolTemperatures} from "./fi-lieksa-indoor-article.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {adaptedAccessMatches} from "./fi-adapted-venue-source.mjs";

// Individually reviewed current owner inventories, independently
// corroborated by the full active LIPAS basin inventory. Never infer
// absence from an unlisted amenity or propagate between facilities.
const helsinkiExistingInventory = "https://paatokset.hel.fi/fi/asia/hel-2026-009691/e9517f0b-0bd6-c966-8eec-a2509e100007";
const relatedCoolInventories = {
  "fi-oltermannikeskuksen-uima-allas": ["https://oltermanni.fi/tilat/", [["Pääallas",16.75,29]]],
  "fi-viola-kodin-uima-allas": ["https://tatu.fi/uintipaikat/", [["Pääallas",12,29]]],
  "fi-siltamaen-uimahalli": ["https://www.urheiluhallit.fi/hallit/siltamaki/", [["Pääallas",17,30],["Allas 2",6,30]]],
  "fi-jakomaen-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/jakomaen-uimahalli-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/0cdad3f9-6e81-4175-a631-3143ea2e28be", [["Iso allas",25,28],["Opetusallas",14.5,30]]],
  "fi-ylojarven-urheilutalon-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/ylojarven-urheilutalo-uimahalli-ylojarven-kaupunki/01515197-033d-4e32-a394-0216a260c5df", [["Pääallas",25,27],["Allas 2",25,27],["Allas 3",10,29],["Allas 4",9,29],["Kylmäallas",undefined,10]]],
  "fi-ulvilan-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/ulvilan-uimahalli-ulvilan-kaupunki/4e384366-ead5-44d9-8899-376af04ecb8f", [["Pääallas",25,28],["Allas 2",25,28],["Allas 3",7.5,28],["Kahluuallas",3.5,28]]],
  "fi-mantan-uimahalli": ["https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/", [["Pääallas",25,27],["Allas 2",9,29],["Allas 3",8,27]]],
  "fi-pyhajarven-uimahalli": ["https://www.pyhajarvi.fi/fi/uimahalli-ja-kuntosali", [["Pääallas",25,27],["Allas 2",8,29]]],
  "fi-karkolan-uimahalli": ["https://karkola.fi/vapaa-aika/liikunta/uimahalli/", [["Pääallas",25,28],["Allas 2",10,28],["Kylmäallas",undefined,8]]],
  "fi-euran-uimahalli": ["https://www.euranurheilutalo.fi/uimahalli/esittely", [["Pääallas",25,27],["Allas 2",16,29],["Allas 3",10,29],["Allas 4",10,29],["Kylmäallas",undefined,[6,8]]]],
  "fi-vaasan-uimahalli": ["https://www.vaasa.fi/liikunta/uimahalli/altaat-tilat-ja-palvelut/", [["Pääallas",50,27],["Allas 2",25,29],["Allas 3",8.5,29],["Vauva-allas",undefined,{approximate:[30,32]}]]],
  "fi-tampereen-uintikeskus": ["https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-uintikeskus", [["Pääallas",50,27],["Allas 2",25,27],["Allas 3",15,27],["Allas 4",14,27],["Kahluuallas",undefined,28],["Kylmäallas",undefined,7]]],
  "fi-kilon-uimahalli": ["https://www.fitpit.fi/fi/kilon-uimahalli", [["Uima-allas",25,[27,28]]]],
  "fi-martinlaakson-uimahalli": ["https://www.vantaa.fi/fi/vapaa-aika-ja-harrastukset/liikunta-ja-ulkoilu/sisaliikuntatilat", [["Pääallas",25,28],["Allas 2",12,29]]],
  "fi-imatran-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/imatran-uimahalli-urheilutalo-imatran-kaupunki/df5a321b-3ad8-4520-a52e-234149b2c05f", [["Pääallas",25,28],["Allas 2",14,28],["Allas 3",9,28],["Allas 4",4,28]], "2027-04-25"],
  "fi-vihdin-uimahalli": ["https://www.vihti.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/", [["Pääallas",25,28],["Allas 2",10,28]], "2027-06-24"],
  "fi-kuusamon-uimahalli": ["https://pohde.fi/hyvinvoinnin-tueksi/uimahalli-2/", [["Pääallas",25,27.5],["Allas 2",10,28.5]]],
  "fi-lappeenrannan-uimahalli": ["https://www.lappeenranta.fi/fi/palvelupaikat/lappeenrannan-uimahalli", [["Pääallas",25,27],["Allas 2",12,27],["Allas 3",8,27]]],
  "fi-lauritsalan-uimahalli": ["https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli", [["Pääallas",25,26],["Allas 2",11,27]]],
  "fi-siuntion-uimahalli": ["https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/", [["Pääallas",25,28],["Allas 2",25,27]]],
  "fi-tikkurilan-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/tikkurilan-uimahalli-vantaan-kaupunki/dbb3ab94-82c7-494a-833b-dde561ad9eb7", [["Pääallas",50,28],["Allas 2",20,28],["Allas 3",10,28]]],
  "fi-kauniaisten-uimahalli": ["https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/usein-kysytyt-kysymykset/", [["25 m allas",25,26],["Lastenallas",8,28],["Kesäisin avoinna oleva ulkokahluuallas",undefined,28]]],
  "fi-korson-uimahalli": ["https://www.vantaa.fi/fi/vapaa-aika-ja-harrastukset/liikunta-ja-ulkoilu/sisaliikuntatilat", [["Pääallas",25,28]], "2027-03-31"],
  "fi-karhulan-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f", [["Pääallas",25,26.5],["Allas 2",13,27],["Kylmävesiallas",undefined,5]]],
  "fi-pirkkolan-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/pirkkolan-liikuntapuisto-uimahalli-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/8e7d22cc-893a-49eb-b63b-3936741f162a", [["Iso allas",25,26],["Opetusallas",16,26],["Lasten allas",9,28]]],
  "fi-vetelin-uimahalli": ["https://veteli.fi/vapaa-aika-ja-matkailu/liikuntakeskus/", [["Pääallas",25,28],["Allas 2",7,28]]],
  "fi-rantakylan-uimahalli": ["https://www.joensuu.fi/en/leisure/sports-and-outdoor-facilities/rantakyla-swimming-hall/", [["Pääallas",25,26],["Allas 2",9,26]]],
  "fi-hervannan-uimahalli": ["https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/hervannan-uimahalli", [["Pääallas",25,27],["Allas 2",10,28]]],
  "fi-petreliuksen-uimahalli": ["https://www.turku.fi/petreliuksen-uimahalli/vesijumpat-petreliuksen-uimahallissa", [["Pääallas",25,27]]],
  "fi-saaren-uimahalli": ["https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/", [["Pääallas",12.5,[27,28]]]],
  "fi-utsjoen-uimahalli": ["https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimahalli/", [["Pääallas",16.7,23]]],
  "fi-hyvinvointikeskus-onnin-uima-allas": ["https://www.pukkila.fi/asuminen-ja-ymparisto/kunnan-vuokratilat/onnin-sauna-ja-allasosasto/", [["Pääallas",12.5,28]]],
  "fi-lauttasaaren-uimahalli-lauttasaaren-yhteiskoulu": [helsinkiExistingInventory, [["Pääallas",25,28]]],
  "fi-helsingin-suomalaisen-yhteiskoulun-uimahalli": [helsinkiExistingInventory, [["Pääallas",25,27],["Allas 2",10.5,27]]],
};
const coolInventorySources = new Set(Object.values(relatedCoolInventories).map(([url])=>url));

// These independently corroborated complete facility inventories
// expose previously omitted distinct basin types. Append only against
// the full matching old layout, never replace an independent existing
// basin, duplicate a future inventory, or transfer to the outdoor pool.
// Haapavesi's bubble recess belongs to the main pool, but the
// thermal/physical relationship is not fully verified. Its complete
// basin inventory is independently useful and cannot set hotTub.
const basinOnlyInventories = {
  "fi-toolon-uimahalli": ["https://www.urheiluhallit.fi/hallit/toolo/", [["Pääallas",25,28],["Allas 2",8,30.5],["Allas 3",8,30.5],["Allas 4",6,30.5],["Kahluuallas",3,30],["Kylmävesiallas",2,[6,8]]], "2027-06-30", {count:6,measurements:{url:"https://www.urheiluhallit.fi/hallit/toolo/",checkedAt:"2026-12-10T23:10:00.000Z"}}],
  "fi-urheiluhallit-kallio": ["https://www.urheiluhallit.fi/hallit/kallio/", [["Pääallas",25,27],["Allas 2",12,30],["Vesihieronta-allas",undefined,30],["Kylmävesiallas",undefined,[6,8]]], "2027-06-30", {count:4,measurements:{url:"https://www.urheiluhallit.fi/hallit/kallio/",checkedAt:"2026-12-10T23:10:00.000Z"}}],
  "fi-haapaveden-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/haapaveden-uimahalli-haapaveden-kaupunki/595050ae-0a06-474f-ad40-1207ec61b897", [["Pääallas",25,27],["Allas 2",8,27],["Allas 3",7,28],["Kylmäallas",1.8,10]]],
};
const coolInventoryAdditions = {
  "fi-toolon-uimahalli": [
    {name:"Kahluuallas",kind:"leisure",length:3,width:2,depth:[0.2,0.2],temperature:[30,30]},
    {name:"Kylmävesiallas",kind:"leisure",length:2,width:2,depth:[0.7,1.4],temperature:[6,8]},
  ],
  "fi-urheiluhallit-kallio": [
    {name:"Vesihieronta-allas",kind:"leisure",depth:[1,1],temperature:[30,30]},
    {name:"Kylmävesiallas",kind:"leisure",depth:[1,1],temperature:[6,8]},
  ],
  "fi-haapaveden-uimahalli": [{name:"Kylmäallas",kind:"leisure",length:1.8,width:1.8,depth:[1.2,1.2],temperature:[10,10],
    temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505796",checkedAt:"2027-01-01T12:32:09.866Z"}}],
  "fi-ylojarven-urheilutalon-uimahalli": [{name:"Kylmäallas",kind:"leisure",temperature:[10,10],
    temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/506005",checkedAt:"2027-01-01T12:27:04.816Z"}}],
  "fi-ulvilan-uimahalli": [{name:"Kahluuallas",kind:"leisure",length:3.5,temperature:[28,28],
    temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/506002",checkedAt:"2027-01-01T12:28:58.908Z"}}],
  "fi-karkolan-uimahalli": [{name:"Kylmäallas",kind:"leisure",temperature:[8,8]}],
  "fi-euran-uimahalli": [{name:"Kylmäallas",kind:"leisure",temperature:[6,8]}],
  "fi-vaasan-uimahalli": [{name:"Vauva-allas",kind:"leisure",depth:[0.1,0.25],
    temperatureRangeApproximate:[30,32]}],
  "fi-tampereen-uintikeskus": [
    {name:"Kahluuallas",kind:"leisure",depth:[0.3,0.3],temperature:[28,28],
      temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505972",checkedAt:"2027-01-01T12:13:46.460Z"}},
    {name:"Kylmäallas",kind:"leisure",temperature:[7,7],
      temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505972",checkedAt:"2027-01-01T12:13:46.460Z"}},
  ],
};
function sameCoolInventoryPool(pool, [name,length,temperature]) {
  const ordinary = !temperature?.approximate;
  return pool.name===name && pool.length===length && (pool.quantity??1)===1 &&
    (ordinary ? isDeepStrictEqual(pool.temperature,temperature) ||
      typeof temperature==="number"&&isDeepStrictEqual(pool.temperature,[temperature,temperature]) :
      pool.temperature===undefined&&isDeepStrictEqual(pool.temperatureRangeApproximate,temperature.approximate));
}
function appendCoolInventoryBasins(section,entry,source,checkedAt) {
  const rule=entry.basinInventoryOnly ? basinOnlyInventories[section.id] : relatedCoolInventories[section.id], additions=coolInventoryAdditions[section.id];
  if (!rule||!additions||entry.sectionId!==section.id||entry.url!==rule[0]||
      !(entry.completeCoolInventory||entry.basinInventoryOnly)||section.environment!=="indoor"||
      (rule[3] ? section.poolCount!==rule[3].count||!isDeepStrictEqual(section.sources.poolMeasurements,rule[3].measurements) :
        section.poolCount!==undefined||section.sources.poolMeasurements)||
      dateIn({checkedAt})>(rule[2]??"2027-06-30")||
      section.pools?.length!==rule[1].length-additions.length||
      !rule[1].slice(0,-additions.length).every(expected=>section.pools.some(p=>sameCoolInventoryPool(p,expected)))||
      additions.some(a=>section.pools.some(p=>p.name===a.name))) return false;
  section.pools.push(...additions.map(a=>({...structuredClone(a),temperatureSource:a.temperatureSource??{url:source.url,checkedAt:entry.checkedAt}})));
  return true;
}

function sameAddress(section, review) {
  if ((section.address ?? null) === review.address) return true;
  // Eskola's own complete safety/current waterside inventories use 9,
  // while the same municipality's current sports directory/production
  // uses 11 for the same named maauimala. Do not equate other addresses.
  if(review.section==="fi-eskolan-maauimala"&&review.address==="Leppilammentie 9, 69150 Eskola"&&
      review.website==="https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/"&&
      section.address==="Leppilammentie 11, 69150 Eskola"&&section.website===review.website&&
      review.entries.some(e=>e.url==="https://kannus.fi/wp-content/uploads/2025/01/Turvallisuusasiakirja-2025.pdf"&&
        e.digest==="a5ce7895ca268fff048f07dccc22f582592c3c0558486e3248f6fd21e18dbe7b"))return true;

  if (review.address === null) {
    // The place migration runs before this review in a full refresh.
    const place = finnishPlaces[section.id];
    if (place?.website === section.website && place.address === section.address) return true;
  }
  return review.entries.some(e => e.correctedAddress && e.correctedAddress === section.address &&
    section.sources.address?.url === e.url && section.sources.address.checkedAt === e.checkedAt);
}

export function matchesFinnishVisitorSite(review, section) {
  return section.website === review.website ||
    review.entries.some(e => e.priorListing && section.website === e.url);
}

export function matchesFinnishVisitorReview(review, facility, section) {
  return facility.id === (review.facility ?? review.section) && facility.municipalityCode === review.code &&
    section.id === review.section && section.name === review.name && section.environment === review.environment &&
    Boolean(section.reservationOnly) === Boolean(review.reservationOnly) &&
    matchesFinnishVisitorSite(review, section) && sameAddress(section, review);
}

// A timetable URL alone cannot establish the provenance of a facility's
// visitor notes. Fill gaps from dated, venue-specific reviews independently.
export function recordFinnishVisitorFacts(section, entry, checkedAt, rechecked = false) {
  if (!(Date.parse(entry.checkedAt) <= Date.parse(checkedAt))) return false;
  const source = { url: entry.url, checkedAt: rechecked ? checkedAt : entry.checkedAt };
  const renewing = prior => rechecked && prior?.url === entry.url &&
    Date.parse(prior.checkedAt) >= Date.parse(entry.checkedAt) && Date.parse(prior.checkedAt) < Date.parse(checkedAt);
  let changed = false;
  // A dated review such as Katinkulta must match its original source.
  // Some older saunas have no review date. Require their exact timetable
  // link and no newer evidence before withdrawing expired announcements.
  const priorVisit = section.sources.visit;
  if (entry.retireNotes && section.visit?.notes?.length && (entry.priorVisitDate
    ? priorVisit?.url === entry.url && priorVisit.checkedAt === entry.priorVisitDate
    : !priorVisit && section.visit.links?.some(link => link.url === entry.url))) {
    const notes = section.visit.notes.filter(note => !entry.retireNotes.includes(note));
    if (notes.length !== section.visit.notes.length) {
      section.visit.notes = notes;
      changed = true;
    }
  }
  if (entry.admission) {
    const [previous] = section.admission ?? [];
    const matchingOffer = previous && isDeepStrictEqual(previous,
      { ...entry.admission, url: entry.url, checkedAt: previous.checkedAt });
    if (entry.lastAdmission && Date.parse(checkedAt) >= Date.parse(entry.lastAdmission)) {
      // Expire only this dated event. Keep the regular visitor conditions
      // and the independent source timestamps of any newer offers.
      if (matchingOffer && Date.parse(previous.checkedAt) >= Date.parse(entry.checkedAt) &&
          Date.parse(previous.checkedAt) < Date.parse(entry.lastAdmission)) {
        section.admission.shift();
        changed = true;
      }
    } else if (!previous || (entry.priorAdmission && isDeepStrictEqual(section.admission, [entry.priorAdmission]))) {
      section.admission = [{ ...structuredClone(entry.admission), ...source }];
      // Keep still-valid conditions under the original proof and timestamp.
      if (previous && entry.retainTerms) section.admission.push({ ...previous, terms: [...entry.retainTerms] });
      changed = true;
    } else if (renewing(previous) && matchingOffer) {
      previous.checkedAt = checkedAt;
      changed = true;
    }
  }
  const replaceNote = (entry.priorNote && section.visit?.notes?.length === 1 &&
    section.visit.notes[0] === entry.priorNote) || (entry.priorNotes && isDeepStrictEqual(section.visit?.notes, entry.priorNotes));
  if (entry.note && (replaceNote || !section.visit?.notes?.length) && !section.sources.visit) {
    const links = [...(section.visit?.links ?? [])];
    if (!links.some(link => link.url === entry.url)) links.push({ title: "Käyntitiedot", url: entry.url });
    section.visit = { ...section.visit, notes: [entry.note], links };
    section.sources.visit = source;
    changed = true;
  } else if (entry.note && renewing(section.sources.visit) &&
      isDeepStrictEqual(section.visit?.notes, [entry.note])) {
    section.sources.visit = source;
    changed = true;
  }
  // An exact reviewed supplement is guidance, not a positive filter. Keep
  // all independent notes and their original timestamp and append its own link.
  if (entry.scopedNote && entry.sectionId === section.id && Array.isArray(section.visit?.notes) &&
      Array.isArray(section.visit?.links) && !section.visit.notes.includes(entry.scopedNote)) {
    section.visit.notes.push(entry.scopedNote);
    if (!section.visit.links.some(link => link.url === entry.url))
      section.visit.links.push({ title: "Käyntitiedot", url: entry.url });
    changed = true;
  }
  // A published repair plan is useful advance information, but does not
  // prove that any day is closed. No closure or amenity outage is inferred.
  // Keep another source's notices and any superseding report intact.
  if (entry.plannedNotice && Array.isArray(section.notices) &&
      (entry.plannedNotice.ongoing === true && entry.plannedNotice.from && entry.plannedNotice.to === undefined ||
       checkedAt.slice(0, 10) <= entry.plannedNotice.to) &&
      !section.notices.some(n => n.url === entry.url)) {
    const { from, to, text, ongoing } = entry.plannedNotice;
    // An explicitly open-ended, scoped notice is not a closure of the
    // section or global amenity; never invent an end date.
    section.notices.push({ from, ...(to && { to }), ...(ongoing === true && { ongoing }), text, url: entry.url });
    changed = true;
  }
  if ((entry.completeCoolInventory||entry.basinInventoryOnly) && appendCoolInventoryBasins(section,entry,source,checkedAt)) changed=true;
  for (const [key, available] of Object.entries(entry.basinInventoryOnly ? {} : entry.amenities ?? {})) {
    const prior = section.amenities[key];
    const note = entry.amenityNotes?.[key];
    const guidance = key === "classes" ? entry.classGuidance : note;
    // A named dated course/event is not a permanent amenity. It may add
    // a bound only to its own exact reviewed section and never extend that
    // bound on rechecks or overwrite an independently established activity.
    const kemiExistingBubble = entry.url === "https://www.kemi.fi/tiedotteet/kemin-uuden-uimahallin-hankesuunnittelu-valmistui/" &&
      section.id === "fi-kemin-uimahalli" && key === "hotTub";
    if (entry.positiveProofThrough !== undefined && (!kemiExistingBubble || entry.courseValidTo !== undefined ||
        entry.negativeProofThrough !== undefined || entry.positiveProofThrough !== "2027-04-30")) continue;
    const courseEnd = entry.courseValidTo ?? entry.positiveProofThrough;
    // A negative proof horizon is a review-by date, not an asserted change
    // date. Retain the source timestamp for a dated baby-swim pause and the
    // individually reviewed existing pool configurations and the
    // exact current Mustikkamaa winter-swim offer. Expired
    // evidence becomes unknown; unchanged historical evidence cannot renew it.
    const negativeEnd = entry.negativeProofThrough;
    const espooCouncil = entry.url === "https://espoo.oncloudos.com/cgi/DREQUEST.PHP?id=20261606-3&page=meetingitem";
    const espooConfiguration = espooCouncil &&
      (key === "divingTower" && ["fi-espoonlahden-uimahalli", "fi-matinkylan-uimahalli"].includes(section.id) ||
        ["hotTub","babysim"].includes(key) && section.id === "fi-espoonlahden-uimahalli");
    const seasonalBabySwim = !espooCouncil && key === "babysim";
    const laguuniWinterOffer = entry.url === "https://shop.laguuniin.fi/fi_FI" && key === "sauna" &&
      section.id === "fi-laguuni-mustikkamaa-talviuintipaikka";
    // Current Helsinki building census and expressly booked-only access.
    // Review before the planned June 2027 construction closure.
    const kamppiCurrentGym = entry.url === "https://paatokset.hel.fi/fi/asia/hel-2026-000565" &&
      entry.digest === "703e2ac1e0de912b2fc186ccef2b1d424fe03b85e745e1213a7b6451f209adfd" &&
      section.id === "fi-kampin-liikuntakeskuksen-uima-allas" && key === "gym" &&
      section.website === "https://palvelukartta.hel.fi/fi/unit/45928" && section.address === "Malminkatu 3, 00100 Helsinki" &&
      section.environment === "indoor" && section.reservationOnly === true && negativeEnd === "2027-05-31";
    const orivesiSeparateGym = entry.url === "https://orivesid10.oncloudos.com/kokous/2026494-4-17734.PDF" &&
      entry.digest === "d0143d15c8c7aef480cc1d2ee85cab01088a4a91fcc1af35ee3d5f27ef380d9d" &&
      section.id === "fi-oriveden-uimahalli" && key === "gym" &&
      section.website === "https://orivesi.fi/asukkaalle/liikunta/uimahalli/" && section.address === "Koulutie 3, 35300 Orivesi" &&
      section.environment === "indoor" && negativeEnd === "2027-06-30";
    const eskolaCitySite = entry.url === "https://kannus.fi/wp-content/uploads/2025/01/Turvallisuusasiakirja-2025.pdf" &&
      entry.digest === "a5ce7895ca268fff048f07dccc22f582592c3c0558486e3248f6fd21e18dbe7b" &&
      section.id === "fi-eskolan-maauimala" && key === "sauna" && section.environment === "outdoor" &&
      section.website === "https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/" &&
      ["Leppilammentie 9, 69150 Eskola","Leppilammentie 11, 69150 Eskola"].includes(section.address) && negativeEnd === "2027-05-31";
    const lahtiInventory = entry.url === "https://www.lahti.fi/app/uploads/2026/05/lahden-vesiliikuntakeskus-hankesuunnitelma-11022026.pdf";
    const lahtiConfiguration = lahtiInventory &&
      (key === "hotTub" && ["fi-kivimaan-uimahalli", "fi-nastolan-uimahalli", "fi-saksalan-uimahalli"].includes(section.id) ||
       key === "divingTower" && section.id === "fi-nastolan-uimahalli");
    const liprakkaInventory = entry.url === "https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/";
    const liprakkaConfiguration = liprakkaInventory && section.id === "fi-liperin-uimahalli-liprakka" && key === "hotTub" &&
      negativeEnd === "2027-06-30" && section.environment === "indoor" && section.pools?.length === 2 && section.pools.some(p=>p.name === "Iso allas" && p.length === 25 && p.kind === "lap") &&
      section.pools.some(p=>p.name === "Tenava-allas" && p.kind === "leisure") &&
      section.pools.every(p=>p.temperature === 27 || isDeepStrictEqual(p.temperature,[27,27]));
    const exactCoolInventory = relatedCoolInventories[section.id];
    const coolInventorySource = coolInventorySources.has(entry.url);
    const coolConfiguration = key==="hotTub" && exactCoolInventory && exactCoolInventory[0]===entry.url &&
      negativeEnd===(exactCoolInventory[2]??"2027-06-30") && section.environment==="indoor" &&
      (!coolInventoryAdditions[section.id] || section.poolCount===undefined) && section.pools?.length===exactCoolInventory[1].length &&
      exactCoolInventory[1].every(expected=>section.pools.some(p=>sameCoolInventoryPool(p,expected)));
    if (negativeEnd !== undefined && (available !== false || !((seasonalBabySwim && !lahtiInventory && !liprakkaInventory && !coolInventorySource) || espooConfiguration || laguuniWinterOffer || lahtiConfiguration || liprakkaConfiguration || coolConfiguration || kamppiCurrentGym || orivesiSeparateGym || eskolaCitySite) ||
        entry.sectionId !== section.id || !/^\d{4}-\d{2}-\d{2}$/u.test(negativeEnd) ||
        !Number.isFinite(Date.parse(negativeEnd)) || prior?.validTo && prior.validTo !== negativeEnd)) continue;
    const negativeExpired = negativeEnd && dateIn({checkedAt}) > negativeEnd;
    if (courseEnd !== undefined && (!available || !(["classes", "babysim"].includes(key) || kemiExistingBubble && entry.positiveProofThrough !== undefined) ||
        entry.sectionId !== section.id || !/^\d{4}-\d{2}-\d{2}$/u.test(courseEnd) ||
        !Number.isFinite(Date.parse(courseEnd)) || dateIn({checkedAt}) > courseEnd ||
        prior?.validTo && prior.validTo !== courseEnd)) continue;
    // Older class proofs often omitted that visitors follow the exercise
    // on screen. Only annotate the same operator's untimed class record.
    const addGuidance = !courseEnd && !negativeEnd && guidance && prior?.available === available && !prior.validTo && prior.note === note &&
      !prior.guidance && prior.source?.url === entry.url &&
      Date.parse(prior.source.checkedAt) <= Date.parse(entry.checkedAt);
    const missing = !negativeExpired && prior?.available == null && !prior?.source && !prior?.note && !prior?.guidance &&
      !prior?.validTo && !(key === "accessible" && section.sources.accessibility);
    const sameProof = !negativeEnd && !entry.positiveProofThrough && prior?.available === available && prior.note === note &&
      (courseEnd ? prior.validTo === courseEnd : !prior.validTo) &&
      prior.guidance === guidance && renewing(prior.source);
    // An explicitly reviewed obsolete description may be amended without
    // broad source replacement. Exact old proof + complete field identity
    // protect newer, independently recorded amenity information.
    const priorAmenity = entry.priorAmenities?.[key];
    const amend = !courseEnd && priorAmenity && priorAmenity.available === available &&
      isDeepStrictEqual(prior, priorAmenity) &&
      Date.parse(priorAmenity.source?.checkedAt) < Date.parse(entry.checkedAt) && Boolean(note);
    // A prior cautious note without a verified value can only be
    // resolved by a review explicitly pinning that exact unknown field
    // and section. Preserve source-bearing facts and even independently
    // modified guidance; no ordinary note may be blindly overwritten.
    // A prior release may already have the exact corrected programme note
    // but no horizon. Add the date only to that same complete field, not to
    // independently sourced or changed evidence, without restamping it.
    const addNegativeHorizon = negativeEnd && note && isDeepStrictEqual(prior, {
      ...priorAmenity, source: {url:entry.url,checkedAt:entry.checkedAt}, note, guidance,
    });
    if (addNegativeHorizon) {
      section.amenities[key] = {...prior, validTo:negativeEnd};
      changed = true;
      continue;
    }
    const priorUnknown = entry.priorUnknownAmenities?.[key];
    const resolveUnknown = !courseEnd && !negativeExpired && entry.sectionId === section.id &&
      typeof available === "boolean" && Boolean(note) &&
      priorUnknown?.available === null && !priorUnknown.source &&
      !priorUnknown.guidance && !priorUnknown.validTo &&
      typeof priorUnknown.note === "string" && Boolean(priorUnknown.note) &&
      isDeepStrictEqual(prior, priorUnknown);
    if (missing || addGuidance || sameProof || amend || resolveUnknown) {
      section.amenities[key] = { ...prior, available, source, ...((courseEnd || negativeEnd) && { validTo: courseEnd || negativeEnd }),
        ...(note && { note }), ...(guidance && { guidance }) };
      changed = true;
    }
  }
  const pool = entry.newPool;
  if (pool && !section.pools.length && section.poolCount === undefined && !section.sources.poolMeasurements) {
    section.pools.push({ ...pool });
    section.sources.poolMeasurements = source;
    changed = true;
  } else if (pool && renewing(section.sources.poolMeasurements) &&
      section.pools.some(p => p.name === pool.name && p.kind === pool.kind && p.length === pool.length &&
        (pool.swimLength === undefined || (p.swimLength === pool.swimLength && p.restricted === pool.restricted)))) {
    section.sources.poolMeasurements = source;
    changed = true;
  }
  // The independent supplier provides warm-pool geometry. Keep the
  // original operator cold-water proof live without restamping the layout.
  if (section.id === "fi-kuopion-saana" && rechecked &&
      entry.url === "https://www.kuopionsaana.fi/sauna-kylpyla/" &&
      entry.digest === "a0eaa8275a2b29d8aeeb5f8e752a03697ae8035315616bc043da62224c8922e7" &&
      section.sources.poolMeasurements?.url === "https://hmpools.fi/referenssi/kuopion-saana/" &&
      section.poolCount === undefined && section.pools.length === 2) {
    const [cold, warm] = section.pools;
    if (isDeepStrictEqual(warm, { name: "Lämminvesiallas", kind: "leisure", length: 4, width: 2.5 }) &&
        renewing(cold.temperatureSource) &&
        isDeepStrictEqual(cold, { name: "Kylmävesiallas", kind: "leisure", temperature: [4, 8],
          temperatureSource: cold.temperatureSource })) {
      cold.temperatureSource = source;
      changed = true;
    }
  }
  if (entry.pools && recordNordicPoolReview(section, entry, source, rechecked)) changed = true;
  if (entry.flamingoSportLane && recordFlamingoSportLane(section, entry, source, rechecked)) changed = true;
  if (entry.leviFitnessLane && recordLeviFitnessLane(section, entry, source, rechecked)) changed = true;
  if (entry.lieksaTemperatureCorrection && recordLieksaPoolTemperatures(section, entry, source, rechecked)) changed = true;
  return changed;
}

export function applyFinnishVisitorFacts(catalogue, checkedAt) {
  if (catalogue.market !== "fi") return false;
  const byId = new Map(catalogue.facilities.map(f => [f.id, f]));
  let changed = false;
  for (const review of finnishVisitorReviews) {
    const facility = byId.get(review.facility ?? review.section);
    const section = facility?.sections.find(s => s.id === review.section);
    if (!section || !matchesFinnishVisitorReview(review, facility, section)) continue;
    for (const entry of review.entries) {
      if(entry.adaptedAccessPair&&!adaptedAccessMatches(entry.adaptedAccessPair,facility,section))continue;
      if (!(Date.parse(entry.checkedAt) <= Date.parse(checkedAt))) continue;
      // An expired event may still be linked as the venue's homepage.
      // Keep other links and the proof dates of unrelated fields intact.
      if (entry.priorListing && section.website === review.website &&
          isDeepStrictEqual(section.sources.facts, entry.priorListing)) {
        section.website = entry.url;
        const links = section.visit?.links;
        const old = links?.find(l => l.url === review.website && l.title === "Saunavuorot ja sisäänpääsy");
        if (old) {
          if (links.some(l => l.url === entry.url)) section.visit.links = links.filter(l => l !== old);
          else old.url = entry.url;
        }
        changed = true;
      }
      if (entry.correctedAddress && !section.sources.address &&
          (review.address && section.address === review.address || entry.missingAddress === true && review.address === null && section.address == null)) {
        section.address = entry.correctedAddress;
        section.sources.address = { url: entry.url, checkedAt: entry.checkedAt };
        changed = true;
      }
      // Masku's completed September 2026 transfer supersedes the
      // inherited Nousiainen owner/manager label. The current temporary
      // sauna operator is unconfirmed; never substitute the property owner.
      if (entry.retireFormerOperator && facility.id === "fi-pikisaaren-sauna-masku" &&
          facility.name === "Pikisaaren sauna" && facility.sections.length === 1 &&
          facility.operator === "Nousiaisten kunta" &&
          entry.url === "https://masku.fi/pikisaari-siirtyi-kokonaan-maskun-kunnan-omistukseen-nousiaisten-kanssa-tehty-kauppa-edistaa-alueen-kehittamista") {
        facility.operator = "";
        changed = true;
      }
      if (recordFinnishVisitorFacts(section, entry, checkedAt)) changed = true;
    }
  }
  return changed;
}
