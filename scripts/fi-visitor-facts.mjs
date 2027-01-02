import { isDeepStrictEqual } from "node:util";
import { finnishPlaces, correctedSaunatemppeliSection } from "./finnish-places.mjs";
import {matchesFi157Source} from "./fi-winter-scope157-source.mjs";
import {matchesFi163Source} from "./fi-winter-scope163-source.mjs";
import {matchesFi162Source} from "./fi-winter-scope162-source.mjs";
import {matchesFi161Source} from "./fi-winter-scope161-source.mjs";
import {matchesFi160Source} from "./fi-winter-scope160-source.mjs";
import {matchesFi159Source} from "./fi-winter-scope159-source.mjs";
import {matchesFi158Source} from "./fi-winter-scope158-source.mjs";
import {matchesFi154Source} from "./fi-winter-scope154-source.mjs";
import {matchesFi153Source} from "./fi-winter-scope153-source.mjs";
import {matchesFi152Source} from "./fi-winter-scope152-source.mjs";
import {matchesFi151Source} from "./fi-winter-scope151-source.mjs";
import {matchesFi150Source} from "./fi-winter-scope150-source.mjs";
import {matchesFi149Second} from "./fi-winter-scope149-second.mjs";
import { finnishVisitorReviews } from "./fi-reviewed-visitor-facts.mjs";
import { recordNordicPoolReview } from "./nordic-reviewed-pools.mjs";
import { recordFlamingoSportLane } from "./fi-flamingo-sport-lane.mjs";
import {recordLeviFitnessLane} from "./fi-levi-fitness-lane.mjs";
import {recordLieksaPoolTemperatures} from "./fi-lieksa-indoor-article.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {adaptedAccessMatches} from "./fi-adapted-venue-source.mjs";
import {matchesReviewedSeparateIndoorWhirlpool,reviewedSeparateIndoorWhirlpoolSiteAlias} from "./fi-reviewed-separate-indoor-whirlpools.mjs";
import {recordKatariinaPoolScope} from "./fi-katariina-pool-scope.mjs";
import {recordMatinkylaPoolScope139} from "./fi-matinkyla-pool-scope139.mjs";
import {recordFiSpaPhysical121,matchesRegattaPhysical121} from "./fi-spa-physical121.mjs";
import {recordFiSpaTowers121Extra} from "./fi-spa-towers121-extra.mjs";
import {recordFiCulturalProgrammeNote,recordFiCulturalCashierRecovery} from "./fi-cultural-programme-notes114.mjs";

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
  "fi-pieksamaen-uimahalli": ["https://sport.pieksamaki.fi/liikuntapaikat/uimahalli/tilat/allasosasto/", [["Pääallas",25,27],["Allas 2",14,31],["Allas 3",8,31],["Allas 4",5,31],["Kylmävesiallas",1.35,8]]],
  "fi-kylpyla-scandic-laajavuori": ["https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla", [["Panorama-allas",undefined,32],["Lasten allas",undefined,32],["Lämmin vesilaguuni",undefined,37],["Kylmäallas",undefined,7],["Kuntouintiallas",undefined,29],["Poreallas",undefined,34]], "2027-06-30", {measurements:{url:"https://www.scandichotels.com/en/hotels/scandic-laajavuori/spa",checkedAt:"2027-01-01T02:23:30.239Z"}}],
  "fi-ilomantsin-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/ilomantsin-uimahalli-ilomantsin-kunta/c3936276-0e1b-40b0-9f62-c433f35329ea", [["Pääallas",25,27],["Allas 2",6,27],["Allas 3",5,32],["Kahluuallas",undefined,32],["Poreallas",2,32]], "2027-06-30", {measurements:{url:"https://www.suomi.fi/palvelut/palvelupiste/ilomantsin-uimahalli-ilomantsin-kunta/c3936276-0e1b-40b0-9f62-c433f35329ea",checkedAt:"2026-12-12T09:30:00.000Z"}}],
  "fi-haukiputaan-uimahalli-vesi-jatuli": ["https://www.ouka.fi/uimahallit/uimahalli-vesi-jatuli", [["Pääallas",25,27],["Allas 2",17,30],["Allas 3",12,28],["Allas 4",6,33],["Kylmävesiallas",undefined,[6,14]]]],
  "fi-toolon-uimahalli": ["https://www.urheiluhallit.fi/hallit/toolo/", [["Pääallas",25,28],["Allas 2",8,30.5],["Allas 3",8,30.5],["Allas 4",6,30.5],["Kahluuallas",3,30],["Kylmävesiallas",2,[6,8]]], "2027-06-30", {count:6,measurements:{url:"https://www.urheiluhallit.fi/hallit/toolo/",checkedAt:"2026-12-10T23:10:00.000Z"}}],
  "fi-urheiluhallit-kallio": ["https://www.urheiluhallit.fi/hallit/kallio/", [["Pääallas",25,27],["Allas 2",12,30],["Vesihieronta-allas",undefined,30],["Kylmävesiallas",undefined,[6,8]]], "2027-06-30", {count:4,measurements:{url:"https://www.urheiluhallit.fi/hallit/kallio/",checkedAt:"2026-12-10T23:10:00.000Z"}}],
  "fi-haapaveden-uimahalli": ["https://www.suomi.fi/palvelut/palvelupiste/haapaveden-uimahalli-haapaveden-kaupunki/595050ae-0a06-474f-ad40-1207ec61b897", [["Pääallas",25,27],["Allas 2",8,27],["Allas 3",7,28],["Kylmäallas",1.8,10]]],
};
const coolInventoryAdditions = {
  "fi-pieksamaen-uimahalli": [{name:"Kylmävesiallas",kind:"leisure",length:1.35,width:1.35,depth:[1.3,1.3],temperature:[8,8],temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505989",checkedAt:"2027-01-01T13:51:43.129Z"},note:"Tarkista kylmävesialtaan käyttö uimahallista."}],
  "fi-kylpyla-scandic-laajavuori": [{name:"Poreallas",kind:"leisure",temperature:[34,34]}],
  "fi-ilomantsin-uimahalli": [
    {name:"Kahluuallas",kind:"leisure",depth:[0.2,0.3],temperature:[32,32],temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505817",checkedAt:"2027-01-01T13:36:31.835Z"}},
    {name:"Poreallas",kind:"leisure",length:2,width:2,depth:[0.7,0.7],temperature:[32,32],temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505817",checkedAt:"2027-01-01T13:36:31.835Z"}},
  ],
  "fi-haukiputaan-uimahalli-vesi-jatuli": [{name:"Kylmävesiallas",kind:"leisure",depth:[1.1,1.1],temperature:[6,14]}],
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

// Complete current independent owner inventory, corroborated by the
// exact active LIPAS site. Restore only omitted physical basins against
// the exact existing configuration; do not duplicate seeded records,
// claim temperatures, alter admission or imply a new amenity.
const namedPhysicalInventoryRules = {
  // Current owner DataHub and independent installed supplier describe six
  // exact named types. Keep both existing rows unchanged and do not infer
  // geometry, nominal temperatures or operating availability.
  "fi-harjavallan-uimahalli":{
    url:"https://www.visitfinland.com/en/product/0f8f693a-0479-4981-9568-c6f8fb0abcdc/harjavalta-sports-and-swimming-hall/",digest:"15fa0999d89c9d78f0df4433ed7e29181b42dd9f55019dc3f0542742806d0cb9",
    website:"https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/",address:"Yhdyskatu 2, 29200 Harjavalta",
    existing:[{name:"Iso allas",kind:"lap"},{name:"Monitoimiallas",kind:"leisure"}],
    extra:[{name:"Opetusallas",kind:"teaching"},{name:"Tenava-allas",kind:"leisure"},{name:"Kylmävesiallas",kind:"leisure"},{name:"Liukumäen pysäytysallas",kind:"leisure"}],
  },
  // Current owner three distinct basins and active exact LIPAS505853 row (geometry only; older registry temperature superseded by city).
  "fi-kokemaen-uimahalli":{"url":"https://kokemaki.fi/vapaa-aika/uimahalli/","digest":"eddf5c40c67c657b751ea72f520f6ea01faa4be7084ca00678a6c0d85f264528","website":"https://kokemaki.fi/vapaa-aika/uimahalli/","address":"Koulupolku 5, 32800 Kokemäki","existing":[{"name":"Pääallas","length":25,"kind":"lap","temperature":27,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505853","checkedAt":"2026-12-07T17:43:22.149Z"},"lanes":4,"lanesSource":{"url":"https://kokemaki.fi/vapaa-aika/uimahalli/","checkedAt":"2026-12-07T22:48:28.115Z"}},{"name":"Allas 2","length":8,"temperature":30,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505853","checkedAt":"2026-12-07T17:43:22.149Z"}}],"extra":[{"name":"Kylmävesiallas","kind":"leisure","length":2,"width":1,"depth":[1.35,1.35],"temperature":13,"temperatureSource":{"url":"https://kokemaki.fi/vapaa-aika/uimahalli/","checkedAt":"2027-01-01T21:35:57.170Z"},"note":"Mitat: LIPAS 505853 (11.9.2024 päivitetty allastieto); kaupungin nykyinen ilmoitus 13 °C, aiempi LIPASin nimellisarvo 7 °C."}]},
  // Current owner complete six named physical basins, corroborated active full LIPAS505782.
  // Cold nominal values conflict; preserve existing four and do not infer new dimensions or temperatures.
  "fi-virkistysuimala-virkku":{"url":"https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/","digest":"834a93ab720c19341ddcc57cedce1d0b39ef67a5d33c06dfbd8b4a269fb5cb30","website":"https://api.lipas.fi/v1/sports-places/505782","address":"Urheilutie 3, 61800 KAUHAJOKI","existing":[{"name":"Pääallas","length":25,"kind":"lap","temperature":28,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505782","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 2","length":8.75,"temperature":32,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505782","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 3","length":8.75,"temperature":32,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505782","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 4","length":8.75,"temperature":32,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505782","checkedAt":"2026-12-07T17:43:22.149Z"}}],"extra":[{"name":"Kylmäallas","kind":"leisure"},{"name":"Poreallas","kind":"leisure"}]},
  "fi-seinajoen-uimahalli":{
    // Current named Kylmäallas and exact independent water-circuit listing.
    // Preserve all existing rows and their independent measured evidence.
    url:"https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/tilat/uimahallin-tilat/",digest:"035f8baf271c84d172012eda907aad2330c8a57f0c1e3559984426953b630349",
    website:"https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/",address:"Kirkkokatu 15, 60100 Seinäjoki",
    measurements:{"url":"https://www.seinajoki.fi/en/culture-and-sports/sports-and-exercise-services/sporting-facilities-and-reservations/swimming-hall-sports-centre/","checkedAt":"2026-12-12T08:41:00.000Z"},
    existing:[{"name":"Pääallas","length":25,"kind":"lap","temperature":27,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505991","checkedAt":"2026-12-07T17:43:22.149Z"},"lanes":8,"lanesSource":{"url":"https://www.seinajoki.fi/en/culture-and-sports/sports-and-exercise-services/sporting-facilities-and-reservations/swimming-hall-sports-centre/","checkedAt":"2026-12-12T08:41:00.000Z"}},{"name":"Allas 2","length":12,"temperature":28,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505991","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 3","length":12,"temperature":32,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505991","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 4","length":12,"temperature":27,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505991","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 5","length":10,"temperature":32,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505991","checkedAt":"2026-12-07T17:43:22.149Z"}}],
    extra:[{"name":"Kylmäallas","kind":"leisure"}],
  },
  "fi-oriveden-uimahalli":{
    url:"https://orivesi.fi/asukkaalle/liikunta/uimahalli/",digest:"61cff9a0bfd412d1eb0a19133194bd867587b6713ac89c671a2ecade74208127",
    website:"https://orivesi.fi/asukkaalle/liikunta/uimahalli/",address:"Koulutie 3, 35300 Orivesi",
    existing:[{"name":"Pääallas","length":25,"kind":"lap","temperature":27,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505925","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 2","length":8,"temperature":30,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505925","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 3","length":4.5,"temperature":30,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505925","checkedAt":"2026-12-07T17:43:22.149Z"}}],
    extra:[{"name":"Kylmävesiallas","kind":"leisure"}],
  },
  "fi-outokummun-uimahalli":{
    url:"https://www.suomi.fi/palvelut/palvelupiste/uimahalli-outokummun-kaupunki/eefed5aa-bcff-4fc1-be84-44179ac17e6b",digest:"a71e76a17830c7dd10d28d0a94aa883008aca069e4890786f650244383c8ba9e",
    website:"https://www.outokummunkaupunki.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",address:"Outolamminkatu 1, 83500 Outokumpu",
    existing:[{"name":"Pääallas","length":25,"kind":"lap","temperature":28,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505929","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 2","length":7,"temperature":30,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505929","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 3","length":7,"temperature":30,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505929","checkedAt":"2026-12-07T17:43:22.149Z"}}],
    extra:[{"name":"Kylmäallas","kind":"leisure"}],
  },
  "fi-huittisten-uimahalli":{
    url:"https://myhuittinen.fi/artikkeli/kesavinkit-uimiseen-huittisissa",digest:"11c5518431d4d298690ce70990b1608cbfc40e4f388a7b2930d13597f0831250",
    website:"https://www.huittinen.fi/vapaa-aika/liikuntapalvelut/uimahalli/",address:"Särkimyskoskenkatu 1, 32700 Huittinen",
    measurements:{"url":"https://www.suomi.fi/palvelut/palvelupiste/huittisten-uimahalli-huittisten-kaupunki/9d3ece9e-af68-4c6a-84ec-4433e8c7e279","checkedAt":"2026-12-12T08:44:00.000Z"},
    existing:[{"name":"Pääallas","length":25,"kind":"lap","temperature":[26,28],"temperatureSource":{"url":"https://www.suomi.fi/palvelut/palvelupiste/huittisten-uimahalli-huittisten-kaupunki/9d3ece9e-af68-4c6a-84ec-4433e8c7e279","checkedAt":"2026-12-12T08:44:00.000Z"}},{"name":"Allas 2","length":10,"temperature":[30,32],"temperatureSource":{"url":"https://www.suomi.fi/palvelut/palvelupiste/huittisten-uimahalli-huittisten-kaupunki/9d3ece9e-af68-4c6a-84ec-4433e8c7e279","checkedAt":"2026-12-12T08:44:00.000Z"}},{"name":"Allas 3","length":8.4,"temperature":[30,32],"temperatureSource":{"url":"https://www.suomi.fi/palvelut/palvelupiste/huittisten-uimahalli-huittisten-kaupunki/9d3ece9e-af68-4c6a-84ec-4433e8c7e279","checkedAt":"2026-12-12T08:44:00.000Z"}},{"name":"Kylmäallas","temperatureApproximate":6,"temperatureSource":{"url":"https://www.suomi.fi/palvelut/palvelupiste/huittisten-uimahalli-huittisten-kaupunki/9d3ece9e-af68-4c6a-84ec-4433e8c7e279","checkedAt":"2026-12-12T08:44:00.000Z"}}],
    extra:[{"name":"Kahluuallas","kind":"leisure"}],
  },
  "fi-hollolan-uimahalli":{
    url:"https://hollola.fi/vapaa-aika/liikunta/uimahalli/",digest:"d1e284022d39fd63c73f56857acab9d2b69b98faf6f8cf87babc64f620905418",
    website:"https://hollola.fi/vapaa-aika/liikunta/uimahalli/",address:"Terveystie 8, 15870 HOLLOLA",
    existing:[{"name":"Pääallas","length":25,"kind":"lap","temperature":28,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505806","checkedAt":"2026-12-07T17:43:22.149Z"},"lanes":4,"lanesSource":{"url":"https://hollola.fi/vapaa-aika/liikunta/uimahalli/","checkedAt":"2026-12-07T22:48:28.115Z"}},{"name":"Allas 2","length":17,"temperature":30,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505806","checkedAt":"2026-12-07T17:43:22.149Z"}}],
    extra:[{"name":"Kaariallas","kind":"leisure"},{"name":"Kylmäallas","kind":"leisure"}],
  },
  "fi-suonenjoen-uimahalli":{
    url:"https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",digest:"df94e6059209f7e65bbebd93c5540b15b66bce3d3cc33bd0fcf0414198137075",
    website:"https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",address:"Kaatronkatu 1, 77600 SUONENJOKI",
    existing:[{"name":"Pääallas","length":25,"kind":"lap","temperature":29,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/608046","checkedAt":"2026-12-07T17:43:22.149Z"},"lanes":5,"lanesSource":{"url":"https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/","checkedAt":"2026-12-07T22:48:28.115Z"}},{"name":"Allas 2","length":10,"temperature":29,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/608046","checkedAt":"2026-12-07T17:43:22.149Z"}}],
    extra:[{"name":"Monitoimiallas","kind":"leisure"},{"name":"Kylmäallas","kind":"leisure"}],
  },
  "fi-savitaipaleen-uimahalli":{
    url:"https://savitaipale.fi/uimahalli",digest:"9d808226564447fe4be73cb7460a73806e56025c7b80e7cd8969c3385f394a36",
    website:"https://www.savitaipale.fi/media/ajankohtaista/kuntatiedote-2-26.pdf?v=KIHXmRbjYp0WF5v_6t6RjGl5gnvwP60jIqgMZf6R2pg#page=4",
    address:"Peltoinlahdentie 15, 54800 Savitaipale",
    measurements:{url:"https://savitaipale.fi/uimahalli",checkedAt:"2026-12-12T09:45:00.000Z"},
    existing:[{name:"Iso allas",kind:"lap",length:20,lanes:4,lanesSource:{url:"https://savitaipale.fi/uimahalli",checkedAt:"2026-12-12T09:45:00.000Z"}}],
    extra:[{name:"Lastenallas",kind:"leisure"},{name:"Terapia-allas",kind:"leisure"}],
  },
  "fi-sysman-uimahalli":{
    url:"https://sysma.fi/2026/11/24/sysman-kunnalle-50-000-euron-valtionavustus-uimahallin-peruskorjauksesta/",
    digest:"376e0dedbc0bd52fea0ccf93364ae4162c4cd756d49f00224cf6384c3eddbae6",
    website:"https://sysma.fi/",address:"Toivolantie 8, 19700 SYSMÄ",
    measurements:{url:"https://api.lipas.fi/v1/sports-places/505970",checkedAt:"2026-12-12T09:50:00.000Z"},
    existing:[{name:"Aikuisten allas",length:17},{name:"Lastenallas",length:10}],
    extra:[{name:"Terapia-allas",kind:"leisure"}],
  },
  "fi-kuortaneen-uintikeskus-oy":{
    url:"https://www.kuortane.com/uintikeskus.html",digest:"7ff24c7a6fb66923dc713d313ce072095ca43dad30d7ffce54c864a1718c7239",
    address:"Opistotie 37, 63100 Kuortane",website:"https://www.kuortane.com/uintikeskus.html",
    measurements:{url:"https://www.kuortane.com/uintikeskus.html",checkedAt:"2026-12-12T09:30:00.000Z"},
    existing:[{name:"Pääallas",length:50,kind:"lap",temperature:26,temperatureSource:{url:"https://api.lipas.fi/v1/sports-places/620322",checkedAt:"2026-12-07T17:43:22.149Z"},lanes:10,lanesSource:{url:"https://www.kuortane.com/uintikeskus.html",checkedAt:"2026-12-12T09:30:00.000Z"}}],
    mainDepth:[2,2],
    extra:[{name:"Monitoimiallas",kind:"leisure"},{name:"Opetusallas",kind:"leisure"},{name:"Kahluuallas",kind:"leisure"},
      {name:"Poreallas",kind:"leisure"},{name:"Kylmävesiallas",kind:"leisure"}],
  },
  "fi-norrvallan-uimahalli": {
    url:"https://www.suomi.fi/service/servicestalle/norrvalla-simhall-vora-kommun/eb2a63ee-e42b-4a45-b7fc-78652fd5e162",
    digest:"742f20de5babf460aafe23b37b1abea64a4c788b7ed6a99afccf808e0d5db6bd",
    website:"https://www.folkhalsan.fi/fi/toimipaikkamme/norrvalla",address:"Vöyrintie 305-307, 66600 Vöyri",
    measurements:{url:"https://www.vora.fi/fi/palvelut/liikunta-ja-urheilu/norrvallan-uimahalli/",checkedAt:"2026-12-12T08:41:00.000Z"},
    existing:[{name:"Pääallas",length:16.6,lanes:4,lanesSource:{url:"https://www.vora.fi/fi/palvelut/liikunta-ja-urheilu/norrvallan-uimahalli/",checkedAt:"2026-12-12T08:41:00.000Z"}}],
    extra:[{name:"Pienempi allas",kind:"leisure"},{name:"Kylmäallas",kind:"leisure"}],
  },
  "fi-lylyn-pisara": {
    url:"https://lylynpisara.fi/uimahalli-toholampi/",digest:"d0910be259e570318ea32d939e832d06db24f564a6ff0f1daecff81a529c43cd",
    website:"https://lylynpisara.fi/uimahalli-toholampi/",address:"Lylyntie 30, 69410 Sykäräinen",
    existing:[{name:"Pääallas",length:18},{name:"Lastenallas",length:4.5,kind:"leisure"}],
    extra:[{name:"Kylmävesiallas",kind:"leisure"}],
  },
  "fi-saaristokylpyla-kasnas": {
    url:"https://www.kasnas.com/en/spa/spa",digest:"0b042f9d65a913f8d32a97b3aa0c377108d7c5038a2083d946ef48863b995194",
    website:"https://www.kasnas.com/fi/spa/kylpylae",address:"Kasnäsvägen 1294, 25930 Kasnäs",
    existing:[{name:"Pääallas",length:25,kind:"lap"},{name:"Allas 2",length:10.8}],
    extra:[{name:"Vauva-allas (sisällä)",kind:"leisure"},{name:"Terapia-allas (sisällä)",kind:"leisure"},{name:"Poreallas (sisällä)",kind:"leisure"},{name:"Kylmävesiallas (sisällä)",kind:"leisure"},{name:"Lastenallas (ulkona)",kind:"leisure",length:8.3},{name:"Poreallas 1 (ulkona)",kind:"leisure"},{name:"Poreallas 2 (ulkona)",kind:"leisure"}],
  },
};

// Individually verified outdoor physical inventories. The registered
// swimming basin count must match the complete owner inventory to
// support any negative; Uimastadion's unmatched fifth registry basin
// permits only the explicitly named physical additions, no amenity.
const outdoorInventoryRules={
  "fi-kumpulan-maauimala":{
    website:"https://liikunta.hel.fi/fi/pages/liikuntapaikat/uimahallit",address:"Allastie 1, 00560 Helsinki",
    url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat/kumpulan-maauimala",
    digest:"46f9f256a2eede9fa808751d0748690e919aba1cb136a64575717b940ff499fd",
    existing:[["Pääallas","lap",25,27]],extra:[{name:"Lastenallas",kind:"leisure"},{name:"Kahluuallas",kind:"leisure"},{name:"Hyppyallas",kind:"diving",depth:[4.5,4.5]}],negative:true,
  },
  "fi-uimastadion-maauimala":{
    website:"https://palvelukartta.hel.fi/fi/unit/41047",address:"Hammarskjöldintie 5, 00250 Helsinki",
    url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat/uimastadion",
    digest:"8a9780ef4f94c3c555327e24227f201ecb742c0b3bf4e58ccc83218497a2add6",
    existing:[["Pääallas","lap",50,27]],extra:[{name:"Lastenallas",kind:"leisure"},{name:"Kahluuallas",kind:"leisure"},{name:"Hyppyallas",kind:"diving",depth:[4.5,4.5]}],
  },
  "fi-porin-maauimala":{
    website:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/",address:"Metsämiehenkatu 8, 28500 Pori",
    url:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/",
    digest:"93de62c64e60f6a29b5e0995c11e5ba662b387fd69a2e17e1b1dfde7c810127d",
    existing:[["Pääallas","lap",50,26]],extra:[{name:"Lastenallas 1",kind:"leisure",length:25,width:7,depth:[0.1,0.6]},{name:"Lastenallas 2",kind:"leisure",length:25,width:10,depth:[0.5,1.1]}],negative:true,
  },
  "fi-tampereen-maauimala":{
    website:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala",address:"Joukahaisenkatu 7 B, 33540",
    url:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala",
    digest:"b723ecab720fe8ed11af196e59ef83a22fc3651a22628a60eb3f1b43dbac4358",
    existing:[["Pääallas","lap",50,27],["Lastenallas","leisure",undefined,30],["Kahluuallas","leisure",undefined,undefined],["Hyppyallas","diving",undefined,27]],extra:[],negative:true,
  },
  "fi-ahveniston-maauimala":{
    website:"https://api.lipas.fi/v1/sports-places/515409",priorWebsite:"https://www.appara.fi/ahveniston-maauimala",address:"Olympiakatu 18-20, 13130 Hämeenlinna",
    url:"https://www.appara.fi/ahveniston-maauimala",digest:"dc15ddd403f212f0b5cd414834ea8c525f07d8466044442236956d962a6781ce",
    existing:[["Pääallas","lap",50,25]],alternateMainTemperature:26,extra:[],negative:true,
  },
  "fi-otanmaen-maauimala":{
    website:"https://kajaani.fi/kulttuuri-ja-liikunta/liikunta/ulkoliikuntapaikat/otanmaen-maauimala/",address:"Rullaajantie 4, 88200 OTANMÄKI",
    url:"https://kajaani.fi/kulttuuri-ja-liikunta/liikunta/ulkoliikuntapaikat/otanmaen-maauimala/",
    digest:"f663b89b5c47fd1f1126d6a159881605f61504227a6f3200590aea77f805b070",
    existing:[["Pääallas","lap",25,26]],extra:[{name:"Lasten allas",kind:"leisure",depth:[0.2,1]}],
    priorChildTemperature:{temperature:[24,26],temperatureSource:{url:"https://kajaani.fi/en/culture-and-sports/sports/outdoor-sports-facilities/otanmaki-outdoor-swimming-pool/",checkedAt:"2026-12-12T23:37:00.000Z"}},negative:true,
  },
  "fi-monninkylan-maauimala":{
    website:"https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/maauimala/",address:"Helkamäentie 32, 07230 Monninkylä",
    url:"https://askola.fi/visitaskola/luontoon/uimaan/",digest:"1c4cb7699b596a4533def4b9a9588398dab6843595042df350b927e24046ad83",
    existing:[["Pääallas","lap",25,undefined]],extra:[{name:"Lastenallas",kind:"leisure"}],
  },
};
function exactOutdoorInventoryRule(section,entry){
  const r=outdoorInventoryRules[section.id];
  if(!r||!entry.outdoorInventory||entry.sectionId!==section.id||section.environment!=="outdoor"||section.reservationOnly||
      (section.website!==r.website&&section.website!==r.priorWebsite)||section.address!==r.address||entry.url!==r.url||entry.digest!==r.digest||section.poolCount!==undefined||
      !r.existing.every(([name,kind,length,temp])=>section.pools?.some(p=>p.kind===kind&&(sameCoolInventoryPool(p,[name,length,temp])||r.alternateMainTemperature!==undefined&&sameCoolInventoryPool(p,[name,length,r.alternateMainTemperature])))))return undefined;
  return r;
}
function appendOutdoorInventory(section,entry,checkedAt){
  const r=exactOutdoorInventoryRule(section,entry);
  if(!r||!r.extra.length||section.sources.poolMeasurements||dateIn({checkedAt})>"2027-06-30")return false;
  // The older Otanmäki seed retains independently sourced child water
  // characteristics. Current geometry may be added without removing
  // that proof, or without restoring it to runtime if already absent.
  if(r.priorChildTemperature&&section.pools.length===r.existing.length+1){
    const child=section.pools.find(p=>p.name===r.extra[0].name);
    if(!isDeepStrictEqual(child,{name:r.extra[0].name,kind:r.extra[0].kind,...r.priorChildTemperature}))return false;
    child.depth=[...r.extra[0].depth];section.sources.poolMeasurements={url:entry.url,checkedAt:entry.checkedAt};return true;
  }
  if(section.pools.length!==r.existing.length)return false;
  section.pools.push(...structuredClone(r.extra));
  section.sources.poolMeasurements={url:entry.url,checkedAt:entry.checkedAt};
  return true;
}
function exactOutdoorNegative(section,entry,key,negativeEnd){
  const r=exactOutdoorInventoryRule(section,entry);
  return key==="hotTub"&&negativeEnd==="2027-06-30"&&r?.negative===true&&section.pools.length===r.existing.length+r.extra.length&&
    r.extra.every(expected=>section.pools.some(p=>isDeepStrictEqual(p,expected)||r.priorChildTemperature&&isDeepStrictEqual(p,{...expected,...r.priorChildTemperature})));
}

function sameAddress(section, review) {
  if ((section.address ?? null) === review.address) return true;
  // Actual retained Olkkola sauna listing lacks street address; accept only
  // its exact original same-site seed address and independently verified point.
  if(review.section==="fi-olkkolan-rantasauna-savitaipale"&&review.address===null&&
      review.website==="https://olkkolanhovi.fi/"&&section.website===review.website&&
      section.address==="Olkkolantie 2, 54800 Savitaipale"&&isDeepStrictEqual(section.location,[61.20284,27.67208])&&
      section.sources?.facts?.url===review.website&&review.entries.some(e=>e.url==="https://olkkolanhovi.fi/tapahtumat/"&&
        e.digest==="97d82715211679e6351ccf1607cc39b0055bb7c14a096821df7ac452707f955d"))return true;
  // Actual retained Kaupinoja listing has no street address; the original
  // same-site seed includes its verified address. Exact point and owner.
  if(review.section==="fi-kaupinojan-sauna-tampere"&&review.address===null&&
      review.website==="https://talviuimarit.fi/"&&section.website===review.website&&
      section.address==="Kaupinpuistonkatu 1A, 33500 Tampere"&&isDeepStrictEqual(section.location,[61.51525,23.80443])&&
      section.sources?.facts?.url===review.website&&review.entries.some(e=>e.url==="https://talviuimarit.fi/palvelut-2/"&&
        e.digest==="6a2050de8d7ecaaa5d21f47a5ec3cae8820e19cc3e046ce9f7e9157861fd2292"))return true;
  // Exact reviewed Ankkalampi delegated building address; retained actual
  // section may lack address while the existing seed has this spelling.
  // Neither variant changes address or pin, and unrelated addresses fail.
  if(review.section==="fi-maauimalan-sauna-paimio"&&review.address===null&&
      review.website==="https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/"&&
      section.website===review.website&&section.address==="Sähköyhtiöntie 193, Paimio"&&
      review.entries.some(e=>e.url==="https://www.kh3j.fi/palvelut/tilavuokraus/"&&e.digest==="9fed46b38152eac4788dd97bccf022695d5ac8fa51cd98e9ab74b42432f2a03b"))return true;
  // The actual retained Saunatemppeli listing may lack the address while
  // the current exact reviewed seed already has Kaupinojan location.
  // Match only the operator-confirmed same yurt at its current address,
  // not the old Rauhaniemi location or any host sauna.
  if(review.section==="fi-saunatemppeli-tampere"&&review.address===null&&
      review.website==="https://www.saunatemppeli.fi/"&&section.website===review.website&&
      section.address==="Kaupinpuistonkatu 1A, 33500 Tampere"&&
      review.entries.some(e=>e.url==="https://www.saunatemppeli.fi/sauna-rituals"&&
        e.digest==="17037e77771c162a3462ad5f3434ddd2bda8b3835767ab9c653e51f76e556c41"))return true;

  if(review.section==="fi-allas-pool"&&review.address==="Katajanokanlaituri 2, 00160 Helsinki"&&
      section.address==="Katajanokanlaituri 2 A, 00160 Helsinki"&&section.website==="https://allaspool.fi/"&&
      review.entries.some(e=>e.url==="https://www.allaspool.fi/uima-altaat/"&&
        e.digest==="c98e79cb9b3f3fc67b4dafa9b52e8c0acd5f80f4ece70927adad739ef64d0ae1"))return true;

  // Eskola's own complete safety/current waterside inventories use 9,
  // while the same municipality's current sports directory/production
  // uses 11 for the same named maauimala. Do not equate other addresses.
  if(review.section==="fi-eskolan-maauimala"&&review.address==="Leppilammentie 9, 69150 Eskola"&&
      review.website==="https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/"&&
      section.address==="Leppilammentie 11, 69150 Eskola"&&section.website===review.website&&
      review.entries.some(e=>e.url==="https://kannus.fi/wp-content/uploads/2025/01/Turvallisuusasiakirja-2025.pdf"&&
        e.digest==="a5ce7895ca268fff048f07dccc22f582592c3c0558486e3248f6fd21e18dbe7b"))return true;

  // These two named municipal pool identities have an existing registry
  // versus operator-address spelling/number discrepancy. The current
  // exact pool pages confirm the same facility and unique public gym
  // directories; only their exact two variants are accepted here.
  if(review.section==="fi-mantan-uimahalli"&&review.address==="Miinanpellonpolku 4, 35800 Mänttä"&&
      section.address==="Miinanpellonkatu 4, 35800 Mänttä"&&section.website===review.website&&
      review.website==="https://api.lipas.fi/v1/sports-places/505912"&&
      review.entries.some(e=>e.url==="https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/liikuntapaikat/kuntosalit/"&&e.digest==="9359993e8566177b2cd42e3ed8e237f351c8495cd9d1f2cda1212e4d25cdb88c"))return true;
  if(review.section==="fi-muhoksen-uimahalli"&&review.address==="Veturitie 7, 91500 Muhos"&&
      section.address==="Veturitie 9, 91500 Muhos"&&section.website===review.website&&
      review.website==="https://api.lipas.fi/v1/sports-places/505909"&&
      review.entries.some(e=>e.url==="https://muhos.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/"&&e.digest==="85f416f566bce92a6dd919fef69e7bb553a77cd44875307ada7c49b02eaf06b1"))return true;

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
    reviewedSeparateIndoorWhirlpoolSiteAlias(review,section) ||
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
  if(entry.culturalProgrammeNote)return recordFiCulturalProgrammeNote(section,entry,checkedAt);
  if(entry.spaPhysical121Extra)return recordFiSpaTowers121Extra(section,entry,checkedAt);
  if(entry.spaPhysical121)return recordFiSpaPhysical121(section,entry,checkedAt);
  if (!(Date.parse(entry.checkedAt) <= Date.parse(checkedAt))) return false;
  // Reviewed current municipal ASIO product: exact group rental only, never
  // a per-person price or an ordinary walk-in timetable. Never overwrite an
  // independently published replacement, including a different current offer.
  if(entry.retroRentalPrice133){
    const original={"url":"https://verkkokauppa.uurainen.fi/tuote/retrosauna/","checkedAt":"2026-12-12T20:45:00.000Z","title":"Saunatilan vuokraus","prices":[],"terms":["Vuokraushintaa ei ole julkaistu verkkokaupassa — tarkista kunnalta.","Vuokrausaika klo 14.00–02.00, enintään 12 h; saunomaan mahtuu jopa 10 henkilöä."]};
    const rental={"title":"RetroSaunan yksityinen tilavuokraus","scope":"Koko varattu sauna- ja oleskelutila, enintään 10 saunojaa – ei henkilökohtainen pääsylippu.","prices":["Kertavuokra 125,50 € / koko tila (100 € + alv)"],"terms":["Vain ennakkovarauksella. Vuokrauksen voi sijoittaa klo 14.00–02.00 välille, enintään 12 h; saunomaan mahtuu jopa 10 henkilöä. Tämä ei ole yleinen aukioloaika tai vahvistus vapaasta varausajasta.","Sovi avainten noudosta kunnanvirastolta tai Uuraspostista. Palauta avain vuokrauksen jälkeen kunnanviraston oven vieressä olevaan luukkuun. Ilta- tai viikonloppuvarauksen avainten noudosta ota yhteys päivystykseen.","Vuokralainen siivoaa saunatilat. Tarvittaessa ylimääräinen siivouskäynti 30 €/h."]};
    const previous=section.admission?.[0];
    const samePrevious=section.admission?.length===1&&(isDeepStrictEqual(previous,original)||
      previous?.url===entry.url&&Date.parse(previous.checkedAt)>=Date.parse(entry.checkedAt)&&
      isDeepStrictEqual(previous,{...rental,url:entry.url,checkedAt:previous.checkedAt}));
    if(section.id!=="fi-retrosauna-uurainen"||section.name!=="RetroSauna"||section.website!=="https://uurainen.fi/wp-content/uploads/2025/04/Tilavarausten-OHJEET25.pdf"||
       section.address!=null||section.environment!=="indoor"||section.reservationOnly!==true||
       section.pools?.length!==0||entry.sectionId!==section.id||entry.url!=="https://varaus.asio.fi/onlinekalenteri/uurainen/guest.php?ctila=15&kt=tila&laji=Retro-Sauna"||entry.digest!=="3419e7cfff6febc8ab6a7c695fd95a5590564aa94549f5b4f89ea8cacce3c697"||
       entry.checkedAt!=="2027-01-02T01:47:40.315Z"||!isDeepStrictEqual(entry.priorAdmission,original)||
       !isDeepStrictEqual(entry.admission,rental)||!samePrevious)return false;
  }
  const source = { url: entry.url, checkedAt: rechecked ? checkedAt : entry.checkedAt };
  const renewing = prior => rechecked && prior?.url === entry.url &&
    Date.parse(prior.checkedAt) >= Date.parse(entry.checkedAt) && Date.parse(prior.checkedAt) < Date.parse(checkedAt);
  let changed = false;

  // Correct only the owned old seed note after the exact current municipal
  // ticket and sauna proofs both exist. Keep the actual hours unknown and
  // do not restamp ticket, sauna or visit sources, nor remove other notes.
  if(entry.vaalaObsoleteVisit140){
    const venue="https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2";
    const old="Kunnan avantouintipaikka pukuhuoneineen; käyttöoikeus ostetaan kunnan sähköisestä tilanvarauspalvelusta ja kulku Bitwards-sovelluksella. Saunaa, aukioloaikoja tai hintaa ei ole julkaistu.";
    const replacement="Kunnan avantouintipaikka pukuhuoneineen; käyttöoikeus ostetaan kunnan sähköisestä tilanvarauspalvelusta ja kulku Bitwards-sovelluksella. Aukioloaikaa ei ole julkaistu.";
    const ticket=section.admission?.[0],sauna=section.amenities.sauna;
    if(entry.vaalaObsoleteVisit140!==true||entry.sectionId!=="fi-saraisniemen-avantouintipaikka-vaala"||section.id!==entry.sectionId||
       section.name!=="Säräisniemen avantouintipaikka"||section.website!==venue||section.address!=="Ruunutörmäntie 1, 91760 Säräisniemi"||
       section.environment!=="outdoor"||Boolean(section.reservationOnly)||!isDeepStrictEqual(section.location,[64.4555751,26.8080816])||
       section.pools?.length!==0||section.poolCount!==undefined||section.sources?.facts?.url!==venue||entry.url!==venue||
       entry.digest!=="872de798229c9857e0c758e8f0676a56bf52586137a5de14bad3b31922601427"||entry.checkedAt!=="2027-01-01T23:46:04.256Z"||
       dateIn({checkedAt})>"2027-04-30"||section.hours?.length!==0||section.admission?.length!==1||
       ticket.title!=="Avantouinnin kausimaksu"||ticket.url!==venue||!(Date.parse(ticket.checkedAt)>=Date.parse("2027-01-02T00:00:00Z"))||
       !(Date.parse(ticket.checkedAt)<=Date.parse(checkedAt))||!isDeepStrictEqual(ticket.prices,["Kausimaksu 30 € (voimassa 12 kk ostohetkestä)"])||
       !isDeepStrictEqual(ticket.terms,["Osta käyttöoikeus Vaalan kunnan tilavarauspalvelusta. Pukuhuoneisiin kuljetaan Bitwards-sovelluksella; rekisteröidy samalla sähköpostiosoitteella.","Kausimaksu on sitova eikä maksua palauteta."])||
       sauna?.available!==false||sauna.source?.url!==venue||sauna.source?.checkedAt!=="2027-01-01T23:46:04.256Z"||sauna.validTo!=="2027-04-30"||
       section.visit?.notes?.filter(n=>n===old).length!==1)return false;
    section.visit.notes=section.visit.notes.map(n=>n===old?replacement:n);return true;
  }
  if(entry.katariinaPoolScope&&recordKatariinaPoolScope(section,entry,checkedAt))changed=true;
  if(entry.matinkylaPoolScope139&&recordMatinkylaPoolScope139(section,entry,checkedAt))changed=true;

  // Current ordinary Kaihu floating facility: one independently confirmed
  // constructed heated outdoor basin. Its nominal owner-published 28 C
  // is not the temperature of the adjacent natural lake or avanto.
  // Exact complete owner physical inventory; retain any independently recorded
  // geometry/temperature, and never invent individual pavilion names.
  // One owner-confirmed physical terrace basin with seasonal hot/cold
  // switch. Retain the natural 25m course and its original proof; no
  // temperature range or duplicate summer/winter pool is created.
  if(entry.tykkimaenTerracePool139){
    const prior={name:"Käyrälammen luonnonveden 25 m uintirata (ympärivuotinen; uintiolosuhteet varmistettava)",kind:"lap",swimLength:25,restricted:true};
    if(entry.tykkimaenTerracePool139!==true||entry.sectionId!=="fi-tykkimaen-sauna-kouvola"||
       section.id!==entry.sectionId||section.name!=="Tykkimäen Sauna"||section.website!=="https://tykkimaensauna.fi/"||
       section.address!=="Kuumakuja 10, 45200 Kouvola"||section.environment!=="mixed"||Boolean(section.reservationOnly)||
       section.poolCount!==undefined||section.pools?.length!==1||!isDeepStrictEqual(section.pools[0],prior)||
       !isDeepStrictEqual(section.sources.poolMeasurements,{url:"https://tykkimaensauna.fi/saunanpalvelut/saunaan-uimaan/",checkedAt:"2027-01-01T04:05:59.537Z"})||
       entry.url!=="https://tykkimaensauna.fi/saunanpalvelut/saunaan-uimaan/"||entry.checkedAt!=="2027-01-02T04:36:34.765Z"||
       entry.digest!=="b089c2b247746b2706c20d1a79aa17cacffdeba05413ed191f7de471521b75f0"||dateIn({checkedAt})>"2027-06-30")return false;
    section.pools.push({name:"Pulahdusallas (terassi; sama allas kesällä ja talvella)",kind:"leisure"});return true;
  }
  if(entry.tahkoFiveBasins139){
    if(entry.tahkoFiveBasins139!==true||entry.sectionId!=="fi-metsakylpyla-lahde-tahko"||
        section.id!==entry.sectionId||section.name!=="Metsäkylpylä Lähde"||
        section.website!=="https://www.panoramahotel.fi/metsakylpyla/"||
        section.address!=="Tahkomäentie 335, 73310 Nilsiä"||section.environment!=="outdoor"||
        section.reservationOnly!==true||section.poolCount!==undefined||section.pools?.length!==0||section.sources.poolMeasurements||
        entry.url!=="https://www.panoramahotel.fi/metsakylpyla/"||entry.checkedAt!=="2027-01-01T18:35:00.000Z"||
        entry.digest!=="1d69601806061196bf76e9090e7076b53770794694317937475c205176f1c630"||dateIn({checkedAt})>"2027-06-30")return false;
    section.pools.push({"name":"Lämminvesiallas (ulkoallas)","kind":"leisure"},{"name":"Lähdevesiallas (ulkoallas)","kind":"leisure"},{"name":"Allaspaviljongin lämpimät altaat","kind":"leisure","quantity":3});return true;
  }
  if(entry.kaihuPool131){
    if(entry.kaihuPool131!==true||entry.sectionId!=="fi-saunaravintola-kaihu-mikkeli"||
        section.id!==entry.sectionId||section.name!=="Saunaravintola Kaihu"||
        section.website!=="https://mikkelipuisto.fi/saunaravintola-kaihu/"||
        section.address!=="Pursialankatu 5, 50100 Mikkeli"||section.environment!=="mixed"||
        Boolean(section.reservationOnly)||section.poolCount!==undefined||
        entry.url!=="https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu"||
        entry.checkedAt!=="2027-01-02T00:48:28.453Z"||
        entry.digest!=="1e6a615c01001425c921a67fa2c130f70df1db0f3a9d2fe60d09446acac37315"||dateIn({checkedAt})>"2027-06-30")return false;
    const proof={url:entry.url,checkedAt:entry.checkedAt};
    const name="Vilvoitteluallas (ulkoallas)";
    if(section.pools?.length===0&&!section.sources.poolMeasurements){
      section.pools.push({name,kind:"leisure",temperature:[28,28],temperatureSource:proof});return true;
    }
    // Preserve independently supplied measurements or temperatures. This
    // exact source may only fill the genuinely missing named basin reading.
    const pool=section.pools?.length===1?section.pools[0]:null;
    if(pool?.name===name&&pool.kind==="leisure"&&(pool.quantity??1)===1&&
        pool.temperature===undefined&&!pool.temperatureSource&&pool.temperatureMinimum===undefined&&!pool.temperatureMinimumSource){
      pool.temperature=[28,28];pool.temperatureSource=proof;return true;
    }
    return false;
  }

  const physicalInventory=namedPhysicalInventoryRules[section.id];
  if(entry.namedPhysicalInventory&&physicalInventory&&entry.sectionId===section.id&&
      (section.id!=="fi-kokemaen-uimahalli"||section.name==="Kokemäen uimahalli")&&
      section.website===physicalInventory.website&&section.address===physicalInventory.address&&
      section.environment==="indoor"&&!section.reservationOnly&&section.poolCount===undefined&&
      entry.url===physicalInventory.url&&entry.digest===physicalInventory.digest&&
      isDeepStrictEqual(section.sources.poolMeasurements,physicalInventory.measurements)&&
      isDeepStrictEqual(section.pools,physicalInventory.existing)&&dateIn({checkedAt})<="2027-06-30"){
    // Only the exact Kuortane full prior layout above owns the new uniform
    // main depth. Keep independent temperature and lane proofs unchanged.
    if(section.id==="fi-kuortaneen-uintikeskus-oy"&&physicalInventory.mainDepth){
      section.pools[0].depth=structuredClone(physicalInventory.mainDepth);
      section.sources.poolMeasurements={url:entry.url,checkedAt:entry.checkedAt};
    }
    section.pools.push(...structuredClone(physicalInventory.extra));changed=true;
  }

  // Current hotel-owned spa and members-club pages explicitly list a
  // separate cold plunge alongside the existing 10m vitality pool.
  // Preserve the exact prior measured main geometry and do not infer a
  // cold-water temperature, other dimensions or whirlpool availability.
  if(entry.kampColdBasin&&entry.sectionId==="fi-kamp-spa"&&section.id===entry.sectionId&&
      section.website==="https://kampspa.com/opening-hours"&&section.address==="Pohjoisesplanadi 29, 00100 Helsinki"&&
      section.environment==="indoor"&&section.reservationOnly===true&&section.poolCount===undefined&&section.pools?.length===1&&
      entry.url==="https://kampspa.com/about"&&entry.digest==="c3e7047b72a8eb52c006217d1839119f7cb71fbb116a9f4c42d54758a4e512cd"&&
      isDeepStrictEqual(section.sources.poolMeasurements,{url:"https://kampspa.com/faq",checkedAt:"2027-01-01T02:25:58.615Z"})&&
      isDeepStrictEqual(section.pools[0],{name:"Virkistysallas",kind:"leisure",length:10,depthMaximum:1.2})){
    section.pools.push({name:"Kylmäallas",kind:"leisure"});changed=true;
  }

  // Existing named Allas seawater basin, exact prior operator geometry
  // source and completed three-basin installation. Restoring its
  // dimensions must not restore a legacy 0–22 nominal temperature range
  // as a fixed water temperature, or alter the two other basins.
  if(entry.allasSeaGeometry&&entry.sectionId==="fi-allas-pool"&&section.id===entry.sectionId&&
      section.website==="https://allaspool.fi/"&&section.address==="Katajanokanlaituri 2 A, 00160 Helsinki"&&
      entry.url==="https://www.allaspool.fi/uima-altaat/"&&entry.digest==="c98e79cb9b3f3fc67b4dafa9b52e8c0acd5f80f4ece70927adad739ef64d0ae1"&&
      section.environment==="outdoor"&&section.poolCount===undefined&&section.pools?.length===3&&
      isDeepStrictEqual(section.sources.poolMeasurements,{url:"https://www.allaspool.fi/en/pools/",checkedAt:"2026-12-12T09:55:00.000Z"})&&
      section.pools[0].name==="Lämminvesiallas"&&section.pools[0].length===25&&section.pools[0].kind==="lap"&&
      section.pools[2].name==="Lastenallas"&&section.pools[2].length===17&&section.pools[2].kind==="leisure"){
    const sea=section.pools[1];
    if(sea.name==="Merivesiallas"&&sea.kind==="leisure"&&(sea.length===undefined||sea.length===11)&&
        !sea.quantity&&sea.depth===undefined&&sea.depthMaximum===undefined&&sea.depthApproximate===undefined&&sea.swimLength===undefined){
      sea.length=11;sea.depth=[1.8,1.8];section.sources.poolMeasurements={url:entry.url,checkedAt:entry.checkedAt};changed=true;
    }
  }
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
  // The already-reviewed 30 October EKVAS article explicitly reports the
  // broken swimming pier. Replace only the exact old, unsourced pier copy;
  // retain separately sourced notices or later notes and keep the already
  // independently collected sauna hours/admission intact.
  const oldMuukonsaariPierVisit="Muukonsaaren (Lappeenranta/Joutseno) puulämmitteinen sauna, tilaa hyvin kymmenelle; saunanlaiturilta pääsee uimaan Saimaaseen. Vain vuokrauksella.";
  if(entry.correctMuukonsaariPierVisit&&entry.sectionId===section.id&&section.id==="fi-muukonsaaren-sauna-lappeenranta"&&
      section.website==="https://ekvas.fi/saunat/"&&section.address==="Muukonsaari, Lappeenranta"&&
      section.environment==="indoor"&&section.reservationOnly===true&&!section.sources.visit&&
      section.sources.facts?.url===section.website&&section.sources.facts.checkedAt==="2026-12-12T00:00:00.000Z"&&
      entry.url==="https://ekvas.fi/2026/10/30/muukonsaaren-lossi-otettu-talveksi-pois-kaytosta/"&&
      entry.checkedAt==="2027-01-01T14:59:07.390Z"&&section.visit?.notes?.includes(oldMuukonsaariPierVisit)){
    const note="Muukonsaaren puulämmitteinen vuokrasauna, tilaa hyvin kymmenelle. EKVAS ilmoitti 30.10.2026 lossin poistetuksi talveksi käytöstä ja saunan sekä mökkien seuraavan vuokrauskauden alkavan suunnitellusti toukokuussa 2027. Saunan uintilaituri rikkoutui kesällä 2026; tavoitteena on saada se käyttökuntoon kesäkaudelle 2027. Korjauksen valmistumista, turvallista veteenmenoa tai tarkkaa avauspäivää ei ole vahvistettu. Tarkista tilanne ylläpitäjältä ennen käyntiä.";
    section.visit.notes=section.visit.notes.map(n=>n===oldMuukonsaariPierVisit?note:n);
    if(!section.visit.links.some(l=>l.url===entry.url))section.visit.links.push({title:"EKVAS: saaren talvikausi ja uintilaiturin kunnostus",url:entry.url});
    // The visit can contain independent notes; do not give all of them
    // this article's date. The exact corrected note has its own source link.
    changed=true;
  }
  const replaceNote = (entry.priorNote && section.visit?.notes?.length === 1 &&
    section.visit.notes[0] === entry.priorNote) || (entry.priorNotes && isDeepStrictEqual(section.visit?.notes, entry.priorNotes));
  if(recordFiCulturalCashierRecovery(section,entry,source)){changed=true;}
  else if (entry.note && (replaceNote || !section.visit?.notes?.length) && !section.sources.visit) {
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
  if (entry.outdoorInventory && appendOutdoorInventory(section,entry,checkedAt)) changed=true;
  if ((entry.completeCoolInventory||entry.basinInventoryOnly) && appendCoolInventoryBasins(section,entry,source,checkedAt)) changed=true;
  for (const [key, available] of Object.entries(entry.basinInventoryOnly ? {} : entry.amenities ?? {})) {
    const prior = section.amenities[key];
    const scoped157Source=entry.scoped157Source===true&&matchesFi157Source(section,entry,key,available);
    if(entry.scoped157Source&&!scoped157Source)continue;
    const scoped163Source=entry.scoped163Source===true&&matchesFi163Source(section,entry,key,available);
    if(entry.scoped163Source&&!scoped163Source)continue;
    const scoped162Source=entry.scoped162Source===true&&matchesFi162Source(section,entry,key,available);
    if(entry.scoped162Source&&!scoped162Source)continue;
    const scoped161Source=entry.scoped161Source===true&&matchesFi161Source(section,entry,key,available);
    if(entry.scoped161Source&&!scoped161Source)continue;
    const scoped160Source=entry.scoped160Source===true&&matchesFi160Source(section,entry,key,available);
    if(entry.scoped160Source&&!scoped160Source)continue;
    const scoped159Source=entry.scoped159Source===true&&matchesFi159Source(section,entry,key,available);
    if(entry.scoped159Source&&!scoped159Source)continue;
    const scoped158Source=entry.scoped158Source===true&&matchesFi158Source(section,entry,key,available);
    if(entry.scoped158Source&&!scoped158Source)continue;
    const scoped154Source=entry.scoped154Source===true&&matchesFi154Source(section,entry,key,available);
    if(entry.scoped154Source&&!scoped154Source)continue;
    const scoped153Source=entry.scoped153Source===true&&matchesFi153Source(section,entry,key,available);
    if(entry.scoped153Source&&!scoped153Source)continue;
    const scoped152Source=entry.scoped152Source===true&&matchesFi152Source(section,entry,key,available);
    if(entry.scoped152Source&&!scoped152Source)continue;
    const scoped151Source=entry.scoped151Source===true&&matchesFi151Source(section,entry,key,available);
    if(entry.scoped151Source&&!scoped151Source)continue;
    const scoped150Source=entry.scoped150Source===true&&matchesFi150Source(section,entry,key,available);
    if(entry.scoped150Source&&!scoped150Source)continue;
    const scoped149Second=entry.scoped149Second===true&&matchesFi149Second(section,entry,key,available);
    if(entry.scoped149Second&&!scoped149Second)continue;
    const note = entry.amenityNotes?.[key];
    const guidance = key === "classes" ? entry.classGuidance : note;
    // A named dated course/event is not a permanent amenity. It may add
    // a bound only to its own exact reviewed section and never extend that
    // bound on rechecks or overwrite an independently established activity.
    const kemiExistingBubble = entry.url === "https://www.kemi.fi/tiedotteet/kemin-uuden-uimahallin-hankesuunnittelu-valmistui/" &&
      section.id === "fi-kemin-uimahalli" && key === "hotTub";
    const siilasPhysicalSauna = entry.url === "https://lappi.metsastajaliitto.fi/kilpailut/hirvenhiihdon-sm-kilpailut-2026/kilpailuohjeet" &&
      entry.digest==="98e5de2d19542fedb6619b61f13c2747462120ecce27deedfd7e7e2cc8e09fbe" &&
      section.id==="fi-siilashallin-uimahalli" && key==="sauna" && section.environment==="indoor" &&
      section.address==="Siilastie 20, 99600 SODANKYLÄ" &&
      section.website==="https://www.sodankyla.fi/vapaa-aika-ja-hyvinvointi/liikunta/sisaliikuntapaikat/";

    const vahajarviSeasonalTower = entry.url==="https://maaseutu.fi/tarina/sukellus-syviin-vesiin-toi-vahajarven-rantasaunan-hyppytornin-takaisin/"&&
      entry.digest==="aa72930eced68c2a68645bf74232119fa755fc6d795af98cd5fbd8870a2a273d"&&
      section.id==="fi-vahajarven-rantasauna-eura"&&key==="divingTower"&&section.environment==="mixed"&&
      section.address==="Äimäröntie 66, Honkilahti"&&section.website==="https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/";
    const vartiokylaSeasonalSauna = key==="sauna" && section.id==="fi-vartiokylan-talviuintipaikka-helsinki" &&
      section.environment==="outdoor" && !section.reservationOnly && section.address==="Varjakanvalkama 21 A, 00950 Helsinki" &&
      section.website==="https://www.vrvk.fi/talviuinti-2024-2025" &&
      entry.url==="https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/talviuintipaikat" &&
      entry.digest==="09ea80490cadb24b26b9f2ac300e6d9c6259b679189fd107ff480deb92332844";
    const stGeorgeAccessibleRoute = key === "accessible" && section.id === "fi-st-george-care" &&
      section.environment === "indoor" && section.reservationOnly === true &&
      section.address === "Lönnrotinkatu 4, 00120 Helsinki" &&
      section.website === "https://www.stgeorgehelsinki.com/care/spa-and-gym" &&
      entry.url === "https://www.stgeorgehelsinki.com/hotel/accessibility" &&
      entry.checkedAt === "2027-01-01T16:13:09.347Z" &&
      entry.digest === "2f5cfbd887dcce1a3842d37d34c29c3850a42e3b43f8fc77be39903aea69839d";
    const vasatokkaAccessibleRoute = key==="accessible" && section.id==="fi-vasatokan-avantosauna-inari" &&
      section.name==="Vasatokan avantosauna" && section.environment==="mixed" && section.reservationOnly===true &&
      section.address==="Angelintie 696, 99870 Inari" && section.pools?.length===0 &&
      section.website==="https://vasatokka.fi/ajankohtaista/vasatokan-avanto-ja-sauna/" &&
      entry.url==="https://vasatokka.fi/esteettomat-palvelut/" &&
      entry.checkedAt==="2027-01-01T17:35:02.232Z" &&
      entry.digest==="e1ad1f69f65834fdcdff97cd4d83800cb21a0b19faf2b9050e716c79edcd02b1";
    const aaltoOutdoorRest = key==="relaxArea" && section.id==="fi-pihlajasaaren-aalto-sauna-helsinki" &&
      section.name==="Aalto-sauna (Pihlajasaari)" && section.environment==="indoor" && section.reservationOnly===true &&
      section.address==="Itäinen Pihlajasaari, Helsinki" && section.pools?.length===0 &&
      section.website==="https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari" &&
      entry.url==="https://woodprogram.fi/portfolios/koe-sauna-2/" &&
      entry.digest==="72357d7d6088d131b70e6cd5f79d6bdf7f473ad60ee8ad27419139a10a7c97e2" && Boolean(note) && available===true;
    const apparaOutdoorRest = key==="relaxArea" && section.id==="fi-apparan-rantasauna-hameenlinna" &&
      section.name==="Apparan rantasauna" && section.environment==="mixed" && section.reservationOnly===true &&
      section.address==="Olympiakatu 18-20, 13130 Hämeenlinna" && section.pools?.length===0 &&
      section.website==="https://www.appara.fi/ahveniston-rantasauna" &&
      entry.url==="https://www.ahvenisto.fi/fi/uutisarkisto/191-laituriremontti-on-valmis-uskallatko-tulla-koeuinnille" &&
      entry.digest==="76d1ce366ae62a173e644f520ef7586a996c5002858d0de070f99a6f52cb527a" && Boolean(note) && available===true;
    // Exact current public cafe or outdoor seating; no transfer to private or adjacent use.
    const scoped110Positive=entry.scoped110Positive===true && [
      ["fi-zoolandian-savusauna-lieto","Zoolandian savusauna ja lankkusauna","https://zoolandia.fi/savusauna/","Eläintarhantie 51, 21360 Lieto as.","mixed",false,"https://zoolandia.fi/","d1ec543ad580cddf93960950f1f6ad977889bc7f693707fb3b526e6c91d6b273","2027-03-25",["cafe"],[]],
      ["fi-villa-vihta-ikaalinen","Villa Vihta","https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot",null,"indoor",false,"https://www.saunafestivaalit.fi/villa-vihta/villa-vihta-varustelu","adc5e4bdbecd6a796289a1a1f9022a44fc26fd5cee1f6623449c4b34a00410ea","2027-06-30",["relaxArea"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      entry.positiveProofThrough===reviewBy&&keys.includes(key)&&Boolean(note)&&available===true&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped110Positive&&!scoped110Positive)continue;
    // Exact current public cafe or outdoor seating; no transfer to private or adjacent use.
    const scoped111Positive=entry.scoped111Positive===true && [
      ["fi-saunaravintola-flou-tampere","Saunaravintola FLOU","https://www.flousauna.fi/sauna/","Jalkasaarentie 7, 33230 Tampere","indoor",false,"https://www.flousauna.fi/","b4af02d171afdec54befc9615703afc0ad4e477935bb3f0465d0ae510eedec3a","2027-06-30",["relaxArea"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      entry.positiveProofThrough===reviewBy&&keys.includes(key)&&Boolean(note)&&available===true&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped111Positive&&!scoped111Positive)continue;
    // Exact current public cafe or outdoor seating; no transfer to private or adjacent use.
    const scoped114Positive=entry.scoped114Positive===true && [
      ["fi-hietasaaren-sauna-taipalsaari","Hietasaaren sauna","https://ekvas.fi/saunat/","Hietasaari, Taipalsaari","indoor",false,"https://maaseutuverkosto.fi/projects/hietasaaren-retkisataman-uudistus/","13d9b7e3111d5e07e1e62f7daa287deca6d2b35796ff404efa2477e348abadee","2027-06-30",["relaxArea"],[]],
      ["fi-tommolansalmen-sahkorantasauna-mantyharju","Tommolansalmen sähkölämmitteinen rantasauna","https://www.tommolansalmi.fi/vanha_sivusto/sauna_en.html","Kouvolantie 2216, 52700 Mäntyharju","mixed",true,"https://www.tommolansalmi.fi/palvelut/lomakeskuspalvelut/rantasauna/","2e928caad657dae871dc237de0cce1230a0039ef9ba933ba397ba8d841485e05","2027-06-30",["relaxArea"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      entry.positiveProofThrough===reviewBy&&keys.includes(key)&&Boolean(note)&&available===true&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped114Positive&&!scoped114Positive)continue;
    const scoped117Positive=entry.scoped117Positive===true && [
      ["fi-tarvolan-talviuintipaikka","Tarvolan talviuintipaikka","https://lappajarvi.fi/avantouintikausi-on-tulossa/","Länsirannantie 289, 62620 Ala-Seppä","outdoor",false,"https://tarvola.epk.fi/rantatupa/","3c89a03531a988237be35df17a574a6025416e5f62ed1e46c297e2ecca37891f","2027-04-30",["relaxArea"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      entry.positiveProofThrough===reviewBy&&keys.includes(key)&&Boolean(note)&&available===true&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped117Positive&&!scoped117Positive)continue;
    const scoped118Positive=entry.scoped118Positive===true && [
      ["fi-bodom-bar-sauna","Bodom Bar & Sauna","https://www.bodombar.com/","Merituulentie 35, 02200 Espoo","indoor",false,"https://www.visitespoo.fi/en/visitor/see-do/activities/3-unique-sauna-experiences-espoo","bd9242078e33a9a4a9e579b0949f82c14b634d21307c3ba87d57592f1958b895","2027-06-30",["relaxArea"],[]],
      ["fi-kavalton-tilan-savusauna-kaarina","Kavalton tilan savusauna ja avanto","https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/","Saapumisreitin piste: Kavaltontie 11, 21500 Piikkiö (savusauna noin 700 m eteenpäin)","mixed",true,"https://www.kavaltontila.com/savusauna/","c8953453ca365f2f0a090e22481768731e812388911a8e547d37ec301daa3260","2027-03-16",["relaxArea"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      entry.positiveProofThrough===reviewBy&&keys.includes(key)&&Boolean(note)&&available===true&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped118Positive&&!scoped118Positive)continue;
    const scoped122MonninkylaPositive=entry.scoped122MonninkylaPositive===true && [
      ["fi-monninkylan-maauimala","Monninkylän maauimala","https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/maauimala/","Helkamäentie 32, 07230 Monninkylä","outdoor",false,"https://askola.fi/visitaskola/luontoon/uimaan/","1c4cb7699b596a4533def4b9a9588398dab6843595042df350b927e24046ad83","2027-06-30",["cafe"],[["Pääallas","lap",1],["Lastenallas","leisure",1]]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      entry.positiveProofThrough===reviewBy&&keys.includes(key)&&Boolean(note)&&available===true&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped122MonninkylaPositive&&!scoped122MonninkylaPositive)continue;
    const scoped125Positive=entry.scoped125Positive===true && [
      ["fi-tuusniemen-uimalan-avantosauna","Tuusniemen uimalan avantosauna","https://www.tuusniemi.fi/avantouinnit-alkavat/","Anaskintie 38, 71200 Tuusniemi","mixed",false,"https://www.tuusniemi.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimapaikat/","1164e1ca54e404320b951b7ce0e2fe01837f6e0e25ed2f949a8d66dfc6a5258e","2027-06-30",["divingTower"],[]],
      ["fi-apian-sauna-valkeakoski","Apian sauna","https://apianavantouimarit.fi/","Saunapolku 7 / Urheilukatu 20, Valkeakoski","indoor",false,"https://www.valkeakoski.fi/kulttuuri-ja-vapaa-aika/liikunta/ulkoilu-ja-veneily/uimarannat/","c8d741e358c0b36f03e949d255a8160e93aa4f0a5380d51431a362f2b5a96128","2027-06-30",["divingTower"],[]],
      ["fi-kuusjoen-sauna-salo","Kuusjoen sauna","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Järvitie 91, Kuusjoki","indoor",false,"https://www.suomi.fi/palvelut/palvelupiste/nummijarven-uimaranta-salon-kaupunki/328d246c-ce12-40a1-bb1d-04ec59270c5a","78a0dad1c6a83173dff91e822d7af05c0d88a83f764b71d5420b791624fc22c6","2027-06-30",["cafe"],[]],
      ["fi-niihaman-sauna-tampere","Niihaman sauna","https://www.niihamanulkoilumaja.fi/sauna/",null,"indoor",false,"https://www.niihamanulkoilumaja.fi/tekemista-alueella/","89006ae890bfdd468bb705569a06ce2cea2ae9850457bf13668449b3d01e1043","2027-06-30",["gym"],[]],
      ["fi-valasrannan-talviuintipaikka","Valasrannan talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Valasrannantie 363, 21900 Yläne","outdoor",false,"https://www.valasranta.fi/tilavuokraus/","27115d3409b06d04d461915b0ad73eff29dadf29a6fc8c297e17244bf90d7917","2027-04-30",["relaxArea"],[]],
      ["fi-naarjarven-talviuintipaikka-salo","Naarjärven talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Uimarannantie 245, 25540 Knaapila","mixed",false,"https://www.suomi.fi/palvelut/palvelupiste/naarjarven-uimaranta-salon-kaupunki/cffbe8ca-6522-4140-b5b4-adbf153ee3bf","69066c124d34db8c02f41c60e8b688dbc4b7e789506733d4014b465eba1a2536","2027-06-30",["divingTower"],[]],
      ["fi-naarjarven-talviuintipaikka-salo","Naarjärven talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Uimarannantie 245, 25540 Knaapila","mixed",false,"https://kohteet.visitsalo.fi/wp-content/uploads/sites/5/2020/06/2026-04-07-Uimavesiprofiili-Naarjarvi.pdf","8bbf2427b8b6769be7c4c14fcc7ffce3c086b7b3443dbcd9501e0e34fd1fe5db","2027-04-30",["relaxArea"],[]],
      ["fi-harjanvatsan-talviuintipaikka-salo","Härjänvatsan talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Silvantie 2, 25390 Kiikala","mixed",false,"https://kohteet.visitsalo.fi/harjanvatsan-uimaranta/","6d93330e54a6d335cdf2a37f07d87c71fba86c37e76e12b9ffc205651ca16185","2027-06-30",["divingTower"],[]],
      ["fi-kalikan-talviuintipaikka","Kalikan talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Kalikantie 42, 21900 Yläne","outdoor",false,"https://www.poytya.fi/koe-ja-nae/matkailu/virkistysalueet-ja-mokit/","34aab1c3e9cbc21b14b39388809f7d514c06e866ae636030093102ec5a0f4fd6","2027-05-31",["relaxArea"],[]],
      ["fi-kakarlammen-talviuintipaikka","Kakarlammen talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Parravahantie 244, 32300 Mellilä","outdoor",false,"https://www.poytya.fi/koe-ja-nae/matkailu/virkistysalueet-ja-mokit/","34aab1c3e9cbc21b14b39388809f7d514c06e866ae636030093102ec5a0f4fd6","2027-05-31",["relaxArea"],[]],
      ["fi-stallorenin-avantouintipaikka-raasepori","Stallörenin avantouintipaikka","https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/","Rantapuistikko, 10600 Tammisaari","mixed",false,"https://gamlastaniekenas.fi/sv/seochupplev/badstrander/","399a1b98a398840ff7119f25bd0ea24134f4523f58bf256d5f76f16585abff40","2027-06-30",["divingTower"],[]],
      ["fi-kivirannan-sauna-punkalaidun","Kivirannan sauna","https://www.suomi.fi/palvelut/palvelupiste/uimarannat-punkalaitumen-kunta/02aa5d1d-8c2b-49e0-b4d9-444b8d88f73a","Itäinen Rantatie 24, 31900 Punkalaidun","mixed",false,"https://www.punkalaidun.fi/sivu.tmpl?sivu_id=10127","d0bfd4d63f4856a01482ff37e9a0b71eff4bf268f439d176c7314953bbc7c014","2027-05-31",["cafe"],[]],
      ["fi-lenkkisauna-asikkala","Lenkkisauna","https://asikkala.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat2/","Asikkalantie 14, 17200 Vääksy","indoor",false,"https://asikkala.fi/wp-content/uploads/2026/08/Terveysliikuntaryhmat-2026-2027.pdf","8d16efc2590cf00b94f8169529d9071d87a0c056cc050693aa819a1b5f8445fc","2027-04-30",["classes"],[]],
      ["fi-liinalammin-talviuintipaikka-janakkala","Liinalammin talviuintipaikka","https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/","Liinalammintie 3, 14200 Turenki","outdoor",false,"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat-ja-paikat/","b0cd634fdb6814a7eb7ddc272f157e5c7c409c5422f7090e5333382e670fd33a","2027-06-30",["divingTower"],[]],
      ["fi-lempoisten-uimala-ja-avanto-lempaala","Lempoisten uimala ja avanto","https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/lempoisten-uimala-ja-avanto/","Nokkatie 5 A, 37500 Lempäälä","mixed",true,"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/uimarannat/","189473a7ebfa4ec079b0c086cfbff8a2b4623f5472138ab9b835270614fa6213","2027-06-30",["accessible"],[]],
      ["fi-puuhamaan-vesipuisto","Puuhamaan vesipuisto","https://www.puuhamaa.fi/","Vähikkäläntie 11, 12400 Tervakoski","outdoor",false,"https://www.janakkala.fi/vapaa-aika-ja-matkailu/matkailu/nae-ja-koe/","a4d810886118b064eefc569be5ae7d916f8a50913f4734817c0f2ed28bde7a08","2027-06-30",["relaxArea"],[]],
      ["fi-visulahden-vesipuisto","Visulahden vesipuisto","https://www.visulahti.fi/","Visulahdentie 1, 50180 Mikkeli","outdoor",false,"https://www.visitmikkeli.fi/teema/uimarannat-uimahallit-ja-vesipuisto","d793d67eaf423f78971018d278f6c487061220c7d5ba152ef0776426db265a5b","2027-06-30",["relaxArea"],[["Vesipuiston altaat (säästä riippuen)","leisure",1]]],
      ["fi-lainesauna","Lainesauna","https://www.lainesauna.fi/","Nissiläntie 21, 90650 Oulu","indoor",false,"https://lainesauna.johku.com/","ef8ec33d7a54f81a88686cd60ef398e6a5f83d96b502836c3fbc71e819904453","2027-04-30",["classes"],[]],
      ["fi-vahajarven-rantasauna-eura","Vähäjärven rantasauna","https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/","Äimäröntie 66, Honkilahti","mixed",false,"https://www.honkilahdenvesat.com/vahajarvenrantasauna","d359009ab9a4dac6f96feac5c0bf01561183ba52ca399d39067ce1d6f3db703b","2027-06-30",["cafe"],[]],
      ["fi-leppavaaran-maauimala","Leppävaaran maauimala","https://www.espoo.fi/fi/liikunta-ja-luonto","Veräjäpellonkatu 15, 02650 Espoo","outdoor",false,"https://windyday.fi/kahvilat/vaara/","1ef9af32bc10b917f5a8700052be06436deca965da4146b09ddcbe47927a4c20","2027-06-30",["cafe"],[["Pääallas","lap",1],["Monitoimiallas","leisure",1],["Kahluuallas","leisure",1]]],
      ["fi-leppavaaran-maauimala","Leppävaaran maauimala","https://www.espoo.fi/fi/liikunta-ja-luonto","Veräjäpellonkatu 15, 02650 Espoo","outdoor",false,"https://www.rakennuslehti.fi/2016/05/espoo-sai-uuden-maauimalan-kavijoita-odotetaan-paljon/","e2fea3403516629ae5be23d49d57d9605eeb18ac00d2d997cf1a108bb3c3f5a9","2027-06-30",["relaxArea"],[["Pääallas","lap",1],["Monitoimiallas","leisure",1],["Kahluuallas","leisure",1]]],
      ["fi-verkkorannan-rantasauna-eurajoki","Verkkorannan rantasauna","https://luviantalviuimarit.fi/","Verkkorannantie 95, 29100 Luvia","indoor",false,"https://visiteurajoki.fi/wp-content/uploads/2025/01/Eurajoki-esite-2025.pdf","5f242ca88dba6e1d02000ecb963d5bd6a0a60507c0b077487a01dcee0c17daf3","2027-04-28",["relaxArea"],[]],
      ["fi-ukkohallan-saunamaailma-hyrynsalmi","Ukkohallan Saunamaailma & Spa","https://ukkohalla.fi/saunamaailma/","Ukkohallantie 20, 89400 Hyrynsalmi","mixed",false,"https://ukkohalla.fi/tapahtumat/joogaviikonloppu-tahtitaivaan-alla-ukkohallassa/","62c0d6532597410e6b7e3c1599bd70153f6e6e86116b5ac04975b542ec0ea99d","2027-04-04",["classes"],[]],
      ["fi-lempoisten-uimala-ja-avanto-lempaala","Lempoisten uimala ja avanto","https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/lempoisten-uimala-ja-avanto/","Nokkatie 5 A, 37500 Lempäälä","mixed",true,"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/tilat-ja-alueet/vuokrattavat-tilat/saunat/lempoisten-uimala/","6022c0173512a75083ee2c5525d7cb7e56a7e17fdb997ae8b11efe303ea49784","2027-06-30",["cafe"],[]],
      ["fi-apian-sauna-valkeakoski","Apian sauna","https://apianavantouimarit.fi/","Saunapolku 7 / Urheilukatu 20, Valkeakoski","indoor",false,"https://www.hagerlund.net/fi/valkeakosken-uimarannat/apian-uimaranta","be4e89eb766ce22525a5cd773597cc942ab6909f0055946a924ca03ee27be92c","2027-06-30",["cafe"],[]],
      ["fi-kaukajarven-sauna-tampere","Kaukajärven sauna","https://www.kaukajarvensauna.fi/","Kangasalantie 80, 33730 Tampere","indoor",false,"https://www.kaukajarvensauna.fi/","83049acfb57cd877856540a1c8ac52b8a9d0e299bf7ad32599cd1e5b816f9419","2027-05-31",["classes"],[]],
      ["fi-lahden-nosturi","Lahden Nosturi","https://www.ravintolanosturi.fi/nosturin-saunat-ja-kylmauinti/","Jalkarannantie 23, 15900 Lahti","mixed",false,"https://www.ravintolanosturi.fi/1509-2/","951b23ced613b1efdb7b8a0d96ca73531461d45220258f563ed7b21587a09c38","2027-06-30",["classes"],[]],
      ["fi-lapinlahden-sauna-helsinki","Lapinlahden Sauna","https://lapinlahdenlahde.fi/en/the-lahde-sauna/","Lapinlahdenpolku 8, 00180 Helsinki","indoor",false,"https://lapinlahdenlahde.fi/tapahtumat/run-to-sauna-2027-01-20/","180695f98d9904934c83c7c689f5454580af953b66ac083889f079261dec9fb5","2027-05-12",["classes"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      entry.positiveProofThrough===reviewBy&&keys.includes(key)&&Boolean(note)&&available===true&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped125Positive&&!scoped125Positive)continue;
    if(entry.scoped125Positive&&section.id==="fi-tuusniemen-uimalan-avantosauna"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[62.8065157,28.480435])||section.sources?.facts?.url!=="https://www.tuusniemi.fi/avantouinnit-alkavat/"||section.poolCount!==undefined))continue;
    if(entry.scoped125Positive&&section.id==="fi-apian-sauna-valkeakoski"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[61.26699,24.04269])||section.sources?.facts?.url!=="https://apianavantouimarit.fi/"))continue;
    if(entry.scoped125Positive&&section.id==="fi-naarjarven-talviuintipaikka-salo"&&(!isDeepStrictEqual(section.location,[60.25558667146661,23.29839385343447])||section.sources?.facts?.url!=="https://api.lipas.fi/v2/sports-sites/510770"))continue;
    if(entry.scoped125Positive&&section.id==="fi-harjanvatsan-talviuintipaikka-salo"&&(!isDeepStrictEqual(section.location,[60.432344978127496,23.59474302773553])||section.sources?.facts?.url!=="https://api.lipas.fi/v2/sports-sites/510764"))continue;
    if(entry.scoped125Positive&&section.id==="fi-stallorenin-avantouintipaikka-raasepori"&&(!isDeepStrictEqual(section.location,[59.976865087013685,23.429335401313303])||section.sources?.facts?.url!=="https://api.lipas.fi/v2/sports-sites/513284"))continue;
    // This exact scheduled spring class proof must not answer before its first programme date.
    if(entry.scoped125Positive && section.id === "fi-lenkkisauna-asikkala" &&
      (entry.courseValidFrom !== "2027-01-11" || dateIn({checkedAt}) < entry.courseValidFrom))continue;
    if (entry.positiveProofThrough !== undefined && (entry.courseValidTo !== undefined ||
        entry.negativeProofThrough !== undefined ||
        !(scoped163Source || scoped162Source || scoped161Source || scoped160Source || scoped159Source || scoped158Source || scoped157Source || scoped154Source || scoped153Source || scoped152Source || scoped151Source || scoped150Source || scoped149Second || scoped125Positive || scoped122MonninkylaPositive || scoped118Positive || scoped117Positive || scoped114Positive || scoped111Positive || scoped110Positive || kemiExistingBubble && entry.positiveProofThrough === "2027-04-30" ||
          siilasPhysicalSauna && entry.positiveProofThrough === "2027-03-31" ||
          vahajarviSeasonalTower && entry.positiveProofThrough === "2027-06-30" ||
          vartiokylaSeasonalSauna && entry.positiveProofThrough === "2027-04-30" ||
          aaltoOutdoorRest && entry.positiveProofThrough === "2027-06-30" ||
          apparaOutdoorRest && entry.positiveProofThrough === "2027-06-30" ||
          stGeorgeAccessibleRoute && entry.positiveProofThrough === "2027-06-30" ||
          vasatokkaAccessibleRoute && entry.positiveProofThrough === "2027-06-30"))) continue;
    const courseEnd = entry.courseValidTo ?? entry.positiveProofThrough;
    // A negative proof horizon is a review-by date, not an asserted change
    // date. Retain the source timestamp for a dated baby-swim pause and the
    // individually reviewed existing pool configurations and the
    // exact current Mustikkamaa winter-swim offer. Expired
    // evidence becomes unknown; unchanged historical evidence cannot renew it.
    const negativeEnd = entry.negativeProofThrough;
    const solbackaPoolLadder = entry.adaptedAccessPair === "fi-solbackan-uima-allas" &&
      entry.url === "https://www.sipoo.fi/fi/vapaa-aika-ja-nuoret/liikunta/ohjatut-liikuntaryhmat/" &&
      entry.digest === "9651b7ceb4708d88e136229a367334321a196ff20d4a617015594548194426ef" &&
      section.id === "fi-solbackan-uima-allas" && key === "accessible" &&
      section.website === "https://www.solbacka.fi/" && section.address === "Massbyntie 101, 01150 Söderkulla" &&
      section.environment === "indoor" && section.reservationOnly === true && negativeEnd === "2027-04-02";
    const espooCouncil = entry.url === "https://espoo.oncloudos.com/cgi/DREQUEST.PHP?id=20261606-3&page=meetingitem";
    const espooConfiguration = espooCouncil &&
      (key === "divingTower" && ["fi-espoonlahden-uimahalli", "fi-matinkylan-uimahalli"].includes(section.id) ||
        ["hotTub","babysim"].includes(key) && section.id === "fi-espoonlahden-uimahalli");
    const scoped105Amenity = entry.scoped105Amenity===true && !section.reservationOnly && [
      ["fi-toivakan-avantouintipaikka","https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/","Toivakantie 62, 41660 Toivakka","outdoor","https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/","9a2219fef5e556b771d1a19b4b207670d3a7436ac5dccc68f0a84a7f17b9d95b","2027-04-30",["sauna","gym","hotTub"]],
      ["fi-lamminjarven-talviuintipaikka-kirkkonummi","https://www.suomi.fi/palvelut/avantouintipaikat-kirkkonummen-kunta/98bf6bd8-3ef4-4334-9789-4e35d36ca1c7","Hyvänmielentie 9, 02880 Veikkola","mixed","https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","2027-04-30",["gym"]],
      ["fi-aurinkolahden-talviuintipaikka-helsinki","https://aurinkolahti.fi/talviuinti","Lohikallionranta 31, 00990 Helsinki","outdoor","https://aurinkolahti.fi/","fe146a38a783fdb5743f4885c227adfcde41c91eb50ae5f5c9b4d300c92169a5","2027-01-07",["sauna"]],
      ["fi-liinalammin-talviuintipaikka-janakkala","https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/","Liinalammintie 3, 14200 Turenki","outdoor","https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/","5a56c66b6c3c6a7aa2af78ac4a54fd9ed188acff6c24549a388d87ef49c3748e","2027-05-23",["sauna","gym"]],
      ["fi-pyhajarven-uimahalli","https://api.lipas.fi/v1/sports-places/505946","Tunturitie 2, 86800 Pyhäsalmi","indoor","https://www.pyhajarvi.fi/fi/ohjattu-liikunta","9a6f579a63adb1f1d7bc409c5422cb938df2263a31828a3efeb7d32fc82212cc","2027-01-31",["babysim"]],
      ["fi-paanu-relax-spa","https://harmankylpyla.fi/paanu/","Vaasantie 22, 62375 Ylihärmä","indoor","https://harmankylpyla.fi/ukk-paanu-relax-spa/","c06c03f95fa4a2f6350b994c1711f4f81a21d057e8e4be9178f417289e334a80","2027-06-30",["gym"]],
      ["fi-tampereen-maauimala","https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala","Joukahaisenkatu 7 B, 33540","outdoor","https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala","b723ecab720fe8ed11af196e59ef83a22fc3651a22628a60eb3f1b43dbac4358","2027-06-30",["gym"]],
      ["fi-porin-maauimala","https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/","Metsämiehenkatu 8, 28500 Pori","outdoor","https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/","93de62c64e60f6a29b5e0995c11e5ba662b387fd69a2e17e1b1dfde7c810127d","2027-06-30",["gym"]],
      ["fi-ahveniston-maauimala","https://api.lipas.fi/v1/sports-places/515409","Olympiakatu 18-20, 13130 Hämeenlinna","outdoor","https://www.appara.fi/ahveniston-maauimala","dc15ddd403f212f0b5cd414834ea8c525f07d8466044442236956d962a6781ce","2027-06-30",["gym"]],
      ["fi-koivusaaren-maauimala-kouvola","https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/","Suolasenkoskentie 18, 46800 Myllykoski","outdoor","https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/","c514f772380f6e4337365063c72f0641a096f08b6124f8ddc98a3589e27a22aa","2027-06-30",["sauna","gym","hotTub","divingTower"]],
      ["fi-storsvikin-talviuintipaikka","https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/","Kotilahden satama, 02580 Siuntio","outdoor","https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/","378ade04a27c672551b7da1f7a2d74a3b6b49d75562733ad7d1901d813aa5bf9","2027-03-31",["sauna","gym"]],
      ["fi-syvajarven-talviuintipaikka-kirkkonummi","https://www.suomi.fi/palvelut/palvelupiste/syvajarven-uimaranta-ja-talviuintipaikka-kirkkonummen-kunta/d29f28cc-6a38-407a-a0c1-bec729a87091","Upinniementie 238, 02400 Kirkkonummi","mixed","https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","2027-04-30",["sauna","gym"]],
      ["fi-hietamaan-talviuintipaikka","https://www.siikajoki.fi/talviuinti","Hietamaantie 96, 92400 Ruukki","outdoor","https://www.siikajoki.fi/talviuinti","b56b1331b96fa7b970c07fa969c404a61758364c4e99d389a313f19a783051f8","2027-04-30",["sauna","gym"]],
    ].some(([id,website,address,environment,url,digest,reviewBy,keys])=>
      section.id===id&&section.website===website&&section.address===address&&section.environment===environment&&
      entry.sectionId===id&&entry.url===url&&entry.digest===digest&&negativeEnd===reviewBy&&keys.includes(key)&&
      Boolean(note)&&available===false&&
      (id!=="fi-koivusaaren-maauimala-kouvola"||!["hotTub","divingTower"].includes(key)||section.pools?.length===1&&section.pools[0].name==="Pääallas"&&section.pools[0].length===33));
    if(entry.scoped105Amenity&&!scoped105Amenity)continue;
    // Current individually reviewed ordinary visitor scope. The dated proof
    // remains finite; never infer negatives from a generic sauna or its label.
    // Reservation-mode and physical inventory changes require fresh review.
    const scoped106Amenity=entry.scoped106Amenity===true && section.pools?.length===0 && [
      ["fi-kotiharjun-sauna-helsinki","https://www.kotiharjunsauna.fi/","Harjutorinkatu 1, 00500 Helsinki","indoor",false,"https://paatokset.hel.fi/fi/asia/hel-2022-013628/b6ad661b-c570-4112-a141-7584aa87a9bf","3e7c21a10af2a6dfaeb1362c31450acb1a8d4e694dc5a2ae586a42db2fa58c32","2027-06-30",["gym","hotTub"]],
      ["fi-rajaportin-sauna-tampere","https://www.rajaportinsauna.fi/sauna.html","Pispalan valtatie 9, 33250 Tampere","indoor",false,"https://www.sttinfo.fi/tiedote/70069161/pirkanmaan-ely-keskus-maaraa-rajaportin-saunan-rakennukset-suojeltavaksi?lang=fi&publisherId=69817881","de93c6a2c51b01d3a22304f4ad30dcb2d4bdc1e75f364ef97436509f5d7014fe","2027-06-30",["gym","hotTub"]],
      ["fi-kulttuurisauna-helsinki","https://kulttuurisauna.fi/","Hakaniemenranta 17, 00530 Helsinki","indoor",false,"https://openhousehelsinki.fi/portfolio/kulttuurisauna/","372db9a843a1d5d8b4e352b0c32a59cf83cb66564f77d8a52769f187f4a8a1d6","2027-06-30",["gym","hotTub"]],
      ["fi-loyly-helsinki","https://www.loylyhelsinki.fi/yleinensauna","Hernesaarenranta 4, 00150 Helsinki","indoor",false,"https://tpr.hel.fi/TPRalusta/notification/info/2541/","600600bd87301abb4773f46c6ceb1f1dd53db71c5b13c7d188573fe838270e78","2027-06-30",["gym"]],
      ["fi-lonnan-sauna","https://www.lonna.fi/saaren-palvelut/sauna/","Lonnan saari, Helsinki","indoor",false,"https://oopeaa.com/portfolio/lonna-sauna/","649cdc5e3e0a941c1a6a54c70fa1eca100c2c58b87329da5a8607845e9d72ee6","2027-04-30",["gym","hotTub"]],
      ["fi-lonnan-sauna","https://www.lonna.fi/saaren-palvelut/sauna/","Lonnan saari, Helsinki","indoor",true,"https://oopeaa.com/portfolio/lonna-sauna/","649cdc5e3e0a941c1a6a54c70fa1eca100c2c58b87329da5a8607845e9d72ee6","2027-04-30",["gym","hotTub"]],
      ["fi-harjanvatsan-talviuintipaikka-salo","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Silvantie 2, 25390 Kiikala","mixed",false,"https://kohteet.visitsalo.fi/harjanvatsan-uimaranta/","39837242174153a19db9936df5559301435f98b5b013315ba1dcbd9c409e3169","2027-04-30",["gym"]],
      ["fi-marynummen-talviuintipaikka-salo","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Hirvitie 92, 25250 Märynummi","mixed",false,"https://kohteet.visitsalo.fi/marynummen-uimaranta/","bee49d9d4148e093f5cbd854568a08d3150ebad6f6af9bd7809d317fcd54be2e","2027-04-30",["gym"]],
      ["fi-naarjarven-talviuintipaikka-salo","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Uimarannantie 245, 25540 Knaapila","mixed",false,"https://kohteet.visitsalo.fi/naarjarven-uimaranta/","4a08ff20ebbc27a03d0a60f49254fb41e9f468506475f59649cd41366db0b33e","2027-04-30",["gym"]],
      ["fi-niksaaren-talviuintipaikka-salo","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Niksaarentie 340, 25640 Förby","mixed",false,"https://tiiranta.fi/sauna/","91f4c938f227244babd4d7a9f55f2a853debff4d84c98ab9e3960d08ba46173f","2027-04-30",["gym"]],
      ["fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Varvontie 478, Pertteli","indoor",false,"https://salo.fi/avantoralli/","7325cf4395dfb098d1ecd0f62c49309e2ec0f9438d47c289756f4fe50de27753","2027-04-30",["gym"]],
      ["fi-kiperin-talviuintipaikka-eura","https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/","Kiperintie 83, Eura","mixed",false,"https://eura10.oncloudos.com/cgi/DREQUEST.PHP?id=2026414-8&page=meetingitem","c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241","2027-04-30",["gym","hotTub"]],
      ["fi-hietasaaren-sauna-taipalsaari","https://ekvas.fi/saunat/","Hietasaari, Taipalsaari","indoor",false,"https://ekvas.fi/hietasaaren-retkisataman-uudistus/","17c4ce9f99aa24129f167f6f31266c04acf5ad17717d16792b56f8ef59247603","2027-06-30",["gym","hotTub"]],
      ["fi-haapasaaren-sauna-imatra","https://ekvas.fi/saunat/","Haapasaari, Imatra","indoor",true,"https://ekvas.fi/2025/05/30/haapasaaresta-yhteinen-retkikohde/","cc2117492fb02c783c7c750901e6912b61ab0800359818c5d282e833c776c9c1","2027-04-30",["gym","hotTub"]],
      ["fi-muukonsaaren-sauna-lappeenranta","https://ekvas.fi/saunat/","Muukonsaari, Lappeenranta","indoor",true,"https://ekvas.fi/saunat/","63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","2027-04-30",["gym","hotTub"]],
      ["fi-loylykontti-espoo","https://www.loylykontti.fi/fi/saunas/espoo/kivenlahti","Merivalkama 11, Espoo","indoor",true,"https://www.espoo.fi/fi/toimipisteet/loylykontti-kivenlahti","76d266e3775b563090a005b0068015351a0cad8bf048699ebed155d841518409","2027-06-30",["gym"]],
      ["fi-loylykontti-laaksolahti","https://www.loylykontti.fi/fi/saunas/espoo/laaksolahti","Lähdepurontie 1, 02720 Espoo","indoor",true,"https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/uimarannat/laaksolahden-uimaranta","446ae135d26436e2bfbf14bdcfc16702319801319ca80231c6f953fe4c66e154","2027-06-30",["gym"]],
      ["fi-loylykontti-matinkyla-espoo","https://www.loylykontti.fi/fi/saunas/espoo/matinkyla","Nokkalanpolku 3, Espoo","indoor",true,"https://www.espoo.fi/en/units/loylykontti-matinkyla","be170457272b4e7e7611c10d0e414011101f943c84bc85e56fabf23143b4eb6e","2027-06-30",["gym"]],
      ["fi-loylykontti-sornainen-helsinki","https://www.loylykontti.fi/fi/saunas/helsinki/sornainen","Sörnäisten Rantapromenadi 2, 00530 Helsinki","indoor",true,"https://paatokset.hel.fi/fi/asia/hel-2024-009870?paatos=abb2be6f-2a09-4e88-84e0-f321cdf603dd","32303781a94666e64661cb3f9dfd51d31698f39436b83a150c57c1cf25cf2fcf","2027-06-30",["gym"]],
      ["fi-loylykontti-tahko-kuopio","https://www.loylykontti.fi/fi/saunas/kuopio/tahko","Sääskiniementie 560, Kuopio","indoor",true,"https://www.tahko.com/yritys/loylykontti-tahko/","976dfe9cf0c023530359c6ded5cb13569bf72eef787296840fdfff41739a3efc","2027-06-30",["gym"]],
      ["fi-loylykontti-tuira-oulu","https://www.loylykontti.fi/en/saunas/oulu/tuira","Koskitie 58, Oulu","mixed",true,"https://www.munoulu.fi/kulttuuri/tuiran-uimarannalle-yleinen-sauna-jo-talle-talviuintikaudelle-valiaikaista-apua-loylykontista/","bdb33b7ac662db01da4e9ee198ae576f9744d5c6da774c2296bb5f3727e27fa9","2027-04-30",["gym"]],
      ["fi-lillonkarin-rantasauna-rauma","https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","Lillonkarintie 57 A, 26910 Unaja","indoor",false,"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","d8d49e78c2a9e46b0eea3bf87372ff7b5c096608e5df98b782314ae9112f9c17","2027-06-30",["gym","hotTub"]],
      ["fi-noitajarven-rantasauna-rauma","https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","Noitajärventie 80, Vermuntila","indoor",false,"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","d8d49e78c2a9e46b0eea3bf87372ff7b5c096608e5df98b782314ae9112f9c17","2027-06-30",["gym","hotTub"]],
      ["fi-pitkajarven-rantasauna-rauma","https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","Kuusmontie 13, Vasarainen","indoor",false,"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","d8d49e78c2a9e46b0eea3bf87372ff7b5c096608e5df98b782314ae9112f9c17","2027-06-30",["gym","hotTub"]],
      ["fi-kakarlammen-talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Parravahantie 244, 32300 Mellilä","outdoor",false,"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","2027-05-31",["gym","hotTub"]],
      ["fi-kalikan-talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Kalikantie 42, 21900 Yläne","outdoor",false,"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","2027-05-31",["gym","hotTub"]],
      ["fi-ruhan-sauna-taipalsaari","https://ekvas.fi/saunat/","Ruha, Taipalsaari","indoor",false,"https://maaseutuverkosto.fi/projects/satamon-ja-ruhan-retkisatamat-uuteen-kuosiin/","6c1b9b1c77581a13cda31aede6ad9fee284dc2a2d69d87a25448b0fe74c82737","2027-04-30",["gym","hotTub"]],
    ].some(([id,website,address,environment,reservationOnly,url,digest,reviewBy,keys])=>
      section.id===id&&section.website===website&&section.address===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false);
    if(entry.scoped106Amenity&&!scoped106Amenity)continue;
    // Current independent visitor-room evidence, with explicit physical
    // scope and bounded review horizon. Recorded built basins are not
    // themselves evidence of a gym; preserve exact reviewed shape.
    const scoped107Amenity=entry.scoped107Amenity===true && [
      ["fi-kaukajarven-sauna-tampere","https://www.kaukajarvensauna.fi/","Kangasalantie 80, 33730 Tampere","indoor",false,"https://sauna.fi/wp-content/uploads/2025/03/Sauna-lehti_1-2025_VERKKOON.pdf","c5d72f223cdd41210490c3686f153a35876a12d6dc3b9e906858119fcc94eb56","2027-06-30",["gym","hotTub"],[[]]],
      ["fi-suomensaaren-sauna-tampere","https://lielahdenkipina.fi/suomensaarensauna/","Suomensaarenkatu 7, 33410 Tampere","indoor",false,"https://www.tampere.fi/sites/default/files/2024-02/8987_Suomensaaren_ja_Alasenjarven_maisema-_ja_kulttuuriymparistos_2020021.pdf","f41cec9c8458f1f9e275e968cfd22f1902336b008e40cdcd2bbc567c60662e61","2027-06-30",["gym","hotTub"],[[]]],
      ["fi-rastilan-talviuintipaikka-helsinki","https://helsinginlatu.fi/talviuinti-rastilassa/","Vuoraitti 2, 00980 Helsinki","outdoor",false,"https://rastilacamping.hel.fi/saunat/sauna-2-ryhmasauna/","caa7b4bd0a0444a266dfad8110b9b073be87d14d1fe9d1dacce4958dedac5441","2027-04-30",["gym","hotTub"],[[]]],
      ["fi-hanikan-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/73337","Suvisaarentie 9, 02380 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Hanikan_uimaranta_saavutettava_0.pdf","19ca8785b3517edda29248027a2193bbded53bec41f73a12489231852a5f9cb7","2027-05-31",["gym","hotTub"],[[]]],
      ["fi-haukilahden-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/44522","Mellstenintie 6, 02170 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Haukilahden_uimaranta_saavutettava_0.pdf","1c6f61b9bc40ba63839bc85f2deefae59cd6c042c52b6a259ad6310ce05a1df7","2027-05-31",["gym","hotTub"],[[]]],
      ["fi-kallvikin-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/44510","Makasiinitie 25, 02780 Espoo","outdoor",false,"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","2027-05-31",["gym","hotTub"],[[]]],
      ["fi-klobbenin-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/44521","Soukanlahdentie 15, 02360 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Klobbenin_uimaranta_saavutettava.pdf","d4d1687892f0e3abeb266996cb721ae9437dec76a4ccc822eba6010f385776fd","2027-05-31",["gym","hotTub"],[[]]],
      ["fi-tyrskyvuoren-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/69116","Espoonlahdenranta 17, 02320 Espoo","outdoor",false,"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","2027-05-31",["gym","hotTub"],[[]]],
      ["fi-westendin-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/67840","Westendintie 4, 02160 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Westendin_uimaranta_saavutettava.pdf","ec2cbce8c71affaac902a08d8ff3f61606854bb992a8215aa7e1b314c80cdac7","2027-05-31",["gym","hotTub"],[[]]],
      ["fi-laajalahden-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/39627","Ruukinrannantie 29, 02600 Espoo","outdoor",false,"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","2027-04-30",["gym","hotTub"],[[]]],
      ["fi-laaksolahden-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/44509","Lähdepurontie 1, 02720 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Laaksolahden_uimaranta_saavutettava.pdf","dd351f985e25c06ec4a3bc19186eee21176db94deea5cbf43cd3e64fc869d340","2027-05-31",["gym","hotTub"],[[]]],
      ["fi-munkkiniemen-talviuintipaikka-helsinki","https://www.munkkiniemenavantouimarit.com/hae-j%C3%A4seneksi","Munkkiniemenranta 44, 00330 Helsinki","outdoor",false,"https://www.hel.fi/static/ymk/uimavedet/uimavesiprofiili-munkkiniemi.pdf","7932f76e46896f89bdf85b71149b71c3185cc169b08d478d06088908bcc8ba0a","2027-04-30",["gym","hotTub"],[[]]],
      ["fi-oittaan-saunat","https://www.oittaanetti.fi/","Kunnarlantie 33–39, 02740 Espoo","indoor",false,"https://www.espoo.fi/fi/hankkeet/oittaan-virkistysalue","121f0f56e7082c99c56341ec814b1a8963e1b8e8b444027f3b4d2d2ba3ad8b4d","2027-06-30",["gym"],[[]]],
      ["fi-kivenlahden-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/44545","Merivalkama 11, 02320 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Kivenlahden_uimaranta_saavutettava.pdf","2697f188effc95441aefa22bd572ece21be2c84f6be613522b3ac8c46b25b39f","2027-05-31",["gym"],[[]]],
      ["fi-matinkylan-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/44523","Koukkuniementie 1, 02230 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Matinkyl%C3%A4n_uimaranta_saavutettava.pdf","9072828a27512e8f85934bbb67b1a0db3bdd86804ead062df47e7ab578d8c4fd","2027-05-31",["gym"],[[]]],
      ["fi-oittaan-talviuintipaikka-espoo","https://www.espoo.fi/fi/toimipisteet/44524","Kunnarlantie 33-39, 02740 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Oittaan_uimaranta_saavutettava.pdf","7ec0d5eb4fd3f0dce4194ab9a90728b8f8382fe146fdb54a859e27f5458baa60","2027-05-31",["gym"],[[]]],
      ["fi-kiulu-rantasauna-vihti","https://www.otalampi.fi/kiulu-rantasauna/","Rantatie 14, Otalampi","indoor",false,"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/","2405ee66d967d3f5859eaa782a59d0116573998a8b78d145fa221f56b4e8d2cf","2027-06-30",["gym","hotTub"],[[]]],
      ["fi-kiulu-rantasauna-vihti","https://www.otalampi.fi/kiulu-rantasauna/","Rantatie 14, Otalampi","indoor",true,"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/","2405ee66d967d3f5859eaa782a59d0116573998a8b78d145fa221f56b4e8d2cf","2027-06-30",["gym","hotTub"],[[]]],
      ["fi-kuopion-saana","https://www.kuopionsaana.fi/sauna-kylpyla/","Siikaranta 12, 70620 Kuopio","mixed",false,"https://honka.com/en/b2b-architects/gallery-b2b-projects/saana-of-kuopio/","c2c11ff91f7d5a71ab423d695eb62b21d775154c57aa172912d430977e7181c2","2027-06-30",["gym"],[[["Kylmävesiallas","leisure",1],["Lämminvesiallas","leisure",1]]]],
      ["fi-luoto-kuopio","https://www.luotokuopio.fi/fi/tilat-ja-palvelut","Makasiininkatu 5, 70100 Kuopio","indoor",false,"https://studiopuisto.fi/work/sauna-restaurant-luoto-2/","73c0646eb1109fbebb00b7f8956fc7678b437bd819e06f59ed904afcede6d7a3","2027-06-30",["gym","hotTub"],[[]]],
      ["fi-sataman-viilu-sauna-jyvaskyla","https://satamanviilu.fi/saunaan/","Satamakatu 10, 40100 Jyväskylä","indoor",false,"https://www.alonenoy.fi/referenssit/sataman-viilu","3e907f578867b3d7746634ac0eb4e3edc6f9caa305d2168fa038d531d7bb262e","2027-06-30",["gym"],[[],[["Järvivesiallas (Jyväsjärven vesi)","leisure",1],["Porealtaat","leisure",2]]]],
      ["fi-saunaravintola-kuuma-tampere","https://www.saunaravintolakuuma.fi/saunat/","Laukontori 21, 33100 Tampere","indoor",false,"https://www.honkatalot.fi/referenssit/projektirakentaminen/saunaravintola-kuuma/","c9c9b8136f10bf7ce219d3e14487396da43c418f5307fb8c853d91fd15919b9e","2027-06-30",["gym","hotTub"],[[]]],
      ["fi-lauteet-hameenlinna","https://lauteethameenlinna.fi/en/","Loimalahdentie 80, 13500 Hämeenlinna","indoor",true,"https://www.epressi.com/tiedotteet/kaupungit-ja-kunnat/tervaniemen-saunan-toimijaksi-on-valittu-lauteet-hameenlinna-oy.html","65b75cb247b78f611687cb955ec7b418989e01ec479886ec033a64f8cf855de6","2027-06-30",["gym","hotTub"],[[]]],
      ["fi-lempee-sauna-lempaala","https://lempeesauna.fi/sauna/","Vanha Rantatie 107, 37500 Lempäälä","mixed",false,"https://lempaala10.oncloudos.com/kokous/2025489-13-66198.PDF","e402c331d19e09832e48b7ab23d71724dee892659529007f5f1f6e4c9bb0f206","2027-06-30",["gym"],[[]]],
      ["fi-avantosauna-lauteet-siilinjarvi","https://lauteetsauna.fi/","Jokisuuntie 16, 71800 Siilinjärvi","mixed",false,"https://kalakukkory.fi/rahoitusesimerkkeja-yritykset-ja-maatilat/yrittajana-entisella-kylakoululla/","5536f62950ae476bb9db35f550bc0d0aa6c4c1d1e3246187b1fe63f579369aee","2027-06-30",["gym","hotTub"],[[]]],
    ].some(([id,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shapes])=>
      section.id===id&&section.website===website&&section.address===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&
      shapes.some(shape=>section.pools?.length===shape.length&&shape.every(([name,kind,quantity])=>
        section.pools.some(p=>p.name===name&&p.kind===kind&&(p.quantity??1)===quantity))));
    if(entry.scoped107Amenity&&!scoped107Amenity)continue;
    // Current standalone public sauna rooms or seasonal visitor offers,
    // individually verified against complete physical scope.  A null
    // stored address is accepted only for the exact Saunatemppeli record.
    const scoped108Amenity=entry.scoped108Amenity===true && [
      ["fi-jyvaskylan-saunakyla","https://saunakyla.fi/fi/talvisaunat-2026-2027/","Saunakylä, Jämsä","indoor",true,"https://saunakyla.fi/fi/kaytannon-tietoa/","fdee15825e22b7f8cdd28b6cd0fed4da3ffdc304b22727ffd643b3fb181e2e4e","2027-03-27",["gym","hotTub"]],
      ["fi-saunatemppeli-tampere","https://www.saunatemppeli.fi/",null,"indoor",false,"https://talviuimarit.fi/jurttasauna/","8396d6a61084141af1844d61a6344eca93dca6ae413dd1423a70c02860b32fc0","2027-06-30",["gym","hotTub"]],
      ["fi-sannan-sauna-helsinki","https://kaupunginosat.fi/vuosaari/sannan-sauna/","Harbonkatu 12, Helsinki","indoor",false,"https://kaupunginosat.fi/vuosaari/talviuinti/","97df2e97d89495a737a661aebd055eb15e32c6c1e9fc1ac6222a10e77a36978d","2027-04-30",["gym","hotTub"]],
      ["fi-neva-lylyn-sauna-karvia","https://karvia.fi/wp-content/uploads/2025/06/Matkailukansio.pdf","Alkkiantie 1454, 39990 Karvia","mixed",false,"https://karvia.fi/wp-content/uploads/2024/09/Neva-Lylyn-hankeselvitys.pdf","821fa8b0c18b4f4a27d212a78f0471de1673910b74bc7156ffeb197285ff5ee1","2027-06-30",["gym","hotTub"]],
      ["fi-lapinlahden-sauna-helsinki","https://lapinlahdenlahde.fi/en/the-lahde-sauna/","Lapinlahdenpolku 8, 00180 Helsinki","indoor",false,"https://www.hel.fi/static/liitteet/kaupunkiymparisto/kerrokantasi/lapinlahti/lapinlahti-tilannekatsaus.pdf","05a3a4d02407edca209fc397578cefda5ff30d9d18076e9fc4d5a10ddab2a2cf","2027-06-30",["gym","hotTub"]],
      ["fi-hannukuru-sauna-enontekio","https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61","Hannukuru, Pallas-Yllästunturin kansallispuisto, Enontekiö","indoor",false,"https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61","07a82d7eef829913d05376f902a7d2f17dd658df223b24b9100048bb59b8fc6f","2027-06-30",["gym","hotTub"]],
      ["fi-valvatin-sauna-perho","https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61","Valvatti, Hirvaan kierros (Peuranpolku), Perho","mixed",false,"https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61","24c44bfa48718a4b25518160ded812ed20a23ed679325ba8cdf7d646ef3d61ba","2027-06-30",["gym","hotTub"]],
      ["fi-mustajarven-rantasauna","https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/uimarannat/","Padontie 822, 23800 Laitila","outdoor",false,"https://laitila.cloudnc.fi/download/noname/%7B8df6b9e9-09cd-4dd4-bf19-fd32decf9e7e%7D/292166","d9c5f46c04d3ebbf0dd8318541ed163a1e9948fbe2810f483eeaa62b34e8b5c1","2027-05-31",["gym","hotTub"]],
      ["fi-palaisten-sauna-marttila","https://marttila.fi/kulttuuri-ja-vapaa-aika/palaisten-uimapaikka/","Palaistentie 436, 21490 Marttila","mixed",false,"https://marttila.fi/investointihanke-kaynnissa-palaisten-sauna-esteettomaksi/","4833fc0f00ea0d74c9bca49144d6352bf1648321922d9b79e203a49b858ab590","2027-06-30",["gym","hotTub"]],
      ["fi-apian-sauna-valkeakoski","https://apianavantouimarit.fi/","Saunapolku 7 / Urheilukatu 20, Valkeakoski","indoor",false,"https://www.tampere.fi/sites/default/files/2023-05/apia_uimavesiprofiili2021.pdf","d5bd57e925e7b39ce7a46cc6abdcafaf527ede83068403f656c2a317176a61aa","2027-04-30",["gym","hotTub"]],
      ["fi-halkoniemen-sauna-nokia","https://nokiantalviuimarit.net/","Ojanteentie 16, Nokia","mixed",false,"https://maaseutuverkosto.fi/sv/projekt/halkoniemen-avantouinti-ja-saunan-laajennus-2/","71d08571f7701e49d98de0e633d666e9c1864786e2cccfe46a3beb12d2d875db","2027-06-30",["gym","hotTub"]],
      ["fi-reipin-sauna-pirkkala","https://www.pirkkala.fi/toimipisteet/reipin-sauna/","Reipintie 43, 33980 Pirkkala","indoor",false,"https://www.pirkkala.fi/toimipisteet/reipin-sauna/","c421cf427221c033c81b45113bad51f9b92ab2cc1084bc5bc07420adf216643c","2027-03-31",["gym","hotTub"]],
      ["fi-pereensaaren-sauna-pirkkala","https://pereensaarensauna.fi/","Pereensaarentie 43, 33950 Pirkkala","mixed",false,"https://pereensaarensauna.fi/sauna/","bfd01a9fef2e695baa9add6026213b0238608dac42be5cfc93ea0d7fdcaa40d3","2027-06-30",["gym","hotTub"]],
      ["fi-aurlahden-sauna-lohja","https://aurlahdensauna.fi/","Liessaarenkatu 1, 08100 Lohja","mixed",true,"https://www.lohjanliikuntakeskus.fi/wp-content/uploads/sites/4/2026/05/lohjan-liikuntakeskus-oyn-hallitus-20.5.2026-poytakirja-netti.pdf","7487ff5dff28c2ad7407fb3d189e8560db03df70d00a700e70f2da6d27c0ad62","2027-06-30",["gym","hotTub"]],
      ["fi-uusi-sauna-helsinki","https://uusisauna.fi/","Välimerenkatu 10, Helsinki","indoor",false,"https://harni-takahashi.com/uusi-sauna/","977e73e7267af2763b1e6cef1d0f81f82c84711ec0dbc89e0b12efba6c78a11f","2027-06-30",["gym","hotTub"]],
      ["fi-saunalaituri-hoyry-uusikaupunki","https://saunalaiturihoyry.fi/hinnasto/","Pilssitie 23, 23500 Uusikaupunki","mixed",true,"https://saunalaiturihoyry.fi/","8bcde04de53e4dd0f03536902a10b06076f0342359370ea1c20c0d4eab7a6efd","2027-06-30",["gym","hotTub"]],
      ["fi-koivurannan-saunalautta-oulu","https://koivurannansaunalautta.fi/","Kasarmintie 31, 90230 Oulu","indoor",false,"https://www.rantapallo.fi/suomen-matkailu/koe-kesan-parhaat-loylyt-keskella-jokea-oulun-tunnelmallinen-saunalautta-on-todellinen-suomi-kesan-elamys/","4a4818ee8d7f355145ea2707443243f63fee6306f6be22df5075f7881c7cd857","2027-06-30",["gym"]],
      ["fi-suolijarven-sauna-tampere","https://juttusauna.fi/suolijarven-sauna/","Suolijärvenkatu 5, Tampere","indoor",false,"https://tampere.cloudnc.fi/fi-FI/Viranhaltijat/Kiinteistoumljohtaja/Liikuteltavan_saunan_sijoittaminen_Suoli%28409696%29","6016d5ed400c437cac2ce1c00fc7da1730164ff0a4458586bc22094679911fae","2027-04-30",["gym","hotTub"]],
      ["fi-tohlopin-tynnyrisauna-tampere","https://sites.google.com/view/tohlopinuimaseura/tohlopin-tynnyrisauna","Pyydyspohjankatu 1, 33310 Tampere","indoor",false,"https://sites.google.com/view/tohlopinuimaseura/tohlopin-tynnyrisauna","d2185af590d704b7693933443422586acefc78dac666f25dc398c70a3843eb3c","2027-03-31",["gym","hotTub"]],
      ["fi-pihlajasaaren-aalto-sauna-helsinki","https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari","Itäinen Pihlajasaari, Helsinki","indoor",true,"https://woodprogram.fi/portfolios/koe-sauna-2/","72357d7d6088d131b70e6cd5f79d6bdf7f473ad60ee8ad27419139a10a7c97e2","2027-06-30",["gym","hotTub"]],
      ["fi-kauhtuan-sauna-hameenkyro","https://hameenkyrontalviuimarit.fi/","Kauhtuantie 6, 39200 Kyröskoski","indoor",false,"https://sauna.fi/sauna-suomen-kartalla-kauhtuan-sauna-sauna-lehti/","6ce296cb0919ded11dd2f887e274b5f2f2e5311c730d7e909d8bacb0ed62b278","2027-06-30",["gym","hotTub"]],
      ["fi-metsalehdon-sauna-uusikaupunki","https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/","Haimiontie 365, 23500 Uusikaupunki","outdoor",false,"https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/metsalehdon-sauna-kuvina/","bd95c282c3536be7258a070ae0561d4b5e16e701d235546fbd7927fa05d6eb6e","2027-04-30",["gym","hotTub"]],
      ["fi-uunisauna-karkkila","https://uunisauna.fi/","Valurinkatu 2C, 03600 Karkkila","indoor",false,"https://uunisauna.fi/pages/ohjeita-saapujalle","b1f563bec0e2e20f29fa07ab13bc885e3caaf88cac64ad175915a53b6b75f4b5","2027-06-30",["gym","hotTub"]],
      ["fi-sauna-hermanni-helsinki","https://www.saunahermanni.fi/","Hämeentie 63, 00550 Helsinki","indoor",false,"https://tpr.hel.fi/TPRalusta/en/notification/info/920/","ae24f8257ee55b3830a91856893a120d544cea2fd8aa915d08112ebc30bcc7ba","2027-06-30",["gym","hotTub"]],
      ["fi-sompasauna","https://sompasauna.fi/home.html","Kansanpuistonpolku 5, 00570 Helsinki","indoor",false,"https://paatokset.hel.fi/fi/asia/hel-2026-019877","f9d243b05347d0ee51e2c52e80655713b39fed16931cc72bfc51f1f20cc35dde","2027-06-30",["gym","hotTub"]],
    ].some(([id,website,address,environment,reservationOnly,url,digest,reviewBy,keys])=>
      section.id===id&&section.website===website&&((section.address??null)===address||
        id==="fi-saunatemppeli-tampere"&&address===null&&correctedSaunatemppeliSection(section))&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===0);
    if(entry.scoped108Amenity&&!scoped108Amenity)continue;
    // Current standalone public sauna rooms or seasonal visitor offers,
    // individually verified against complete current physical scope and
    // exact current recorded basin identities.
    const scoped109Amenity=entry.scoped109Amenity===true && [
      ["fi-furuvikin-rantasauna-helsinki","Furuvikin rantasauna","https://saunat.fi/public-sauna-shifts","Furuvikintie 5, 00870 Helsinki","indoor",true,"https://villafuruvik.fi/furuvikin-rantasauna/rantasauna_saapumisohjeet/","a086b2ecd0c897f06e0e27591dde7a706a417ce44033cc0330234b53e48aad1a","2027-06-30",["gym"],[]],
      ["fi-villa-wuorion-rantasauna-helsinki","Villa Wuorion rantasauna","https://saunat.fi/public-sauna-shifts","Vuorilahdentie 5, 00870 Helsinki","indoor",true,"https://saarenoma.fi/villawuorio/sauna/","98fc29002a50d3920e54aaa3b5edd8c49c64c7abc1f9c32f501d3144e9609252","2027-06-30",["gym"],[]],
      ["fi-kylpylanrannan-sauna-heinola","Kylpylänrannan sauna","https://www.rantakylpyla.fi/","Maaherrankatu 1, 18140 Heinola","mixed",false,"https://www.rantakylpyla.fi/sauna","4169c0088ae9e3cb2b51186265342bf7ca8300128968685b56b66eb40ec0713b","2027-06-30",["gym","hotTub"],[]],
      ["fi-ruokolahden-sataman-rantasauna","Ruokolahden sataman rantasauna","https://ruokolahti.fi/fi/ajankohtaista/sataman-rantasauna-on-vuokrattavissa","Rasilan satama, 56100 Ruokolahti","indoor",true,"https://visitruokolahti.fi/media/pdf-tiedostot/nae-ja-koe/rantasaunan-kayttoohjeet-3-0.pdf","e5d2fdf74df0ba3900a70026e2d32379ac0c411672b6517bf203efc9e59f23c7","2027-06-30",["gym","hotTub"],[]],
      ["fi-lahdenperan-sauna-eurajoki","Lahdenperän sauna","https://www.eurajoki.fi/en/asuminen-ymparisto/tilapalvelut/","Verkkokarintie 606, Eurajoki","mixed",false,"https://visiteurajoki.fi/kohde/lahdenperan-virkistysalue/","2e2a01d299c9251ed80a495f6cdebe68eff213f79e054870aaf73d96e6c90b64","2027-06-30",["gym","hotTub"],[]],
      ["fi-saaronniemen-saukkojen-sauna-turku","Saaronniemen Saukkojen Sauna","https://saaronniemensaukot.fi/","Tammirannantie 39, 20100 Turku","indoor",false,"https://saaronniemensaukot.fi/","70d0c0a8e5ba917ca78ab87c43034c224060d20f4347b9db671c3e6d349f9ffa","2027-04-30",["gym","hotTub"],[]],
      ["fi-kirikeskuksen-avantosauna-posio","Kirikeskuksen avantosauna","https://www.posio.fi/tapahtumat/avantosauna-kirikeskus/","Kirinrinteentie 1, 97900 Posio","mixed",false,"https://www.posio.fi/tapahtumat/avantosauna/","7e0a8bdf2d9f3515e646472e6fb819325a37501472ab349b5cf1d0a5fbd45db3","2027-04-30",["gym"],[]],
      ["fi-kaenkosken-sauna","Käenkosken sauna","https://www.parkanonurheilijat.fi/","Hiihtokeskuksentie 35, 39700 Parkano","indoor",false,"https://www.parkanonurheilijat.fi/kaenkoski/","15a6b23efbefb85b40d7d48216b389f12bbba25c65199e8d7320b9f3a322a6d2","2027-04-30",["gym","hotTub"],[]],
      ["fi-vieresniemen-sauna-vimpeli","Vieresniemen sauna","https://www.suomi.fi/palvelut/vieresniemen-alueen-tilojen-varaaminen-vimpelin-kunta/99cf5388-3cc8-47c9-ba4b-e152be21ede2","Joensuuntie 41, Vimpeli","mixed",false,"https://www.vimpeli.fi/matkailu/vieresniemi","6ce72cc16b7c82b4aa4a4b607f64f6455c7313f05ff7463a7802f75b114ddb83","2027-06-30",["gym","hotTub"],[]],
      ["fi-satamakonttorin-sauna-kemi","Satamakonttorin sauna","https://satamakonttori.com/in-english/","Rantabulevardi 1, 94100 Kemi","mixed",false,"https://satamakonttori.com/sauna-ja-uinti/","bda063822306599e846498f375fb2001f818c2fe4b2397fa3bc74761baca45f6","2027-06-30",["gym"],[]],
      ["fi-falkinkosken-sauna-nousiainen","Falkinkosken sauna","https://nousiainen.fi/tiedote/kylmauintikauden-aloitus-falkinkoskella-ma-21-9/","Valpperintie 561, Nousiainen","mixed",false,"https://nousiainen.fi/tiedote/falkinkosken-uimala-ja-uusi-sauna-kaytossa/","8dcc95bed587b802943a00952e25563e9389c290ea9385ce7c59fa6f95f28c4d","2027-06-30",["gym","hotTub"],[]],
      ["fi-nummilammen-sauna-rusko","Nummilammen sauna","https://rusko.fi/nummilammen-sauna-on-kaytettavissa-talviuinnin-jarjestamista-selvitetaan","Nummilammentie 31, 21290 Rusko","mixed",true,"https://rusko.fi/osallistu-ja-vaikuta/tilavaraukset-verkkokauppa","0c89294571c416c667445ac62209af0111b5c0ed60a30ae25c96da0495e3fc89","2027-03-31",["gym","hotTub"],[]],
      ["fi-sauna-vitoren-parainen","Sauna Vitören","https://vitoren.com/","Vitören, Nåtö, Parainen","indoor",false,"https://vitoren.com/","abfa9cacdef927ef07197806eb8e108ace748b457363ddacbb9fdc9dd068efaf","2027-06-30",["gym","hotTub"],[]],
      ["fi-klipunkarin-sauna-kustavi","Klipunkarin sauna","https://visitkustavi.fi/kohde/klipunkarin-sauna/","Klipunkarintie 38 A, 23360 Kustavi","mixed",false,"https://kustavi.fi/hyvinvointi/uimarannat/","dcdf38838d0e92e3138de08ad7e8df16389db0d34883c39a285d708675561e92","2027-04-30",["gym","hotTub"],[]],
      ["fi-olosauna","Olosauna","https://www.olosauna.fi/","Vaakunakyläntie 9, 90510 Oulu","indoor",true,"https://www.olosauna.fi/palvelut/tilavuokra/","db6fddc972e4899b07cc1d5923d29e016b0395215acbb22708f611665637c9d7","2027-06-30",["gym","hotTub"],[]],
      ["fi-forum-sauna-turku","Forum Sauna","https://forumsauna.fi/","Kurjenmäenkatu 17, 20720 Turku","indoor",false,"https://forumsauna.fi/saunahoidot-hinnasto/","ba7196313f9dcb4ca712d08e6264094f131a98d6d8afbe7410332956d27e9df8","2027-06-30",["gym","hotTub"],[]],
      ["fi-lamminrannan-sauna-forssa","Lamminrannan sauna","https://www.forssa.fi/en/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/","Nummilähteenkatu 8, Forssa","mixed",false,"https://www.forssa.fi/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/","3a66bb98ec04a990e1b0a288c3ab1a218277823c4c3b58c7ad3499f43b0d2c8e","2027-04-17",["gym","hotTub"],[]],
      ["fi-veteraanimajan-sauna-iitti","Veteraanimajan sauna","https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/","Sitikkalantie 107, 47400 Kausala","mixed",false,"https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/","c798aee5876bed82f9792bd6145745f928bd07bd9a06d106c111e03fb02330b3","2027-06-30",["gym","hotTub"],[]],
      ["fi-onkkaalan-rantasauna-palkane","Onkkaalan rantasauna","https://www.palkane.fi/wp-content/uploads/Onkkaalan-rantasauna_vuokrausohjeet_asiakkaalle_2026.pdf","Lomakodintie 13, 36600 Pälkäne","mixed",true,"https://www.palkane.fi/wp-content/uploads/Onkkaalan-rantasauna_vuokrausohjeet_asiakkaalle_2026.pdf","d4ab3d50ef6a42e89b66d401cb470bd0a2f4ac4d962ac6430ab9b1682f7d124d","2027-06-30",["gym","hotTub"],[]],
      ["fi-sotkamon-talviuintipaikka","Sotkamon talviuintipaikka","https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","Niemeläntie 1 A, 88600 Sotkamo","outdoor",false,"https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","425b43e7b29458c0eeff3725c68ef5a74cffa3837b33b92a86d000c4e68f5e70","2027-05-31",["gym","hotTub"],[]],
      ["fi-ruuhijarven-talviuintipaikka","Ruuhijärven talviuintipaikka","https://sallanlatujapolku.fi/avantouinti","Saijantie 8, 98900 Salla","outdoor",false,"https://maaseutuverkosto.fi/projects/ruuhile-avantosauna/","81545a0deeaff4ed50b12b9672f90aa6fad210106883e0b4e64b3528570b2a59","2027-06-30",["gym","hotTub"],[]],
      ["fi-soitunlahden-talviuintipaikka","Soitunlahden talviuintipaikka","https://suonenjoenlatu.fi/toiminta/avantouinti/","Satamakatu, 77600 Suonenjoki","outdoor",false,"https://suonenjoki.fi/vapaa-aika/liikunta/ulkoliikuntapaikat/uimarannat/","61dabf092c7c4fa9458fd481adfdd6a2fa5295c8420eb124d3c31ef81d0f6316","2027-04-30",["gym","hotTub"],[]],
      ["fi-teivaan-hehku-lahti","Teivaan Hehku","https://teivaanhehku.fi/","Jalkarannantie 19, 15900 Lahti","indoor",false,"https://teivaanhehku.fi/saunatilat-lahdessa/","e6027cb91750d10dee882421a4d8e212f09bc14d4c2f0792d24c23463ee1ec29","2027-06-30",["gym"],[["Lämminvesiallas","leisure",1]]],
      ["fi-lahden-nosturi","Lahden Nosturi","https://www.ravintolanosturi.fi/nosturin-saunat-ja-kylmauinti/","Jalkarannantie 23, 15900 Lahti","mixed",false,"https://www.ravintolanosturi.fi/nosturin-saunat-ja-kylmauinti/","ba45d8caece16a52cdf6d9c5683348eca7f618c18580cd5bc33f909fd4bc135d","2027-06-30",["gym"],[]],
      ["fi-harrin-uimarannan-sauna","Harrin uimarannan sauna","https://www.alavus.fi/fi/vapaa-aika/liikunta/talviliikunta/avantouinti.html","Saarankuja 3, 63300 Alavus","indoor",false,"https://www.alavus.fi/fi/asuminen-ja-ymparisto/asuminen/viherpalvelut/uimarannat/harrin-uimala.html","a536f096889a6110823a2234be8979a516a23491989cf4f8a3a39f7f05688a43","2027-04-30",["gym","hotTub"],[]],
      ["fi-petajaveden-talviuintipaikka","Kirkonkylän rantauimalan talviuintipaikka","https://www.petajavedenseurayhtyma.fi/","Matkailutie 7, 41900 Petäjävesi","outdoor",false,"https://www.petajavedenseurayhtyma.fi/","dbcb94dc4dcf7e9c4bd4331b236b2ed9d3466f6db79f40be2d727c7b3fdc20c3","2027-04-30",["gym","hotTub"],[]],
      ["fi-rantakylan-talviuintipaikka-liminka","Rantakylän talviuintipaikka","https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/","Monttutie 4, 91900 Liminka","outdoor",false,"https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/","214b0ea613dea1922d5f877b39ba25aa65dd295a71947c6a3af7ddc151e2f4c4","2027-05-31",["gym","hotTub"],[]],
      ["fi-tervon-avantouintipaikka","Tervon avantouintipaikka","https://www.suomi.fi/palvelut/palvelupiste/avantouinti-tervon-kunta/ea4d7116-0a21-4f3b-b5e1-531809c40efc","Lekunniementie 2, 72210 Tervo","outdoor",false,"https://www.tervo.fi/vapaa-aika-ja-hyvinvointi/liikunta/uimarannat-ja-avantouinti/","de1a7ee77b3681bbf54320720e644ecf79008513d670a90efcce116805ac4bcb","2027-04-30",["gym","hotTub"],[]],
      ["fi-kesan-sauna-oulu","Kesän Sauna","https://kesansauna.fi/",null,"indoor",false,"https://kesansauna.fi/","190e447b32e0d98b2b1ac83f4c0f9799d11da2b9ce2bfd22533e9fce0ee64556","2027-06-30",["gym","hotTub"],[]],
      ["fi-paasauna-ahtari","Pääsauna","https://www.ravintolakiulu.fi/saunat/","Karhunkierros 167, 63920 Ähtäri","indoor",false,"https://www.ravintolakiulu.fi/saunat/","3402eec98fd5c8ff66a035fdaf39fb034e6d26456d048e5d0fff434c9d7ca40d","2027-06-30",["gym","hotTub"],[]],
      ["fi-jatkankampan-savusauna","Jätkänkämpän savusauna","https://www.hellokuopio.fi/tapahtuma/perinne-ja-savusaunailta/2026-02-03/","Katiskaniementie 8, 70700 Kuopio","indoor",false,"https://www.rauhalahti.fi/jatkankamppa/perinne-ja-savusaunaillat/","e15bc8a45cb35e84d01f70a847d2bfa1b413fa537fb72f3f9a09a42d37016b2a","2027-06-30",["gym","hotTub"],[]],
      ["fi-myllysaaren-sauna-lappeenranta","Myllysaaren sauna","https://livelife.fi/sauna-avanto/","Myllysaarenpolku 45, 53100 Lappeenranta","mixed",false,"https://livelife.fi/sauna-avanto/","6607d909895d538192a90279fdfd8f154516fdecb16f68a3081b8a80f1735b4e","2027-06-30",["gym","hotTub"],[]],
      ["fi-tahmelan-huvilan-sauna-tampere","Tahmelan Huvilan sauna","https://www.tahmelanhuvila.fi/sauna/","Uramonkatu 9, 33240 Tampere","indoor",false,"https://www.tahmelanhuvila.fi/sauna/","e7e76fc570b996ebeb3d868d986846dfb41b472456779f6b6ca68c7e79192609","2027-06-30",["gym","hotTub"],[]],
      ["fi-aulanko-ulkoilumajan-sauna","Aulangon ulkoilumajan sauna","https://nature360finland.johku.com/fi_FI/aulangon-ulkoilumajan-sauna/saunavuoro","Linnanen 77, 13900 Hämeenlinna","indoor",true,"https://nature360.fi/saunat","2b56cc1ec6e33d12023c056a2fe34d53b26ac2395584345ea26b5eb7d3da6272","2027-06-30",["gym","hotTub"],[]],
      ["fi-vesaniemen-avantosauna-kangasala","Vesaniemen avantosauna","https://www.uintiseura.fi/Vesaniemen-sauna/","Vesaniementie 15, 36200 Kangasala","mixed",false,"https://www.kangasala.fi/koe-viihdy-ja-ela/vuokrattavat-tilat-ja-alueet/","18b9847398732c5047bed25cbd355952a137d53fff23168da0337052b81309ff","2027-05-14",["gym","hotTub"],[]],
      ["fi-apparan-rantasauna-hameenlinna","Apparan rantasauna","https://www.appara.fi/ahveniston-rantasauna","Olympiakatu 18-20, 13130 Hämeenlinna","mixed",true,"https://www.appara.fi/ahveniston-rantasauna","fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f","2027-06-30",["gym","hotTub"],[]],
      ["fi-veittijarven-sauna-ylojarvi","Veittijärven sauna","https://www.ylojarvenavantouimarit.fi/","Viljakkalantie 140, 33480 Ylöjärvi","indoor",false,"https://www.ylojarvenavantouimarit.fi/uutiset/veittijarven-kolmas-sauna-on-valmis-loylyihin-ensiloylyt-lauantaina-19-12/","9dcab6c75a5187297d66a3ceddd008000c3194a9fe4dd45cfaff444d737e9cc8","2027-06-30",["gym","hotTub"],[]],
      ["fi-katismaan-saaren-sauna-sakyla","Katismaan Saaren sauna","https://katismaansaari.fi/sauna/","Katismaantie 18, 27800 Säkylä","indoor",false,"https://katismaansaari.fi/","1388d1d4543d793ced20a463793c6f4924b48a194bc5b57df9edb36ef19769ac","2027-06-30",["gym"],[]],
      ["fi-alisniemen-sauna-nokia","Alisniemen sauna","https://www.alisniemi.com/sauna/","Porintie 584, 37130 Nokia","mixed",false,"https://www.alisniemi.com/sauna/","a1623e5600931b6378d563029f5a2ecc689f06c43cb59fb64360072802ecadd2","2027-06-30",["gym","hotTub"],[]],
      ["fi-laguuni-mustikkamaa-talviuintipaikka","Laguuni Mustikkamaa – talviuintipaikka","https://laguuniin.fi/mustikkamaa/","Mustikkamaantie 8, 00570 Helsinki","outdoor",false,"https://laguuniin.fi/talviuinti-avanto/","b620e9de1dbf55c9a3355bab4a508f228ef9c996ffe9227438ec0dd4445f148d","2027-04-30",["gym","hotTub"],[]],
      ["fi-laguuni-keilaniemi","Laguuni Keilaniemi","https://laguuniin.fi/m-s-laguuni-on-taalla-uusi-sauna-keilaniemen-laiturilla/","Keilalahdentie 8, 02150 Espoo","mixed",false,"https://laguuniin.fi/talvikausi-2026-2027-laguunilla-on-alkanut/","5823e9aee90f80b506de131aadfe8528e242fa2ff8b5d6d7c40a32bf853364f6","2027-06-30",["gym"],[["Varattava palju",null,1]]],
      ["fi-lakeuden-avantouimarit-seinajoki","Lakeuden Avantouimarit","https://lakeudenavantouimarit.net/yhteystiedot-ja-hinnasto.html","Lampitie 8, 60510 Seinäjoki","mixed",false,"https://maaseutuverkosto.fi/projects/talviuinnin-kehittamishanke-taneli/","5871454e9a680b7ec6c654ed7ab51b6935367513b554bdcbd2e51390d1019338","2027-06-30",["gym","hotTub"],[]],
      ["fi-joensuun-jaakarhut-joensuu","Joensuun Jääkarhut","https://www.joensuunjaakarhut.fi/in-english/","Mäntyniementie 1, 80220 Joensuu","mixed",false,"https://www.joensuunjaakarhut.fi/avantouinti/ohjeet-avantouimaan-tulijalle/","fc71d2d174c2f0f5abf9755feabf2f764214036520faa1187fd3f477040d6651","2027-03-31",["gym","hotTub"],[]],
      ["fi-saunakeidas-joensuu","Saunakeidas","https://www.saunakeidas.fi/en/","Siltakatu 1, 80100 Joensuu","mixed",true,"https://www.saunakeidas.fi/info/","e6ed91a045734024dc839f3df7db5d3f4bf907ed3a8aab13874f57699366f236","2027-06-30",["gym","hotTub"],[]],
      ["fi-haimion-vapaasauna-uusikaupunki","Haimion vapaasauna","https://haimionsaunat.fi/avantouinti","Haimiontie 351, 23500 Uusikaupunki","outdoor",false,"https://haimionsaunat.fi/vapaasauna","ee771812c906667fc0b475f974ea56ea0ef237d6a570cedb02e26f53b3e43b8b","2027-06-30",["gym","hotTub"],[]],
      ["fi-havukkalammen-kylasauna-kontiolahti","Havukkalammen kyläsauna","https://www.selkie.fi/wp-content/uploads/2026/03/Havukkalammen_sauna_ohjeet.pdf","Havukkavaarantie 7b, 81235 Lehtoi","mixed",false,"https://www.selkie.fi/kylasauna/","2d898fa2f7edafa6d6a35d3d13af709a907a369680efd36f1e3dd2bc88a6f79d","2027-06-30",["gym","hotTub"],[]],
      ["fi-simpukka-sauna-tuuri","Simpukka-sauna","https://en.tuuriresorts.fi/about-1","Riihontie 200, 63610 Tuuri","mixed",false,"https://www.tuuriresorts.fi/kokous-ja-juhlatilat","ca4e4cab3a6969d31f73ca0100c9c92540ec5109a3a89caba7e9794f725c9831","2027-06-30",["gym"],[["Ulkopalju","hotTub",1]]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped109Amenity&&!scoped109Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped110Amenity=entry.scoped110Amenity===true && [
      ["fi-loylykontti-espoo","Löylykontti Kivenlahti","https://www.loylykontti.fi/fi/saunas/espoo/kivenlahti","Merivalkama 11, Espoo","indoor",true,"https://www.espoo.fi/fi/toimipisteet/loylykontti-kivenlahti","76d266e3775b563090a005b0068015351a0cad8bf048699ebed155d841518409","2027-06-30",["cafe"],[]],
      ["fi-loylykontti-laaksolahti","Löylykontti Laaksolahti","https://www.loylykontti.fi/fi/saunas/espoo/laaksolahti","Lähdepurontie 1, 02720 Espoo","indoor",true,"https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/uimarannat/laaksolahden-uimaranta","446ae135d26436e2bfbf14bdcfc16702319801319ca80231c6f953fe4c66e154","2027-06-30",["cafe"],[]],
      ["fi-loylykontti-matinkyla-espoo","Löylykontti Matinkylä","https://www.loylykontti.fi/fi/saunas/espoo/matinkyla","Nokkalanpolku 3, Espoo","indoor",true,"https://www.espoo.fi/en/units/loylykontti-matinkyla","be170457272b4e7e7611c10d0e414011101f943c84bc85e56fabf23143b4eb6e","2027-06-30",["cafe"],[]],
      ["fi-loylykontti-sornainen-helsinki","Löylykontti Sörnäinen","https://www.loylykontti.fi/fi/saunas/helsinki/sornainen","Sörnäisten Rantapromenadi 2, 00530 Helsinki","indoor",true,"https://paatokset.hel.fi/fi/asia/hel-2024-009870?paatos=abb2be6f-2a09-4e88-84e0-f321cdf603dd","32303781a94666e64661cb3f9dfd51d31698f39436b83a150c57c1cf25cf2fcf","2027-06-30",["cafe"],[]],
      ["fi-loylykontti-tahko-kuopio","Löylykontti Tahko","https://www.loylykontti.fi/fi/saunas/kuopio/tahko","Sääskiniementie 560, Kuopio","indoor",true,"https://www.tahko.com/yritys/loylykontti-tahko/","976dfe9cf0c023530359c6ded5cb13569bf72eef787296840fdfff41739a3efc","2027-06-30",["cafe"],[]],
      ["fi-sompasauna","Sompasauna","https://sompasauna.fi/home.html","Kansanpuistonpolku 5, 00570 Helsinki","indoor",false,"https://paatokset.hel.fi/fi/asia/hel-2026-019877","f9d243b05347d0ee51e2c52e80655713b39fed16931cc72bfc51f1f20cc35dde","2027-06-30",["cafe"],[]],
      ["fi-mustan-sauna-raahe","Mustan Sauna","https://mustansauna.fi/","Pikkulahti, Raahe","mixed",false,"https://mustansauna.fi/","dca201cbf0c3a2a0059a860f45062aec2a50287dbbabe4c75aef4513a596e5fa","2027-06-30",["gym","hotTub"],[]],
      ["fi-honkalinna-sauna-vuokatti","Honkalinna sauna","https://vuokattibooking.fi/es/servicios/sauna-de-honkalinna","Suvikkaantie 8, Vuokatti","mixed",false,"https://vuokatti.fi/aktiviteetti/kuntosali-ja-jumpat/","00099aa4636b2ea90e073d6a8b71ef44bf9519910bac6f9e8935a21aa6cdcb24","2027-06-30",["gym"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped110Amenity&&!scoped110Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped111Amenity=entry.scoped111Amenity===true && [
      ["fi-tammisaaren-uimahalli","Tammisaaren uimahalli","https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/","Flemingsgatan 19, 10600 Tammisaari","indoor",false,"https://www.raseborg.fi/idrott-halsomotion-och-friluftsliv/simhallen/bassanger/","3b0f42d1190bdaee9fa6ab50577d3570909c757db388b633e72a11a344ff40c3","2027-06-30",["divingTower"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1]]],
      ["fi-ylojarven-urheilutalon-uimahalli","Ylöjärven urheilutalon uimahalli","https://api.lipas.fi/v1/sports-places/506005","Koulutie 6, 33470 YLÖJÄRVI","indoor",false,"https://www.ylojarvi.fi/wp-content/uploads/2026/09/Ylojarven-uimahallin-toimintaohjeet_8-2026-alkaen.pdf","f56ab4aeba0989c02a64a76ec9fde63ad502e36d1d67b016ae3820b1cf7cbb26","2027-06-30",["divingTower"],[["Pääallas","lap",1],["Allas 2","lap",1],["Allas 3",null,1],["Allas 4",null,1],["Kylmäallas","leisure",1]]],
      ["fi-uimahalli-lahde","Uimahalli Lähde","https://www.oulainen.fi/uimahalli-lahde","Uimarinkatu 2, 86300 Oulainen","indoor",false,"https://oulainen.asio.fi/onlinekalenteri/oulainen/guest.php?av=&kt=tila%2C1501","fddfd245a8c2f30ce79f1e5479e2332912443ceb7198ec43e9ccf62da90ab6be","2027-06-30",["divingTower"],[["Pääallas","lap",1],["Monitoimiallas",null,1],["Lastenallas",null,1],["Taaperoallas",null,1],["Kylmäkaivo",null,1]]],
      ["fi-loiske-ahtari","Loiske Ähtäri","https://api.lipas.fi/v1/sports-places/613252","Karhunkierros 147, 63920 Inha","indoor",false,"https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli-loiske","9126b3ec422a07c0d756874c4e770e2b1edc059e4a03c79006e663fdff6ac071","2027-06-30",["divingTower","gym"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1],["Kylmävesiallas",null,1]]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped111Amenity&&!scoped111Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped112Amenity=entry.scoped112Amenity===true && [
      ["fi-saunaravintola-kaihu-mikkeli","Saunaravintola Kaihu","https://mikkelipuisto.fi/saunaravintola-kaihu/","Pursialankatu 5, 50100 Mikkeli","mixed",false,"https://mikkelipuisto.fi/saunaravintola-kaihu/","5fc2210190a05b5646ad96719cb631e7688ad543d20b410d2e25a6954977c73b","2027-06-30",["gym"],[]],
      ["fi-saunaravintola-kaihu-mikkeli","Saunaravintola Kaihu","https://mikkelipuisto.fi/saunaravintola-kaihu/","Pursialankatu 5, 50100 Mikkeli","mixed",false,"https://mikkelipuisto.fi/saunaravintola-kaihu/","5fc2210190a05b5646ad96719cb631e7688ad543d20b410d2e25a6954977c73b","2027-06-30",["gym"],[["Vilvoitteluallas (ulkoallas)","leisure",1]]],
      ["fi-kankaan-sauna-jyvaskyla","Kankaan sauna","https://kankaansauna.fi/info/","Kympinkatu 3, 40320 Jyväskylä","indoor",false,"https://kankaansauna.fi/info/","8b68990b2d34510b3f6a6dbdfc5eded1a39d7c956796089dc5c3fd376f67ce25","2027-06-30",["gym"],[["Avantoallas","leisure",1]]],
      ["fi-vanai-bastu-hameenlinna","Vanai Bistro & Bastu","https://vanai.fi/sauna-ja-poreet/","Mensanaukio 4, 13200 Hämeenlinna","mixed",false,"https://vanai.fi/sauna-ja-poreet/","472e4c549deb1c26083a33fee9ac8b9e639a613996d8e4730a89bb2ebae168b2","2027-06-30",["gym"],[]],
      ["fi-saunaravintola-kaarna-kaarina","Saunaravintola Kaarna","https://saunaravintolakaarna.fi/sauna/","Uimarannantie 58, 20780 Kaarina","mixed",false,"https://saunaravintolakaarna.fi/sauna/","e9ddd6727b922c069ec3815360d95999882059551b761014870743148663007a","2027-06-30",["gym"],[]],
      ["fi-saunaravintola-flou-tampere","Saunaravintola FLOU","https://www.flousauna.fi/sauna/","Jalkasaarentie 7, 33230 Tampere","indoor",false,"https://www.flousauna.fi/sauna/","f3b41a1410c06418fa1b24b9b40f3d657bec7ea765b46020232be59e096028d4","2027-06-30",["gym"],[]],
      ["fi-koli-relax-spa","Koli Relax Spa","https://kolirelaxspa.fi/aukiolo-ja-hinnat","Ylä-Kolintie 39, 83960 Lieksa","indoor",false,"https://kolirelaxspa.fi/palvelut","55dae868cf4eca4c16102adced5b948203e3a2da3345d8a62cb5fb78e0f7d222","2027-06-30",["gym"],[["Valo-ääniallas","leisure",1],["Poreallas","leisure",1],["Kylmäallas","leisure",1],["Ulkopaljut","leisure",1]]],
      ["fi-hotel-kalevala","Hotel Kalevala","https://hotellikalevala.fi/en/saunas/","Väinämöinen 9, 88900 Kuhmo","mixed",false,"https://hotellikalevala.fi/wellness/","1a1543003553ea250bcf884c9657aae25361f091d61421a29b488aef4fc6e79d","2027-06-30",["gym"],[]],
      ["fi-holiday-club-salla","Holiday Club Salla","https://www.holidayclubresorts.com/fi/loma-asunnot/salla/kylpyla/","Revontulentie 2, 98900 Salla","indoor",false,"https://www.holidayclubresorts.com/fi/loma-asunnot/salla/kylpyla/","c9cc2e0034fb95da1c6b9734650c9dcd1adf1d085afa23007aa0e2cb169eaa72","2027-06-30",["gym"],[["Kuntoallas","lap",1],["Lastenallas",null,1],["Poreallas",null,1]]],
      ["fi-saariselan-sauna","Saariselän Sauna","https://www.saariselkavillas.fi/saariselansauna/","Koivupolku 1, 99830 Saariselkä","mixed",false,"https://www.saariselkavillas.fi/saariselansauna/","7a49af7378bda23622b08f468e4e59c5c7fb5423c727a14cb7403b510b86c774","2027-06-30",["gym"],[["Drop-poreallas","leisure",1],["Kylmäallas ulkona","leisure",1]]],
      ["fi-flamingo-spa-vesipuisto","Vesipuisto","https://www.flamingospa.fi/en/","Tasetie 8, 01510 Vantaa","indoor",false,"https://www.flamingospa.fi/","3c78f555ef46364020a4724ac0fec76c7773edd33e91bef549612baac353849b","2027-06-30",["gym"],[["Sporttiallas","leisure",1],["Geysir ja Jaguzzi -porealtaat","leisure",1],["Attraktioallas","leisure",1],["Lastenallas","leisure",1],["Vastavirta-allas","leisure",1],["Hyppyallas","diving",1]]],
      ["fi-flamingo-spa","Spa & saunamaailma","https://www.flamingospa.fi/en/home-2/sauna-and-treatment-world-for-adults/","Tasetie 8, 01510 Vantaa","indoor",false,"https://www.flamingospa.fi/","3c78f555ef46364020a4724ac0fec76c7773edd33e91bef549612baac353849b","2027-06-30",["gym"],[["Lämminvesiallas","leisure",1],["Mineraalivesiallas","leisure",1],["Avanto","leisure",1]]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped112Amenity&&!scoped112Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped113Amenity=entry.scoped113Amenity===true && [
      ["fi-valasrannan-talviuintipaikka","Valasrannan talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Valasrannantie 363, 21900 Yläne","outdoor",false,"https://www.valasranta.fi/tilavuokraus/","7874ac6c8f6600120e4aba857d3e0205a1abbaed5f30ce6738323581f78726b1","2027-04-30",["gym","hotTub"],[]],
      ["fi-paljakka-saunapiha","Paljakka Saunapiha","https://paljakka.fi/en/company/sauna-garden/","Hoikanvaarantie, 89140 Kotila","outdoor",false,"https://paljakka.fi/en/company/sauna-garden/","df2dcc8c46990afe0274411bcd9cd50dd22ed80f52b94ace239a183a0572bf5c","2027-06-30",["gym"],[]],
      ["fi-narvijoen-maauimala","Närvijoen maauimala","https://api.lipas.fi/v1/sports-places/98169","Mäntylänkuja 36, 66370 Närvijoki","outdoor",false,"https://www.narvijoki.com/","9a58f34a8dc67f1b606b66f95a50a67692eb1f4be0111be28c60e93eb4fc522d","2027-06-30",["gym"],[["Uima-allas","leisure",1]]],
      ["fi-merry-camping-avantosauna-merikarvia","Merry Camping avantosauna","https://merikarvia.fi/en/vapaa-aika-ja-hyvinvointi/ulkoilu/ulkoliikuntapaikat/","Palosaarentie 67, Merikarvia","mixed",false,"https://merikarvianlukko.sporttisaitti.com/avantouinti/","7942c35c6abf160372a7059a6a0c2e41ba023f209dc36f8be69777b3d46dd46b","2027-04-30",["gym","hotTub"],[]],
      ["fi-mukkulan-kartanon-rantasaunat","Mukkulan Kartanon rantasaunat","https://www.mukkulankartano.fi/fi/rantasauna","Niemenkatu 30, 15240 Lahti","mixed",false,"https://www.mukkulankartano.fi/fi/rantasauna","fe74acf16785f67c78087ceaa6b7908ccec1a3737148780c58b1cf5b160e6cf5","2027-06-30",["gym"],[]],
      ["fi-toijalan-sataman-sauna-akaa","Toijalan sataman sauna","https://gopark.fi/talvisauna/","Kangassaarentie 14, 37800 Akaa","indoor",false,"https://gopark.fi/saunat/","3978191c0a513f06bb7ef4b9fab791088131703019f80093eaccd87968e51242","2027-06-30",["gym"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped113Amenity&&!scoped113Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped114Amenity=entry.scoped114Amenity===true && [
      ["fi-metsakylpyla-lahde-tahko","Metsäkylpylä Lähde","https://www.panoramahotel.fi/metsakylpyla/","Tahkomäentie 335, 73310 Nilsiä","outdoor",true,"https://www.panoramahotel.fi/metsakylpyla/","1d69601806061196bf76e9090e7076b53770794694317937475c205176f1c630","2027-06-30",["gym"],[]],
      ["fi-metsakylpyla-lahde-tahko","Metsäkylpylä Lähde","https://www.panoramahotel.fi/metsakylpyla/","Tahkomäentie 335, 73310 Nilsiä","outdoor",true,"https://www.panoramahotel.fi/metsakylpyla/","1d69601806061196bf76e9090e7076b53770794694317937475c205176f1c630","2027-06-30",["gym"],[["Lämminvesiallas (ulkoallas)","leisure",1],["Lähdevesiallas (ulkoallas)","leisure",1],["Allaspaviljongin lämpimät altaat","leisure",3]]],
      ["fi-hannukuru-sauna-enontekio","Hannukuru Sauna","https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61","Hannukuru, Pallas-Yllästunturin kansallispuisto, Enontekiö","indoor",false,"https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61","07a82d7eef829913d05376f902a7d2f17dd658df223b24b9100048bb59b8fc6f","2027-06-30",["cafe"],[]],
      ["fi-valvatin-sauna-perho","Valvatin sauna","https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61","Valvatti, Hirvaan kierros (Peuranpolku), Perho","mixed",false,"https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61","24c44bfa48718a4b25518160ded812ed20a23ed679325ba8cdf7d646ef3d61ba","2027-06-30",["cafe"],[]],
      ["fi-sauna-vitoren-parainen","Sauna Vitören","https://vitoren.com/","Vitören, Nåtö, Parainen","indoor",false,"https://vitoren.com/","abfa9cacdef927ef07197806eb8e108ace748b457363ddacbb9fdc9dd068efaf","2027-06-30",["cafe"],[]],
      ["fi-hietasaaren-sauna-taipalsaari","Hietasaaren sauna","https://ekvas.fi/saunat/","Hietasaari, Taipalsaari","indoor",false,"https://ekvas.fi/saunat/","63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","2027-06-30",["cafe"],[]],
      ["fi-ruhan-sauna-taipalsaari","Ruhan sauna","https://ekvas.fi/saunat/","Ruha, Taipalsaari","indoor",false,"https://ekvas.fi/saunat/","63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","2027-04-30",["cafe"],[]],
      ["fi-arajarven-sauna-akaa","Arajärven sauna","https://www.vaaramaa.com/",null,"indoor",false,"https://www.vaaramaa.com/","4183cbb0f36dafa56299f32e38868845edb2e15ae2749521c64bf2604ca85a64","2027-06-30",["gym","hotTub"],[]],
      ["fi-mansikkakari-taivassalo","Mansikkakari","https://www.taivassalo.fi/vapaa-aika/liikunta/ulkoliikuntapaikat","Mansikkakarintie, 23310 Taivassalo","outdoor",false,"https://verkkokauppa.taivassalo.fi/tuote/mansikkakarin-saunarakennus/","ed4c6debffc42737852e6faafa34e48b077b0e615cd425be4fe960227799cc28","2027-04-30",["gym","hotTub","cafe"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped114Amenity&&!scoped114Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped115Amenity=entry.scoped115Amenity===true && [
      ["fi-turarannan-rantasauna-eura","Turarannan rantasauna","https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/","Etelärannantie 239, Turajärvi","mixed",false,"https://eura10.oncloudos.com/cgi/DREQUEST.PHP?id=2026414-8&page=meetingitem","c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241","2027-06-30",["divingTower"],[]],
      ["fi-sannan-sauna-helsinki","Sannan sauna","https://kaupunginosat.fi/vuosaari/sannan-sauna/","Harbonkatu 12, Helsinki","indoor",false,"https://paatokset.hel.fi/fi/asia/hel-2025-014548","10f3ce882ef22572a340456821e16d82df54523c329bb337010619c119253612","2027-04-30",["cafe"],[]],
      ["fi-neva-lylyn-sauna-karvia","Neva-Lylyn sauna","https://karvia.fi/wp-content/uploads/2025/06/Matkailukansio.pdf","Alkkiantie 1454, 39990 Karvia","mixed",false,"https://karvia.fi/wp-content/uploads/2024/09/Neva-Lylyn-hankeselvitys.pdf","821fa8b0c18b4f4a27d212a78f0471de1673910b74bc7156ffeb197285ff5ee1","2027-06-30",["cafe"],[]],
      ["fi-nummilammen-sauna-rusko","Nummilammen sauna","https://rusko.fi/nummilammen-sauna-on-kaytettavissa-talviuinnin-jarjestamista-selvitetaan","Nummilammentie 31, 21290 Rusko","mixed",true,"https://rusko.fi/osallistu-ja-vaikuta/tilavaraukset-verkkokauppa","0c89294571c416c667445ac62209af0111b5c0ed60a30ae25c96da0495e3fc89","2027-03-31",["cafe"],[]],
      ["fi-pihlajasaaren-aalto-sauna-helsinki","Aalto-sauna (Pihlajasaari)","https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari","Itäinen Pihlajasaari, Helsinki","indoor",true,"https://woodprogram.fi/portfolios/koe-sauna-2/","72357d7d6088d131b70e6cd5f79d6bdf7f473ad60ee8ad27419139a10a7c97e2","2027-06-30",["cafe"],[]],
      ["fi-pihlajasaaren-rantasauna-helsinki","Rantasauna (Pihlajasaari)","https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari","Pihlajasaari, Helsinki","indoor",true,"https://saunat.co/saunatila/pihlajasaaren-rantasauna/","850cb21d8e96277425e923111848791d8f20031c665de6ce8eae8daf7fd1de90","2027-06-30",["cafe"],[]],
      ["fi-klipunkarin-sauna-kustavi","Klipunkarin sauna","https://visitkustavi.fi/kohde/klipunkarin-sauna/","Klipunkarintie 38 A, 23360 Kustavi","mixed",false,"https://kustavi.fi/hyvinvointi/uimarannat/","dcdf38838d0e92e3138de08ad7e8df16389db0d34883c39a285d708675561e92","2027-04-30",["cafe"],[]],
      ["fi-sotainvalidien-sauna-helsinki","Sotainvalidien sauna","https://www.soke.fi/kesasaunat","Länsiulapanpolku 29, Helsinki","indoor",false,"https://www.soke.fi/kesasaunat","32b0447847d111d363ded2dd4d4d0d0e65f962dc8efe2d9326ed118d931924f3","2027-06-30",["gym","hotTub","cafe"],[]],
      ["fi-varkauden-avantouintipaikka","Varkauden avantouintipaikka","https://varkaus.fi/fi/sivu/lajiliikunta","Wredenkatu, 78250 Varkaus","outdoor",false,"https://varkaus.fi/fi/sivu/lajiliikunta","4f298e9bddf69ed3c16f570452b7bade71a38cd02a2ae0784b1cc34e75c3b9f5","2027-04-30",["cafe"],[]],
      ["fi-vaasan-sisasataman-avantouintipaikka","Sisäsataman avantouintipaikka","https://www.vaasa.fi/en/outdoors-and-nature/sea-and-shores/the-winter-swimming-area-in-vaasas-inner-harbour/","Hietasaarenkatu, 65100 Vaasa","outdoor",false,"https://www.vaasa.fi/asu-ja-ela/vapaa-aika/meri-ja-rannat/sisasataman-talviuintipaikka/","892d26b90aac4da68a015c3c33bf1bd29e704928f09da5b5930a645c2b45ef3b","2027-04-30",["cafe"],[]],
      ["fi-toivakan-avantouintipaikka","Toivakan avantouintipaikka","https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/","Toivakantie 62, 41660 Toivakka","outdoor",false,"https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/","9a2219fef5e556b771d1a19b4b207670d3a7436ac5dccc68f0a84a7f17b9d95b","2027-04-30",["cafe"],[]],
      ["fi-tervon-avantouintipaikka","Tervon avantouintipaikka","https://www.suomi.fi/palvelut/palvelupiste/avantouinti-tervon-kunta/ea4d7116-0a21-4f3b-b5e1-531809c40efc","Lekunniementie 2, 72210 Tervo","outdoor",false,"https://www.tervo.fi/vapaa-aika-ja-hyvinvointi/liikunta/uimarannat-ja-avantouinti/","de1a7ee77b3681bbf54320720e644ecf79008513d670a90efcce116805ac4bcb","2027-04-30",["cafe"],[]],
      ["fi-havukkalammen-kylasauna-kontiolahti","Havukkalammen kyläsauna","https://www.selkie.fi/wp-content/uploads/2026/03/Havukkalammen_sauna_ohjeet.pdf","Havukkavaarantie 7b, 81235 Lehtoi","mixed",false,"https://www.selkie.fi/kylasauna/","2d898fa2f7edafa6d6a35d3d13af709a907a369680efd36f1e3dd2bc88a6f79d","2027-06-30",["cafe"],[]],
      ["fi-haimion-vapaasauna-uusikaupunki","Haimion vapaasauna","https://haimionsaunat.fi/avantouinti","Haimiontie 351, 23500 Uusikaupunki","outdoor",false,"https://haimionsaunat.fi/vapaasauna","ee771812c906667fc0b475f974ea56ea0ef237d6a570cedb02e26f53b3e43b8b","2027-06-30",["cafe"],[]],
      ["fi-metsalehdon-sauna-uusikaupunki","Metsälehdon sauna","https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/","Haimiontie 365, 23500 Uusikaupunki","outdoor",false,"https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/","0b64a536e2cf23f916ecee2d7052ae61366da57db6a54e8e5243f83a1039c777","2027-04-30",["cafe"],[]],
      ["fi-pielaveden-rantasauna-pielavesi","Pielaveden rantasauna","https://www.suomi.fi/palvelut/verkkoasiointi/sahkoinen-tilavarausjarjestelma-pielaveden-kunta/2ff5fd4b-4885-4a6f-b9f9-3d3bb6a642bd",null,"mixed",true,"https://pielavesi.fi/vapaa-aika-ja-matkailu/rantasauna/","c20ae4c8f66209ab60b273015e9f405ebecc0c86a0d42f62b2d241b697e81854","2027-06-30",["gym","hotTub","cafe"],[]],
      ["fi-pielaveden-rantasauna-pielavesi","Pielaveden rantasauna","https://www.suomi.fi/palvelut/verkkoasiointi/sahkoinen-tilavarausjarjestelma-pielaveden-kunta/2ff5fd4b-4885-4a6f-b9f9-3d3bb6a642bd",null,"mixed",true,"https://juliusvaraus.fi/julius/faces/public/calendar.jspx?targetId=5657","fd103a8233c585e3ec5bb1327a0986fac6cdc60387cac5fcb5c34dc76ad66aff","2027-06-30",["accessible"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped115Amenity&&!scoped115Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped116Amenity=entry.scoped116Amenity===true && [
      ["fi-ohrasaaren-sauna-sysma","Ohrasaaren sauna","https://sysma.fi/ohrasaari/","Ohrasaarentie 11, Sysmä","mixed",true,"https://sysma.fi/ohrasaari/","e16ab450544a7a4fd7429459c3190de51e724968c2bbc76d4f76dcb52fffa685","2027-06-30",["hotTub","cafe"],[]],
      ["fi-vieresniemen-sauna-vimpeli","Vieresniemen sauna","https://www.suomi.fi/palvelut/vieresniemen-alueen-tilojen-varaaminen-vimpelin-kunta/99cf5388-3cc8-47c9-ba4b-e152be21ede2","Joensuuntie 41, Vimpeli","mixed",false,"https://www.vimpeli.fi/matkailu/vieresniemi","6ce72cc16b7c82b4aa4a4b607f64f6455c7313f05ff7463a7802f75b114ddb83","2027-06-30",["cafe"],[]],
      ["fi-ruostejarven-sauna-tammela","Ruostejärven sauna","https://www.visitforssaregion.fi/travel/see-and-experience/?targetid=740&title=Public+sauna+at+Ruostej%C3%A4rvi+Lake","Kesäsiirtolantie 71, 31380 Tammela","mixed",false,"https://www.tyovoitto.fi/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/ruostejarven-retkeily-ja-virkistysalue/","25d15f67e64b50c83e39e7e8180abff636e5f6e04f16b7da3ee55ee6412be202","2027-06-30",["cafe"],[]],
      ["fi-veteraanimajan-sauna-iitti","Veteraanimajan sauna","https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/","Sitikkalantie 107, 47400 Kausala","mixed",false,"https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/","c798aee5876bed82f9792bd6145745f928bd07bd9a06d106c111e03fb02330b3","2027-04-30",["cafe"],[]],
      ["fi-onkkaalan-rantasauna-palkane","Onkkaalan rantasauna","https://www.palkane.fi/wp-content/uploads/Onkkaalan-rantasauna_vuokrausohjeet_asiakkaalle_2026.pdf","Lomakodintie 13, 36600 Pälkäne","mixed",true,"https://www.palkane.fi/kulttuuri-ja-vapaa-aika/vuokrattavat-tilat/saunat-ja-majoitus/","6d49f8fdb88b5b5e6bf3212fc2621c57bbbe53b02acf8b80497a7afb64ce6df3","2027-06-30",["cafe"],[]],
      ["fi-kaenkosken-sauna","Käenkosken sauna","https://www.parkanonurheilijat.fi/","Hiihtokeskuksentie 35, 39700 Parkano","indoor",false,"https://www.parkanonurheilijat.fi/kaenkoski/","15a6b23efbefb85b40d7d48216b389f12bbba25c65199e8d7320b9f3a322a6d2","2027-04-30",["cafe"],[]],
      ["fi-hanikan-talviuintipaikka-espoo","Hanikan talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/73337","Suvisaarentie 9, 02380 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Hanikan_uimaranta_saavutettava_0.pdf","19ca8785b3517edda29248027a2193bbded53bec41f73a12489231852a5f9cb7","2027-05-31",["cafe"],[]],
      ["fi-westendin-talviuintipaikka-espoo","Westendin talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/67840","Westendintie 4, 02160 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Westendin_uimaranta_saavutettava.pdf","ec2cbce8c71affaac902a08d8ff3f61606854bb992a8215aa7e1b314c80cdac7","2027-05-31",["cafe"],[]],
      ["fi-laaksolahden-talviuintipaikka-espoo","Laaksolahden talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44509","Lähdepurontie 1, 02720 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Laaksolahden_uimaranta_saavutettava.pdf","dd351f985e25c06ec4a3bc19186eee21176db94deea5cbf43cd3e64fc869d340","2027-05-31",["cafe"],[]],
      ["fi-kallvikin-talviuintipaikka-espoo","Kallvikin talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44510","Makasiinitie 25, 02780 Espoo","outdoor",false,"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","2027-05-31",["cafe"],[]],
      ["fi-tyrskyvuoren-talviuintipaikka-espoo","Tyrskyvuoren talviuintipaikka (Laurinlahti)","https://www.espoo.fi/fi/toimipisteet/69116","Espoonlahdenranta 17, 02320 Espoo","outdoor",false,"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","2027-05-31",["cafe"],[]],
      ["fi-klobbenin-talviuintipaikka-espoo","Klobbenin talviuintipaikka (Soukka)","https://www.espoo.fi/fi/toimipisteet/44521","Soukanlahdentie 15, 02360 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Klobbenin_uimaranta_saavutettava.pdf","d4d1687892f0e3abeb266996cb721ae9437dec76a4ccc822eba6010f385776fd","2027-05-31",["cafe"],[]],
      ["fi-laajalahden-talviuintipaikka-espoo","Laajalahden talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/39627","Ruukinrannantie 29, 02600 Espoo","outdoor",false,"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","2027-04-30",["cafe"],[]],
      ["fi-matinkylan-talviuintipaikka-espoo","Matinkylän talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44523","Koukkuniementie 1, 02230 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Matinkyl%C3%A4n_uimaranta_saavutettava.pdf","9072828a27512e8f85934bbb67b1a0db3bdd86804ead062df47e7ab578d8c4fd","2027-05-31",["cafe"],[]],
      ["fi-kivenlahden-talviuintipaikka-espoo","Kivenlahden talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44545","Merivalkama 11, 02320 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Kivenlahden_uimaranta_saavutettava.pdf","2697f188effc95441aefa22bd572ece21be2c84f6be613522b3ac8c46b25b39f","2027-05-31",["cafe"],[]],
      ["fi-sotkamon-talviuintipaikka","Sotkamon talviuintipaikka","https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","Niemeläntie 1 A, 88600 Sotkamo","outdoor",false,"https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","425b43e7b29458c0eeff3725c68ef5a74cffa3837b33b92a86d000c4e68f5e70","2027-05-31",["cafe"],[]],
      ["fi-soitunlahden-talviuintipaikka","Soitunlahden talviuintipaikka","https://suonenjoenlatu.fi/toiminta/avantouinti/","Satamakatu, 77600 Suonenjoki","outdoor",false,"https://suonenjoki.fi/vapaa-aika/liikunta/ulkoliikuntapaikat/uimarannat/","61dabf092c7c4fa9458fd481adfdd6a2fa5295c8420eb124d3c31ef81d0f6316","2027-04-30",["cafe"],[]],
      ["fi-rantakylan-talviuintipaikka-liminka","Rantakylän talviuintipaikka","https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/","Monttutie 4, 91900 Liminka","outdoor",false,"https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/","214b0ea613dea1922d5f877b39ba25aa65dd295a71947c6a3af7ddc151e2f4c4","2027-05-31",["cafe"],[]],
      ["fi-ruuhijarven-talviuintipaikka","Ruuhijärven talviuintipaikka","https://sallanlatujapolku.fi/avantouinti","Saijantie 8, 98900 Salla","outdoor",false,"https://maaseutuverkosto.fi/projects/ruuhile-avantosauna/","81545a0deeaff4ed50b12b9672f90aa6fad210106883e0b4e64b3528570b2a59","2027-06-30",["cafe"],[]],
      ["fi-haapasaaren-sauna-imatra","Haapasaaren sauna","https://ekvas.fi/saunat/","Haapasaari, Imatra","indoor",true,"https://ekvas.fi/2025/05/30/haapasaaresta-yhteinen-retkikohde/","cc2117492fb02c783c7c750901e6912b61ab0800359818c5d282e833c776c9c1","2027-04-30",["cafe"],[]],
      ["fi-muukonsaaren-sauna-lappeenranta","Muukonsaaren sauna","https://ekvas.fi/saunat/","Muukonsaari, Lappeenranta","indoor",true,"https://ekvas.fi/saunat/","63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","2027-04-30",["cafe"],[]],
      ["fi-kakarlammen-talviuintipaikka","Kakarlammen talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Parravahantie 244, 32300 Mellilä","outdoor",false,"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","2027-05-31",["cafe"],[]],
      ["fi-kalikan-talviuintipaikka","Kalikan talviuintipaikka","https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","Kalikantie 42, 21900 Yläne","outdoor",false,"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","2027-05-31",["cafe"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped116Amenity&&!scoped116Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped117Amenity=entry.scoped117Amenity===true && [
      ["fi-liinalammin-talviuintipaikka-janakkala","Liinalammin talviuintipaikka","https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/","Liinalammintie 3, 14200 Turenki","outdoor",false,"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/","5a56c66b6c3c6a7aa2af78ac4a54fd9ed188acff6c24549a388d87ef49c3748e","2027-05-23",["cafe"],[]],
      ["fi-storsvikin-talviuintipaikka","Störsvikin talviuintipaikka","https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/","Kotilahden satama, 02580 Siuntio","outdoor",false,"https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/","378ade04a27c672551b7da1f7a2d74a3b6b49d75562733ad7d1901d813aa5bf9","2027-03-31",["cafe"],[]],
      ["fi-syvajarven-talviuintipaikka-kirkkonummi","Syväjärven talviuintipaikka","https://www.suomi.fi/palvelut/palvelupiste/syvajarven-uimaranta-ja-talviuintipaikka-kirkkonummen-kunta/d29f28cc-6a38-407a-a0c1-bec729a87091","Upinniementie 238, 02400 Kirkkonummi","mixed",false,"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","2027-04-30",["cafe"],[]],
      ["fi-lamminjarven-talviuintipaikka-kirkkonummi","Lamminjärven talviuintipaikka","https://www.suomi.fi/palvelut/avantouintipaikat-kirkkonummen-kunta/98bf6bd8-3ef4-4334-9789-4e35d36ca1c7","Hyvänmielentie 9, 02880 Veikkola","mixed",false,"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","2027-04-30",["cafe"],[]],
      ["fi-hietamaan-talviuintipaikka","Hietamaan talviuintipaikka","https://www.siikajoki.fi/talviuinti","Hietamaantie 96, 92400 Ruukki","outdoor",false,"https://www.siikajoki.fi/talviuinti","b56b1331b96fa7b970c07fa969c404a61758364c4e99d389a313f19a783051f8","2027-04-30",["cafe"],[]],
      ["fi-sahanlammen-talviuintipaikka","Sahanlammen talviuintipaikka","https://www.seinajoki.fi/avantouintikausi-on-alkanut-sahanlammella/","Vapaudentie 4, 60100 Seinäjoki","outdoor",false,"https://www.suomi.fi/palvelut/uimarannat-ja-avannot-seinajoen-kaupunki/5299ba45-4ceb-461e-a732-b4239af850ac","4f25e9dd62458fccb55c4fcdad73fcd34dc3f108c45c7c1c213e5f252f5b9bd0","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-sotkun-talviuintipaikka","Sotkun talviuintipaikka","https://vierema.fi/vapaa-aika-ja-hyvinvointi/liikunta/liikuntapaikat/","Härköniementie 16, 74200 Vieremä","outdoor",false,"https://vierema.fi/talviuintikausi-on-kaynnistynyt/","670137cc91496016749910356a2491d73a5c26b2b3ac43b2600bfbbfc2adc441","2027-04-30",["hotTub","cafe"],[]],
      ["fi-lamminrannan-sauna-forssa","Lamminrannan sauna","https://www.forssa.fi/en/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/","Nummilähteenkatu 8, Forssa","mixed",false,"https://www.forssa.fi/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/","3a66bb98ec04a990e1b0a288c3ab1a218277823c4c3b58c7ad3499f43b0d2c8e","2027-04-17",["cafe"],[]],
      ["fi-harrin-uimarannan-sauna","Harrin uimarannan sauna","https://www.alavus.fi/fi/vapaa-aika/liikunta/talviliikunta/avantouinti.html","Saarankuja 3, 63300 Alavus","indoor",false,"https://www.alavus.fi/fi/asuminen-ja-ymparisto/asuminen/viherpalvelut/uimarannat/harrin-uimala.html","a536f096889a6110823a2234be8979a516a23491989cf4f8a3a39f7f05688a43","2027-04-30",["cafe"],[]],
      ["fi-sotkamon-talviuintipaikka","Sotkamon talviuintipaikka","https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","Niemeläntie 1 A, 88600 Sotkamo","outdoor",false,"https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","425b43e7b29458c0eeff3725c68ef5a74cffa3837b33b92a86d000c4e68f5e70","2027-05-31",["relaxArea"],[]],
      ["fi-varkauden-avantouintipaikka","Varkauden avantouintipaikka","https://varkaus.fi/fi/sivu/lajiliikunta","Wredenkatu, 78250 Varkaus","outdoor",false,"https://varkaus.fi/fi/sivu/lajiliikunta","4f298e9bddf69ed3c16f570452b7bade71a38cd02a2ae0784b1cc34e75c3b9f5","2027-04-30",["relaxArea"],[]],
      ["fi-halkoniemen-sauna-nokia","Halkoniemen sauna","https://nokiantalviuimarit.net/","Ojanteentie 16, Nokia","mixed",false,"https://maaseutuverkosto.fi/sv/projekt/halkoniemen-avantouinti-ja-saunan-laajennus-2/","71d08571f7701e49d98de0e633d666e9c1864786e2cccfe46a3beb12d2d875db","2027-06-30",["cafe"],[]],
      ["fi-virkistysuimala-virkku","Virkistysuimala Virkku","https://api.lipas.fi/v1/sports-places/505782","Urheilutie 3, 61800 KAUHAJOKI","indoor",false,"https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/","834a93ab720c19341ddcc57cedce1d0b39ef67a5d33c06dfbd8b4a269fb5cb30","2027-06-30",["divingTower"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1],["Allas 4",null,1]]],
      ["fi-virkistysuimala-virkku","Virkistysuimala Virkku","https://api.lipas.fi/v1/sports-places/505782","Urheilutie 3, 61800 KAUHAJOKI","indoor",false,"https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/","834a93ab720c19341ddcc57cedce1d0b39ef67a5d33c06dfbd8b4a269fb5cb30","2027-06-30",["divingTower"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1],["Allas 4",null,1],["Kylmäallas","leisure",1],["Poreallas","leisure",1]]],
      ["fi-stallorenin-avantouintipaikka-raasepori","Stallörenin avantouintipaikka","https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/","Rantapuistikko, 10600 Tammisaari","mixed",false,"https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/","3889b1c8a1f2dd479cf44867fc230e31f9c958c69af7cb3468e3478f7f3ce87c","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-saunakeidas-joensuu","Saunakeidas","https://www.saunakeidas.fi/en/","Siltakatu 1, 80100 Joensuu","mixed",true,"https://www.saunakeidas.fi/en/","837fe1cc33f87a20beb84aee1cf830f502bab3480e63080abe6c51f0e3b4e6f6","2027-06-30",["cafe"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped117Amenity&&!scoped117Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped118Amenity=entry.scoped118Amenity===true && [
      ["fi-veneskosken-avantosauna","Veneskosken avantosauna","https://veneskoski.fi/avantosauna/","Kuortaneentie 905, 60640 Isokoski","outdoor",false,"https://veneskoski.fi/toiminta/","fd5c550838ffce3eda940db81deed5ed44d08ae31a9ff0ea7b365187d97e905a","2027-04-30",["gym"],[]],
      ["fi-lakeuden-avantouimarit-seinajoki","Lakeuden Avantouimarit","https://lakeudenavantouimarit.net/yhteystiedot-ja-hinnasto.html","Lampitie 8, 60510 Seinäjoki","mixed",false,"https://maaseutuverkosto.fi/projects/talviuinnin-kehittamishanke-taneli/","5871454e9a680b7ec6c654ed7ab51b6935367513b554bdcbd2e51390d1019338","2027-06-30",["cafe"],[]],
      ["fi-maskun-jaakarhut","Maskun Jääkarhujen talviuintipaikka","https://www.maskunjaakarhut.fi/","Maskuntie 248, 21250 Masku","outdoor",false,"https://www.maskunjaakarhut.fi/seura/","4a32126a156ff5e3a1f66ca6df2f993d9fb16ec230aa714bfec98e17ef943369","2027-04-30",["gym","hotTub"],[]],
      ["fi-loiske-ahtari","Loiske Ähtäri","https://api.lipas.fi/v1/sports-places/613252","Karhunkierros 147, 63920 Inha","indoor",false,"https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli-loiske","9126b3ec422a07c0d756874c4e770e2b1edc059e4a03c79006e663fdff6ac071","2027-06-30",["cafe"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1],["Kylmävesiallas",null,1]]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped118Amenity&&!scoped118Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped119Amenity=entry.scoped119Amenity===true && [
      ["fi-vaasan-sisasataman-avantouintipaikka","Sisäsataman avantouintipaikka","https://www.vaasa.fi/en/outdoors-and-nature/sea-and-shores/the-winter-swimming-area-in-vaasas-inner-harbour/","Hietasaarenkatu, 65100 Vaasa","outdoor",false,"https://www.vaasa.fi/ulkoilu-ja-luonto/meri-ja-rannat/sisasataman-talviuintipaikka/","5bc5d5b7624c9fd5947599066ef67b8238e1471e9157442d92bd4726111179b5","2027-04-30",["gym","hotTub"],[]],
      ["fi-rantasauna-iitti","Rantasauna","https://radallaresort.fi/saunat/rantasauna/","Uimarintie 1, 47400 Iitti","indoor",false,"https://radallaresort.fi/saunat/rantasauna/","c3ef20eb82095ed4410920fde8ca69cf47f53487a920daca0019bcc9ad40e469","2027-06-30",["gym","hotTub"],[]],
      ["fi-liipolanjarven-talviuintipaikka","Liipolanjärven talviuintipaikka","https://koski.fi/kunnan-uimaranta-ja-sauna/","Järvenmaantie 71, 31500 Koski Tl","outdoor",false,"https://koski.fi/kunnan-uimaranta-ja-sauna/","6276bb42b6329fb551b54c3b5885c12776c583d913c4cabee94d038794d8a097","2027-05-09",["gym","hotTub","cafe"],[]],
      ["fi-kavalton-tilan-savusauna-kaarina","Kavalton tilan savusauna ja avanto","https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/","Saapumisreitin piste: Kavaltontie 11, 21500 Piikkiö (savusauna noin 700 m eteenpäin)","mixed",true,"https://www.kavaltontila.com/savusauna/","c8953453ca365f2f0a090e22481768731e812388911a8e547d37ec301daa3260","2027-03-16",["gym","hotTub"],[]],
      ["fi-kiulu-rantasauna-vihti","Kiulu-rantasauna","https://www.otalampi.fi/kiulu-rantasauna/","Rantatie 14, Otalampi","indoor",false,"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/","2405ee66d967d3f5859eaa782a59d0116573998a8b78d145fa221f56b4e8d2cf","2027-06-30",["cafe"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped119Amenity&&!scoped119Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped121Amenity=entry.scoped121Amenity===true && [
      ["fi-vesimaailma-louhi","Vesimaailma Louhi","https://vesimaailmalouhi.fi/","Ideaparkinkatu 4, 37570 Lempäälä","indoor",false,"https://vesimaailmalouhi.fi/tilat/","8a00169c9ee8894d41c1969b0f0899d88f8c653a8229048aa30a84c143d341c7","2027-06-30",["gym"],[["Pääallas","lap",1],["Monitoimiallas","leisure",1],["Opetusallas","teaching",1],["Lastenallas","leisure",1],["Vesijuoksuallas",null,1],["Kylmäallas","leisure",1],["Poreallas","leisure",1],["Hieronta-allas","leisure",1]]],
      ["fi-tornion-uimahalli-kylpyla","Tornion uimahalli-kylpylä","https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/","Viidankatu 22 a, 95420 Tornio","indoor",false,"https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/","48eefcd3b5b807f059e46a603659df0bed3bbcf7e3003e1abb44d405b8a7a3d3","2027-06-30",["gym"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1],["Allas 4",null,1],["Allas 5",null,1]]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped121Amenity&&!scoped121Amenity)continue;
    // Exact public self-service/non-gym scopes, separate neighbouring facilities.
    const scoped122Amenity=entry.scoped122Amenity===true && [
      ["fi-kempeleen-uimahalli-zimmari","Kempeleen uimahalli Zimmari","https://api.lipas.fi/v1/sports-places/506028","Lehmikentäntie 2, 90450 KEMPELE","indoor",false,"https://kempele.fi/virkistysuimala-zimmari/uimahallin-ohjeet/","9dcf5fa313d1ac314fdfd4b91529d96db25a04c957f443753faf92d6ffaabf78","2027-06-30",["gym"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1],["Allas 4",null,1]]],
      ["fi-monninkylan-maauimala","Monninkylän maauimala","https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/maauimala/","Helkamäentie 32, 07230 Monninkylä","outdoor",false,"https://askola.fi/visitaskola/luontoon/uimaan/","1c4cb7699b596a4533def4b9a9588398dab6843595042df350b927e24046ad83","2027-06-30",["sauna"],[["Pääallas","lap",1],["Lastenallas","leisure",1]]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped122Amenity&&!scoped122Amenity)continue;
    const scoped123Amenity=entry.scoped123Amenity===true && [
      ["fi-himoisten-rantasauna-vehmaa","Himoisten rantasauna","https://www.vehmaa.fi/hyvinvointi-ja-vapaa-aika/saunat-ja-uimarannat/","Laituritie 27, Vehmaa","indoor",false,"https://api.lipas.fi/v1/sports-places/100201","d9b00c572b3719b5a892e6942a3ecc93aecf0f4d34ba8fa976e6207c53984c1c","2027-06-30",["gym","hotTub","cafe"],[]],
      ["fi-verkkorannan-rantasauna-eurajoki","Verkkorannan rantasauna","https://luviantalviuimarit.fi/","Verkkorannantie 95, 29100 Luvia","indoor",false,"https://luviantalviuimarit.fi/saunan-sahkojarjestelman-ja-energiatehokkuuden-parantaminen/","192ffa3bf902c0f5c6450354687b98227f253072eac7c2d430d9352580ed9d05","2027-05-31",["gym","hotTub","cafe"],[]],
      ["fi-satamosaaren-laiturin-sauna-lappeenranta","Satamosaaren Laiturin sauna","https://ekvas.fi/saunat/","Satamosaari, Lappeenranta","indoor",false,"https://saimaageopark.fi/satamosaari-jaatikkojokikerrostuma/","c4892b1250ec919dcb993c0b11b51b3291eb6f0ddd0314aa655d142fa79a8a32","2027-03-31",["gym","hotTub","cafe"],[]],
      ["fi-koveron-nuorisoseuran-avantosauna-joensuu","Koveron Nuorisoseuran avantosauna Löyly","https://www.koveronnuorisoseura.com/l%C3%B6yly","Tuupovaarantie 82 C, Joensuu","mixed",false,"https://www.koveronnuorisoseura.com/l%C3%B6yly","8c92220d1cccfa95c73a821e331567dbfda42faaa717c5c6690143a0c6c1c7a4","2027-05-31",["gym","hotTub","cafe"],[]],
      ["fi-vaasan-pingviinit-hietasaari","Vaasan Pingviinit Hietasaari","https://www.vaasanpingviinit.fi/","Hietasaari, Vaasa","mixed",false,"https://yle.fi/a/74-20132635","07fb79562ab3da38dfe8d90fc0e840602137a31692b653505d5bc3dc23fecd04","2027-06-30",["gym","hotTub"],[]],
      ["fi-vaasan-pingviinit-hietasaari","Vaasan Pingviinit Hietasaari","https://www.vaasanpingviinit.fi/","Hietasaari, Vaasa","mixed",false,"https://www.vaasanpingviinit.fi/saunaetiketti-2/","207dc02b44cef8365fb4e181c4bac4e7a3f4b0df01a06d665dae641d914b2e1a","2027-06-30",["cafe"],[]],
      ["fi-vammalan-rantasauna-sastamala","Vammalan rantasauna","https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/yleisovuorot/","Iisankatu 6, 38200 Sastamala","mixed",false,"https://vammalanretkeilijat.net/avantouinti","a0ef6851986a86e3d8330fbdbd4a17408bc0705f84c910ff4253881648bed361","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-ykslammin-talviuimapaikka-hausjarvi","Ykslammin talviuimapaikka","https://www.suomi.fi/palvelut/palvelupiste/ykslammin-talviuimapaikka-hausjarven-kunta/5da6a9b9-a7a2-4deb-a0aa-0bc9f9508faf","Riihiviidantie 624, 12310 Ryttylä","mixed",false,"https://www.ryttylankiri.fi/kisalan-vuokraus","e384553e2e75b14a940745f0ce8b360ddbd126ed06283f20450e401902e2caf4","2027-05-31",["hotTub","cafe"],[]],
      ...[null,"Palojärven ranta, Vihti"].map(address=>["fi-palojarven-sauna-vihti","Palojärven sauna","https://www.vihti.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilatjapaikat/talviliikunta-alueet/talviuinti/",address,"indoor",false,"https://maaseutuverkosto.fi/projects/palojarven-talviuintipaikan-turvallisuuden-parantaminen/","81f7516e075ca8d9e9d4e777612b68581a18b9d97fba912c995c49104a09cff2","2027-04-30",["gym","hotTub"],[]]),
      ["fi-savusauna-alavieska","Savusauna","https://linnakallio.fi/saunat/","Taluskyläntie 660, 85230 Talus","indoor",false,"https://linnakallio.fi/matkaparkkitoiminta-loppuu/","69cd77b4e344cbeff414ce0b125ff19db129ab4125693921eb0b00557f7cfb96","2027-06-30",["cafe"],[]],
      ["fi-savusauna-alavieska","Savusauna","https://linnakallio.fi/saunat/","Taluskyläntie 660, 85230 Talus","indoor",false,"https://linnakallio.fi/savusaunan-yleisovuorot/","bc615d55c3033d7f3f8e0e9ae2a566232d72b9d69bd2ba0ad97178097b63005e","2027-06-30",["gym"],[]],
      ["fi-kilon-uimahalli","Kilon uimahalli","https://www.fitpit.fi/fi/kilon-uimahalli","Kutojantie 2, 02630 Espoo","indoor",true,"https://www.fitpit.fi/fi/kilon-uimahalli","27781087d3a08e47df552765aa83d973072622afff91881324fa2286938d61a6","2027-06-30",["divingTower"],[["Uima-allas","lap",1]]],
      ["fi-luumaen-palvelukeskuksen-allasosasto","Luumäen palvelukeskuksen allasosasto","https://www.luumaki.fi/fi/palvelut/palvelukeskus/allasosasto","Patteritie 7, 54500 Taavetti","indoor",false,"https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto","0cdaee2cbfb60941c05a835bedff6030c32df1bea225e4d4eacc0e032f79efc8","2027-06-30",["divingTower"],[["Pääallas",null,1]]],
      ["fi-pappilanniemen-avantouintipaikka-hattula","Pappilanniemen avantouintipaikka","https://hattula.fi/palvelut/vapaa-aika/liikunta/talviliikunta/talviuinti/","Pappilanniementie 7, 13880 Hattula","mixed",false,"https://hattula.fi/palvelut/vapaa-aika/liikunta/talviliikunta/talviuinti/","4fb6e835eb2d79f92aa8f2889c0d889790c860118f9f9485f08d92c66493d593","2027-04-30",["gym","hotTub"],[]],
      ["fi-rantasauna-lohja","Rantasauna","https://kauppa.kolmekampusta.fi/tuote/rantasauna-kk-yleisovuorot/","Kaarina Karin tie 4, 08360 Lohja","indoor",false,"https://www.kolmekampusta.fi/fi/meista/tilat/kisakallion-rantasauna","940dabbbc27cae7cd17637e40e6498a830bc6ee096691aa78745aca5d3ae3efe","2027-03-31",["gym"],[]],
      ["fi-tarvolan-talviuintipaikka","Tarvolan talviuintipaikka","https://lappajarvi.fi/avantouintikausi-on-tulossa/","Länsirannantie 289, 62620 Ala-Seppä","outdoor",false,"https://tarvola.epk.fi/rantatupa/","c3931d91d9e54544d12f91eeeba1c33203cf0af0e4ea34cd429826154e8196c2","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-pitkajarven-rantasauna-rauma","Pitkäjärven rantasauna","https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","Kuusmontie 13, Vasarainen","indoor",false,"https://www.rauma.fi/en/swimming-areas-and-beach-saunas/","24430223e3ea1bbc677e875a2c2bc7e87bf60a6d62d8bb09f625dbec7b80df29","2027-06-30",["cafe"],[]],
      ["fi-lillonkarin-rantasauna-rauma","Lillonkarin rantasauna","https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","Lillonkarintie 57 A, 26910 Unaja","indoor",false,"https://www.rauma.fi/en/swimming-areas-and-beach-saunas/","24430223e3ea1bbc677e875a2c2bc7e87bf60a6d62d8bb09f625dbec7b80df29","2027-06-30",["cafe"],[]],
      ["fi-kaupinojan-sauna-tampere","Kaupinojan sauna","https://talviuimarit.fi/",null,"indoor",false,"https://talviuimarit.fi/palvelut-2/","6a2050de8d7ecaaa5d21f47a5ec3cae8820e19cc3e046ce9f7e9157861fd2292","2027-06-30",["hotTub"],[]],
      ["fi-kairosmaja-sauna-pelkosenniemi","Kairosmaja Sauna","https://kansanraamattuseura.fi/lomakeskukset/kairosmaja/rantasauna/",null,"indoor",false,"https://kansanraamattuseura.fi/lomakeskukset/kairosmaja/kairosmaja-in-english/","5107ea23345e607a59c7223fd488f39ed1de70d9fa19cf2199345839c79e90d0","2027-05-31",["gym","hotTub"],[]],
      ["fi-kommatin-rantasauna-sodankyla","Kommatin rantasauna","https://www.sodankyla.fi/vapaa-aika-ja-hyvinvointi/liikunta/ulkoliikuntapaikat/",null,"indoor",false,"https://www.sodankyla.fi/vapaa-aika-ja-hyvinvointi/tilavarauskalenteri-ja-hinnasto/vuokrattavat-tilat/kommatin-rantasauna/","dcce96f46c93564f0b745f210351d4dd1508cee4497d8b291bca9c268e14d481","2027-05-31",["gym","hotTub","cafe"],[]],
      ["fi-arajarven-sauna-akaa","Arajärven sauna","https://www.vaaramaa.com/",null,"indoor",false,"https://akaa.fi/tee-ja-viihdy/liikunta/ulkoliikuntapaikat/uimarannat/","97bf272c480b0ff7f4c407cf987fcb75a88850a0b954a68c5d82c17ff48eb770","2027-06-30",["cafe"],[]],
      ["fi-niihaman-sauna-tampere","Niihaman sauna","https://www.niihamanulkoilumaja.fi/sauna/",null,"indoor",false,"https://www.niihamanulkoilumaja.fi/sauna/","a43fc14413852a8676dc7b734bb3fb652ea0fda400f050f1a484c154641618d7","2027-06-30",["hotTub"],[]],
      ["fi-vierumaen-uimahalli","Vierumäen uimahalli","https://vierumaki.fi/sports-services-main-page/swimming","Urheiluopistontie 400, 19120 VIERUMÄKI","indoor",false,"https://vierumaki.fi/liikuntapalveluiden-paasivu/sisaliikunta-vierumaella/kuntosaliharjoittelu","107d9b70983a4551d0388487b715802d4f61909a35c65a85ada406631f37ce26","2027-06-30",["gym"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1]]],
      ["fi-mustasaaren-uimahalli","Mustasaaren uimahalli","https://korsholm.fi/valfard/simhall","Torgvägen 2, 65610 Korsholm","indoor",false,"https://mustasaari.fi/hyvinvointi/uimahalli","e01f3eb8f7ace4731e4e22b99c3bfe269497700923d12fd2a1ca3cb09442ad20","2027-06-30",["gym"],[["Pääallas","lap",1],["Allas 2",null,1],["Allas 3",null,1],["Allas 4",null,1]]],
      ["fi-storsvikin-talviuintipaikka","Störsvikin talviuintipaikka","https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/","Kotilahden satama, 02580 Siuntio","outdoor",false,"https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/","e0b487bb0ee5c171c8b5955e454b237b75a2aa63256d77c5cd494bc37bc7eab2","2027-03-31",["hotTub"],[]],
      ["fi-hietamaan-talviuintipaikka","Hietamaan talviuintipaikka","https://www.siikajoki.fi/talviuinti","Hietamaantie 96, 92400 Ruukki","outdoor",false,"https://www.siikajoki.fi/talviuinti","601429f7cc5d81c846ac1de99a22cf97bcc5adb0977eff8d26246e3d5f426fd0","2027-04-30",["hotTub"],[]],
      ["fi-valkjarven-talviuinti-hausjarvi","Valkjärven talviuinti","https://www.suomi.fi/palvelut/palvelupiste/valkjarven-talviuinti-hausjarven-kunta/6268aed0-8112-4c02-a66f-842369c0aaaf","Tulikalliontie 80, 12100 Oitti","mixed",false,"https://www.hausjarvi.fi/vapaa-aika-ja-matkailu/ulkoilu-ja-luontokohteet/valkjarven-leirialue/","d746c802be7efae5102980eea1d6cfd69e3b3bfdebe0c3a729afc73104d8b3c0","2027-05-31",["hotTub","gym"],[]],
      ["fi-iso-sauna-loppi","Iso sauna","https://www.rayskala.fi/palvelut/talviuinti-avantouinti/","Räyskäläntie 311, 12820 Räyskälä","indoor",false,"https://www.rayskala.fi/palvelut/talviuinti-avantouinti/","4d95b52651ff30e6bbac77f21d191b5dba9ce8ebeeb201f27f6c78dfe3f25ea9","2027-03-31",["gym","hotTub"],[]],
      ["fi-rayskalan-avantouintisauna-loppi","Räyskälän avantouintisauna","https://www.rayskala.fi/palvelut/talviuinti-avantouinti/","Räyskäläntie 311, 12820 Räyskälä","mixed",false,"https://www.rayskala.fi/palvelut/talviuinti-avantouinti/","4d95b52651ff30e6bbac77f21d191b5dba9ce8ebeeb201f27f6c78dfe3f25ea9","2027-03-31",["gym","hotTub"],[]],
      ["fi-loylykontti-espoo","Löylykontti Kivenlahti","https://www.loylykontti.fi/fi/saunas/espoo/kivenlahti","Merivalkama 11, Espoo","indoor",true,"https://www.loylykontti.fi/fi/faq","6b798a42116bae7431607d002ec887b161158e6e7618cebcb8abb79b10a7eb28","2027-06-30",["hotTub"],[]],
      ["fi-loylykontti-laaksolahti","Löylykontti Laaksolahti","https://www.loylykontti.fi/fi/saunas/espoo/laaksolahti","Lähdepurontie 1, 02720 Espoo","indoor",true,"https://www.loylykontti.fi/fi/faq","6b798a42116bae7431607d002ec887b161158e6e7618cebcb8abb79b10a7eb28","2027-06-30",["hotTub"],[]],
      ["fi-loylykontti-matinkyla-espoo","Löylykontti Matinkylä","https://www.loylykontti.fi/fi/saunas/espoo/matinkyla","Nokkalanpolku 3, Espoo","indoor",true,"https://www.loylykontti.fi/fi/faq","6b798a42116bae7431607d002ec887b161158e6e7618cebcb8abb79b10a7eb28","2027-06-30",["hotTub"],[]],
      ["fi-loylykontti-sornainen-helsinki","Löylykontti Sörnäinen","https://www.loylykontti.fi/fi/saunas/helsinki/sornainen","Sörnäisten Rantapromenadi 2, 00530 Helsinki","indoor",true,"https://www.loylykontti.fi/fi/faq","6b798a42116bae7431607d002ec887b161158e6e7618cebcb8abb79b10a7eb28","2027-06-30",["hotTub"],[]],
      ["fi-loylykontti-tahko-kuopio","Löylykontti Tahko","https://www.loylykontti.fi/fi/saunas/kuopio/tahko","Sääskiniementie 560, Kuopio","indoor",true,"https://www.loylykontti.fi/fi/faq","6b798a42116bae7431607d002ec887b161158e6e7618cebcb8abb79b10a7eb28","2027-06-30",["hotTub"],[]],
      ["fi-loylykontti-tuira-oulu","Löylykontti Tuira","https://www.loylykontti.fi/en/saunas/oulu/tuira","Koskitie 58, Oulu","mixed",true,"https://www.loylykontti.fi/fi/faq","6b798a42116bae7431607d002ec887b161158e6e7618cebcb8abb79b10a7eb28","2027-04-30",["hotTub"],[]],
      ["fi-kontulan-uimahalli","Kontulan uimahalli","https://www.urheiluhallit.fi/hallit/kontula/","Ostostie 4, 00940 Helsinki","indoor",false,"https://www.urheiluhallit.fi/hallit/kontula/","f151ecd2b5b52519e5ca95fc39c3d35484a981a633778bec014b28f5629fdc47","2027-06-30",["cafe"],[["Pääallas","lap",1],["Allas 2",null,1]]],
      ["fi-jakomaen-uimahalli","Jakomäen uimahalli","https://palvelukartta.hel.fi/fi/unit/40838","Somerikkopolku 6, 00770 Helsinki","indoor",false,"https://tpr.hel.fi/TPRalusta/notification/info/3082/","6b6cec6ee74a13e63cb0713efd1f2fa61ca4a6d5a9fea3ed862d8190473a07a2","2027-06-30",["divingTower"],[["Iso allas","lap",1],["Opetusallas","teaching",1]]],
      ["fi-lauritsalan-uimahalli","Lauritsalan uimahalli","https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli","Luukkaankatu 51, 53300 Lappeenranta","indoor",false,"https://www.lappeenranta.fi/fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahallit","c1c1003161374a99d83b152c3f2a4aefa1c6790e445a4a5372d8513947cd813d","2027-06-30",["divingTower"],[["Pääallas","lap",1],["Allas 2",null,1]]],
      ["fi-norrvallan-uimahalli","Norrvallan uimahalli","https://www.folkhalsan.fi/fi/toimipaikkamme/norrvalla","Vöyrintie 305-307, 66600 Vöyri","indoor",false,"https://www.vora.fi/fi/palvelut/liikunta-ja-urheilu/norrvallan-uimahalli/","08b59176452297a2748ceca4c66b59cb2027e64f490bec80fb2e18f1c781c932","2027-06-30",["divingTower"],[["Pääallas",null,1],["Pienempi allas","leisure",1],["Kylmäallas","leisure",1]]],
      ["fi-kuhmon-uimahalli","Kuhmon uimahalli","https://api.lipas.fi/v1/sports-places/505862","Kuntokatu 1, 88900 KUHMO","indoor",false,"https://visitkuhmo.fi/nae-ja-koe/aktiviteetit/liikuntapaikat/kaupungin-kuntosalit/","cdd1800745e1220f43046a8fbe9ee8aa0305abd4dbf629b0b98dd1d3c059fa8f","2027-06-30",["gym"],[["Pääallas","lap",1],["Allas 2",null,1]]],
      ["fi-kuhmon-uimahalli","Kuhmon uimahalli","https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/","Kuntokatu 1, 88900 KUHMO","indoor",false,"https://visitkuhmo.fi/nae-ja-koe/aktiviteetit/liikuntapaikat/kaupungin-kuntosalit/","cdd1800745e1220f43046a8fbe9ee8aa0305abd4dbf629b0b98dd1d3c059fa8f","2027-06-30",["gym"],[["Pääallas","lap",1],["Allas 2",null,1]]],
      ["fi-sinetan-saunahuone-rovaniemi","Sinetän Saunahuone","https://saunahuone.fi/aloitussivu/sauna-1","Jaarasenharjuntie 5, 97220 Sinettä","indoor",false,"https://saunahuone.fi/aloitussivu/sauna-1","d3b01420b4f4032ce0936104b723cdc029cfd21f48ad732f001a07318ec8f580","2027-06-30",["gym","hotTub"],[["Kylmäallas (lämpötila vaihtelee sään mukaan)","leisure",1]]],
      ["fi-hellnas-marina-sauna-voyri","Hellnäs Marina sauna","https://www.vora.fi/","Hamnvägen 15, 66710 Kaitsor","mixed",false,"https://hellnasmarina.com/bastu","5d0d0cdc18880d4c40b1d33aeaf740744213e344759ba0cc00880d18ed17a991","2027-06-30",["gym"],[]],
      ["fi-mallassauna-oulu","Mallassauna","https://mallassauna.fi/","Pikisaarentie 15, 90100 Oulu","mixed",false,"https://mallassauna.fi/","afde8928e2f30f320ccb53de1de193a247f58e0df4446ec1c9006acec7d7ee59","2027-06-30",["gym"],[]],
      ["fi-allas-pool","Allas Pool","https://allaspool.fi/","Katajanokanlaituri 2 A, 00160 Helsinki","outdoor",false,"https://www.allaspool.fi/studio/","2215b53d082033c9414acc956d7a34bf28fd6bd99e2ff7f340eda1870a69fe06","2027-06-30",["gym"],[["Lämminvesiallas","lap",1],["Merivesiallas","leisure",1],["Lastenallas","leisure",1]]],
      ["fi-sarvijoen-maauimala","Sarvijoen maauimala","https://api.lipas.fi/v1/sports-places/98166","Eemelintie 1, 66340 Sarvijoki","outdoor",false,"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/sarvijoen-maauimala/","56aebed754708dfa20e9da3a2f2219943e21d1036c6252b0169adc9c6c779003","2027-06-30",["divingTower"],[["Iso allas","leisure",1],["Pieni allas","leisure",1]]],
      ["fi-sarvijoen-maauimala","Sarvijoen maauimala","https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/sarvijoen-maauimala/","Eemelintie 1, 66340 Sarvijoki","outdoor",false,"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/sarvijoen-maauimala/","56aebed754708dfa20e9da3a2f2219943e21d1036c6252b0169adc9c6c779003","2027-06-30",["divingTower"],[["Iso allas","leisure",1],["Pieni allas","leisure",1]]],
      ["fi-narvijoen-maauimala","Närvijoen maauimala","https://api.lipas.fi/v1/sports-places/98169","Mäntylänkuja 36, 66370 Närvijoki","outdoor",false,"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/narvijoen-maauimala/","856b150e5d7dd71c157991d30b5b1681f36d22565c8b8b58c3517796700997ef","2027-06-30",["divingTower"],[["Uima-allas","leisure",1]]],
      ["fi-narvijoen-maauimala","Närvijoen maauimala","https://www.narvijoki.com/vapaa-ajanalue/","Mäntylänkuja 36, 66370 Närvijoki","outdoor",false,"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/narvijoen-maauimala/","856b150e5d7dd71c157991d30b5b1681f36d22565c8b8b58c3517796700997ef","2027-06-30",["divingTower"],[["Uima-allas","leisure",1]]],
      ["fi-lykynlammen-saunamaailma-kontiolahti","Lykynlammen saunamaailma","https://www.lykynlampi.fi/","Onttolantie 94, 80510 Onttola","mixed",false,"https://www.lykynlampi.fi/saunamaailma","a88affa14a58e6d3068a2dc57bd11c5879c49b0f93efabaf3a918899f31504b8","2027-04-30",["gym"],[]],
      ["fi-ukonlinnan-saunakyla-imatra","Ukonlinnan saunakylä","https://metsaterapiakeskus.fi/ukonlinna/ukonlinnan-saunakyla/","Ukonlinnanpolku 7, 55420 Imatra","mixed",false,"https://metsaterapiakeskus.fi/ukonlinna/ukonlinnan-saunakyla/","32f299374136e93180bfcdfb7d92e2f411eeb5df8fec26b4f3eb6653f4c09138","2027-06-30",["gym"],[]],
      ["fi-rukatonttu-kuusamo","Rukatonttu","https://rukatonttu.fi/sauna/","Hiihtostadionintie 1, 93825 Rukatunturi","indoor",false,"https://rukatonttu.fi/sauna/","c85ab774f9770ede31f6abc05bd06879690309cbc4c236eb2da55af2103a58db","2027-06-30",["gym"],[]],
      ["fi-varjolan-savusauna-laukaa","Varjolan savusauna","https://www.varjola.com/en/front-page","Vilppulantie 51, 41370 Kuusa","mixed",false,"https://www.varjola.com/sauna/avoimet-saunaillat","aec5bcccd62ad99e34bb4d72df0ee355f2db5f5d7377aacf3e46ce93d7d1dd5f","2027-06-30",["gym"],[]],
      ["fi-base-eat-heat-kuusamo","BASE Eat & Heat","https://www.baseeatheat.fi/sauna-x-heat","Saaruan huippu, 93830 Rukatunturi","indoor",true,"https://www.baseeatheat.fi/sauna-x-heat","5c6cae55d68beaa9a7ce915486f13a2f3ed4ee799dd0fa4f6a7622669624cbb8","2027-06-30",["gym"],[]],
      ["fi-saraisniemen-avantouintipaikka-vaala","Säräisniemen avantouintipaikka","https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2","Ruunutörmäntie 1, 91760 Säräisniemi","outdoor",false,"https://www.vaala.fi/hyvinvointi/vapaa-aika/sisaliikuntatilat-ja-varaus/","b8125b442ae1110aeda7d5a191d312f3948bbd0b463aae77816e1621ffeec151","2027-04-30",["gym"],[]],
      ["fi-kopparon-saunat-raasepori","Kopparön saunat","https://kopparo.fi/","Fåfängöntie 57, 10600 Tammisaari","mixed",false,"https://kopparo.fi/palvelut/satama-leirinta/","b4b8accd9d20cf9c2bfaaf37bf00dd3e0caef0f2e53e8e9707739dd0724f2a08","2027-06-30",["gym"],[]],
      ["fi-olkkolan-rantasauna-savitaipale","Olkkolan rantasauna","https://olkkolanhovi.fi/","Olkkolantie 2, 54800 Savitaipale","indoor",false,"https://olkkolanhovi.fi/tapahtumat/","97d82715211679e6351ccf1607cc39b0055bb7c14a096821df7ac452707f955d","2027-06-30",["gym"],[]],
      ["fi-olkkolan-rantasauna-savitaipale","Olkkolan rantasauna","https://olkkolanhovi.fi/",null,"indoor",false,"https://olkkolanhovi.fi/tapahtumat/","97d82715211679e6351ccf1607cc39b0055bb7c14a096821df7ac452707f955d","2027-06-30",["gym"],[]],
      ["fi-kaupinojan-sauna-tampere","Kaupinojan sauna","https://talviuimarit.fi/","Kaupinpuistonkatu 1A, 33500 Tampere","indoor",false,"https://talviuimarit.fi/palvelut-2/","6a2050de8d7ecaaa5d21f47a5ec3cae8820e19cc3e046ce9f7e9157861fd2292","2027-06-30",["gym"],[]],
      ["fi-kaupinojan-sauna-tampere","Kaupinojan sauna","https://talviuimarit.fi/",null,"indoor",false,"https://talviuimarit.fi/palvelut-2/","6a2050de8d7ecaaa5d21f47a5ec3cae8820e19cc3e046ce9f7e9157861fd2292","2027-06-30",["gym"],[]],
      ["fi-vetokannaksen-talviuimapaikka","Vetokannaksen talviuimapaikka","https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/vetokannaksen-talviuimapaikka","Vantaanlaaksontie 3, 01610 Vantaa","outdoor",false,"https://www.vantaa.fi/fi/ajankohtaista/uutinen/vetokannaksen-talviuimarit-voivat-ostaa-kulkuoikeuden-pukutiloihin-tammikuuksi","47242a7dbaac254b6b199756077450f185bbc1b3e969d06f40226465b832b294","2027-01-31",["hotTub"],[]],
      ["fi-aisti-sauna-spa","AISTI Sauna & Spa","https://lehmonkarkiresort.fi/aisti-sauna-spa/","Lehmonkärjentie 180, 17320 Asikkala","mixed",true,"https://lehmonkarkiresort.fi/aisti-sauna-spa/","31f9c0003b83b295922b669e292ef2e95f3d3d9e6c98f5b3ca5fd7a0f64967df","2027-06-30",["gym"],[["Lämmitetty ulkoallas","leisure",1]]],
      ["fi-metsakylpyla-lahde-tahko","Metsäkylpylä Lähde","https://www.panoramahotel.fi/metsakylpyla/","Tahkomäentie 335, 73310 Nilsiä","outdoor",true,"https://ri-eg.com/Panorama-Landscape-Hotel","7dd900d080cfa6ede27a86734bff6dde311e0f621f3c1b7356427b77f4d8383f","2027-06-30",["divingTower"],[["Lämminvesiallas (ulkoallas)","leisure",1],["Lähdevesiallas (ulkoallas)","leisure",1],["Allaspaviljongin lämpimät altaat","leisure",3]]],
      ["fi-kumpulan-talviuintipaikka","Kumpulan rantasauna ja talviuintipaikka","https://pihtipudas.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/avantouinti/","Mummolantie 3, 44800 Pihtipudas","outdoor",false,"https://pihtipudas.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/avantouinti/","a9ec0efcdfd33b46e53537c7815255f6fa8102fd68057ab4e9862604272e1b3c","2027-04-30",["gym"],[]],
      ["fi-saunaravintola-kaihu-mikkeli","Saunaravintola Kaihu","https://mikkelipuisto.fi/saunaravintola-kaihu/","Pursialankatu 5, 50100 Mikkeli","mixed",false,"https://saunailta.blogspot.com/2025/07/saunaravintola-kaihu-mikkeli.html","b3630a6f3077d1ddc1feb2c47ee678af84fbfc7f2f54653d445b17525ffeb60b","2027-06-30",["hotTub"],[["Vilvoitteluallas (ulkoallas)","leisure",1]]],
      ["fi-villa-vihta-ikaalinen","Villa Vihta","https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot",null,"indoor",false,"https://aktiivinen.fi/blog/kohti-avantokautta/","13b28a4c7656ccfda7621e88b06cbcb06e2e4f08272bde50be53c4cd85753d51","2027-04-30",["divingTower"],[]],
      ["fi-villa-vihta-ikaalinen","Villa Vihta","https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot",null,"indoor",false,"https://www.saunafestivaalit.fi/villa-vihta/villa-vihta-varustelu","5098c371056d424353bc84c040394f6b2fc0b774354bebd13c5cd1f022424aff","2027-06-30",["gym"],[]],
      ["fi-caf-laiturin-sauna-kotka","Café Laiturin sauna","https://marinacafelaituri.fi/kylmavesiuinti/",null,"indoor",false,"https://kotkanjulkisetkiinteistot.fi/kiinteistot/meriniemen-sauna/","29201d75d6209359b3a80eb5bebd52cb924fcef8b34f5e8ac2fa6e523b36021d","2027-05-01",["gym","hotTub"],[]],
      ["fi-sipoonjoen-perinnesauna-sipoo","Sipoonjoen perinnesauna","https://saunotus.fi/","Hindsbyntie 124, 04130 Sipoo","indoor",false,"https://saunotus.fi/","3d9bc279ad640b5cde5369853d3c0c76cd4dccfbf83acd56ce4bdfef6eccacc8","2027-06-30",["gym"],[]],
      ["fi-haikusauna-muurame","Haikusauna","https://kivitasku.com/haikusauna/yleisosauna/","Kivitaskuntie 48, 40950 Muurame","mixed",false,"https://kivitasku.com/saunat-haikusauna/","e4c94b151aad9aeea7fa5a5ded76d3b2bf1cdf2edf8adc407c55926d70eabf25","2027-06-30",["gym"],[]],
      ["fi-revontulen-saunamaailma-hankasalmi","Revontulen Saunamaailma","https://revontuli.fi/en/sauna-eng/","Revontulentie 1, 41500 Hankasalmi","mixed",false,"https://revontuli.fi/sauna/","4bba117b93695a29480a3479fb20cefe4f222820a5f07fb1e827c30882e3428b","2027-06-30",["gym"],[]],
      ["fi-roiske-arctic-sauna-retreat-rovaniemi","Roiske – Arctic Sauna Retreat","https://roiskeelle.fi/products/sauna-and-ice-swimming-basic-rovaniemi","Ounasjoen itäpuolentie 21, 96900 Rovaniemi","mixed",false,"https://roiskeelle.fi/pages/faq","164512153412192c238cd1011a048a14cae5fd8adc2e4aaf739761077eaa5ecb","2027-06-30",["gym","hotTub"],[]],
      ["fi-black-sauna-kempele","Black Sauna","https://blacksauna.fi/puusauna","Moottorikuja 2, Kempele","mixed",false,"https://blacksauna.fi/info/","bfa96f94e25cffcb065f4c2953658cd9dbede8ac6718ce69a061ee555080dd31","2027-06-30",["gym"],[]],
      ["fi-marine-sauna-rauma","Marine Sauna","https://www.satamarine.fi/kahvila/","Kompintie 7, 26100 Rauma","indoor",false,"https://www.satamarine.fi/saunat/","73d99b61b050f5961d5878351a9ae27a09d41d63df4953c95cefab6fc0dd3a54","2027-06-30",["gym"],[]],
      ["fi-stansvikin-kartanon-rantasauna-helsinki","Stansvikin kartanon rantasauna","https://stansvikinkartano.fi/rantasauna/talvikausi","Stansvikintie 1, 00590 Helsinki","mixed",false,"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/ulkoilualueet/stansvikin-ulkoilualue","459a0abf1b0492f7744b8c1bf53d36c72d9f4048fc24418b51a91feb543489f1","2027-05-02",["gym"],[]],
      ["fi-nakkilan-verstaan-avantosauna","Nakkilan Verstaan avantosauna","https://www.nakkilanverstas.fi/savusauna","Pyssykankaantie 170, Nakkila","mixed",false,"https://www.nakkilanverstas.fi/savusauna","8ec6f82791abe09e864b928b56bdc808c96f8ac3488d6d3ebab440e040f388ee","2027-03-31",["gym"],[]],
      ["fi-vasatokan-avantosauna-inari","Vasatokan avantosauna","https://vasatokka.fi/ajankohtaista/vasatokan-avanto-ja-sauna/","Angelintie 696, 99870 Inari","mixed",true,"https://vasatokka.fi/ajankohtaista/vasatokka-on-hyva-kohde-tyhypaivaan/","c404256a16c28876a8083b6cdf9ccc43a4cac02882512bf61328bad0499e34b7","2027-03-27",["gym","hotTub","cafe"],[]],
      ["fi-vainolanniemen-sauna-kuopio","Väinölänniemen sauna","https://www.kuopiontalviuimarit.com/hinnat/maksu/","Väinölänniemi 26, 70100 Kuopio","indoor",false,"https://www.kuopiontalviuimarit.com/vainolanniemi/","20cc523a8f6f044527916dbb36f94548ad32d3094f88966882e7bdd04fb3f6bf","2027-05-31",["gym","hotTub","cafe"],[]],
      ["fi-maauimalan-sauna-paimio","Maauimalan sauna","https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/",null,"indoor",false,"https://www.kh3j.fi/palvelut/tilavuokraus/","9fed46b38152eac4788dd97bccf022695d5ac8fa51cd98e9ab74b42432f2a03b","2027-06-30",["gym","hotTub","cafe"],[]],
      ["fi-maauimalan-sauna-paimio","Maauimalan sauna","https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/",null,"indoor",false,"https://www.paimio.fi/uploads/2025/06/19e9e26f-uimavesiprofiili-ankkalampi-oinilan-uimaranta-2025.pdf#page=4","9b7931d0f06020fae0d048cc6e88ec84679e570bc8702f6cff184579ff29a0ca","2027-06-30",["divingTower"],[]],
      ["fi-maauimalan-sauna-paimio","Maauimalan sauna","https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/","Sähköyhtiöntie 193, Paimio","indoor",false,"https://www.kh3j.fi/palvelut/tilavuokraus/","9fed46b38152eac4788dd97bccf022695d5ac8fa51cd98e9ab74b42432f2a03b","2027-06-30",["gym","hotTub","cafe"],[]],
      ["fi-maauimalan-sauna-paimio","Maauimalan sauna","https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/","Sähköyhtiöntie 193, Paimio","indoor",false,"https://www.paimio.fi/uploads/2025/06/19e9e26f-uimavesiprofiili-ankkalampi-oinilan-uimaranta-2025.pdf#page=4","9b7931d0f06020fae0d048cc6e88ec84679e570bc8702f6cff184579ff29a0ca","2027-06-30",["divingTower"],[]],
      ["fi-kuusijarven-saunat-vantaa","Kuusijärven saunat","https://www.cafekuusijarvi.fi/saunat","Kuusijärventie 3, 01260 Vantaa","indoor",false,"https://www.cafekuusijarvi.fi/saunat","ff4759ba09b89be3c665f33ddab712558ffdbb59f9f14e6bd2a1150372414ef5","2027-06-30",["hotTub"],[]],
      ["fi-niemi-kapeen-savusauna-tampere","Niemi-Kapeen savusauna","https://www.niemikapee.fi/saunat/yleinen-saunavuoro/","Kapeenniementie 22, 34260 Terälahti","indoor",true,"https://www.niemikapee.fi/en/saunas/smoke-sauna/","2c1fad768e876ffba48e640b6b71e0684903d81583893422f55140db277f79da","2027-06-30",["gym"],[]],
      ["fi-harjun-portti-saunaranta-savonlinna","Harjun Portti Saunaranta","https://www.harjunportti.fi/saunaranta","Tuunaansaarentie 2, 58450 Punkaharju","mixed",false,"https://www.harjunportti.fi/saunaranta","1c86da12dac44a42f87f42ab45bb059dc868933d38ab0e3682ad5943bed8b475","2027-06-30",["gym"],[]],
      ["fi-hickaro-resort-kokkola","Hickarö Resort Sauna & Spa","https://www.hickaroresort.fi/saunat","Rantatie 263, 67800 Kokkola","mixed",false,"https://www.hickaroresort.fi/saunat","11af3290ecf8bf41dde82af2258f587fc9e5e4ec17d7bb5e9397c2a5acbb18a9","2027-06-30",["gym"],[]],
      ["fi-marynummen-talviuintipaikka-salo","Märynummen talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Hirvitie 92, 25250 Märynummi","mixed",false,"https://www.marynummi.fi/ulkoliikuntapuisto/","534853984d1a0a17c1cc5ae4aa44d4017865f8be26c3d4a1479b0a89b5a0a5b2","2027-04-30",["hotTub","cafe"],[]],
      ["fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo","Varvojärven uimarannan sauna- ja kokoustila","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Varvontie 478, Pertteli","indoor",false,"https://salo.fi/avantoralli/","64f4490302bac9a491ef53018719ab41a0acf98baf21c0dbf3e5997765765de7","2027-04-30",["hotTub","cafe"],[]],
      ["fi-varkauden-avantouintipaikka","Varkauden avantouintipaikka","https://varkaus.fi/fi/sivu/lajiliikunta","Wredenkatu, 78250 Varkaus","outdoor",false,"https://varkaus.fi/fi/sivu/lajiliikunta","1e607e593a6c151997a376df88e0f51d7f28d78da26141e58e05f4578954d4f4","2027-04-30",["gym","hotTub"],[]],
      ["fi-rusutjarven-talviuintipaikka-tuusula","Rusutjärven talviuintipaikka","https://bin.yhdistysavain.fi/1606782/F6xQ0va5lR5g9BKmuFOG0czV5Q/Rusutj%C3%A4rven%20talviuinnin%20TURVALLISUUSASIAKIRJA%202025-26.pdf","Hiekkarannankuja 36, 04370 Rusutjärvi","mixed",false,"https://www.rusutjarviseura.fi/rusutjarven-uimaranta/","bf3cda5a0c342b20b2672cc4e6a29632eb3cf4524b997a1172ec7c8c367d61ee","2027-04-30",["gym","hotTub"],[]],
      ["fi-niksaaren-talviuintipaikka-salo","Niksaaren talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Niksaarentie 340, 25640 Förby","mixed",false,"https://tiiranta.fi/sauna/","386c76a2f1ab0004e1550769f4aaee2d558dbf4ff8ce716bfab9fb09954c20d1","2027-04-30",["hotTub","cafe"],[]],
      ["fi-harjanvatsan-talviuintipaikka-salo","Härjänvatsan talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Silvantie 2, 25390 Kiikala","mixed",false,"https://kohteet.visitsalo.fi/harjanvatsan-uimaranta/","84ad1fd6be7e3046bec0cb82536d8b2f44dbea88913b7338f36ed1adc60289ed","2027-04-30",["hotTub","cafe"],[]],
      ["fi-naarjarven-talviuintipaikka-salo","Naarjärven talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Uimarannantie 245, 25540 Knaapila","mixed",false,"https://kohteet.visitsalo.fi/naarjarven-uimaranta/","46e16825393e4e3a993f5432c366d62a9b33c500a4c36b6fc378b28236ec3ee2","2027-04-30",["hotTub","cafe"],[]],
      ["fi-kuusjoen-sauna-salo","Kuusjoen sauna","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Järvitie 91, Kuusjoki","indoor",false,"https://kohteet.visitsalo.fi/nummijarven-uimaranta/","05f1ad1d6b52dfc8962da837fef894bc19e21d616565f755a02017a119837eac","2027-04-30",["gym","hotTub"],[]],
      ["fi-keitelen-avantouintipaikka","Keiteleen avantouintipaikka","https://keitele.fi/hyvinvointi-ja-vapaa-aika/liikunta/liiku-ulkona/avantouinti/","Laituritie 4, 72600 Keitele","outdoor",false,"https://keitele.fi/hyvinvointi-ja-vapaa-aika/liikunta/liiku-ulkona/avantouinti/","5952ad215c31b7c953f7a724189e0d875dfd0f68cd254faeb55f09ca2cf45998","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-hayrylan-avantouintipaikka","Häyrylän avantouintipaikka","https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/ulkoliikuntapaikat/","Satamatie 60, 44300 Konnevesi","outdoor",false,"https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/ulkoliikuntapaikat/","ffb5cf28e309ad7a0de91ddaef04cdb0c90965f8c0c4bf2d3142c9d857acb24f","2027-04-30",["gym","hotTub","cafe"],[["Luonnonveden yhdensuuntainen 25 m uintimatka (avantotilanne varmistettava)",null,1]]],
      ["fi-santtion-talviuintipaikka-uusikaupunki","Santtion talviuintipaikka","https://uudenkaupunginvesi.fi/fi/kohteet/santtion-laiturin-avanto","Kalalokkikuja 14, 23500 Uusikaupunki","outdoor",false,"https://www.suomi.fi/palvelut/palvelupiste/santtion-talviuintipaikka-uudenkaupungin-kaupunki/7a28e8e5-da27-42a5-a506-e2ff682e43c8","fc66ad88daf77ef3d61ce919ef10fa5ea3c3f69ef2614e50b29aeeb86319ba77","2027-04-16",["gym","hotTub","cafe"],[]],
      ["fi-furuvikin-rantasauna-helsinki","Furuvikin rantasauna","https://saunat.fi/public-sauna-shifts","Furuvikintie 5, 00870 Helsinki","indoor",true,"https://villafuruvik.fi/furuvikin-rantasauna/rantasauna_saapumisohjeet/","80e97881c6cd836219a50add18fa6e6b87d02fb9a80e6e93d874dde33388bb3b","2027-06-30",["divingTower"],[]],
      ["fi-kuusijarven-talviuimapaikka","Kuusijärven talviuimapaikka","https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-talviuimapaikka","Kuusijärventie 3, 01260 Vantaa","outdoor",false,"https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-talviuimapaikka","0ebe117da77109886235b8cde74184ac03b9f2661607b5bafae053dc688754fc","2027-05-15",["sauna","hotTub"],[]],
      ["fi-vihkosaaren-talviuintipaikka","Vihkosaaren talviuintipaikka","https://ii.fi/liikunta-leikkipaikat-ja-luontokohteet","Illinsaarentie 18, 91100 Ii","outdoor",false,"https://ii.oncloudos.com/cgi/DREQUEST.PHP?id=2025635-7&page=meetingitem","a65201091b5f7cd6e7f201ad77d11078568a4848f90a3b25478c8545e1cc35f1","2027-04-30",["gym","hotTub","cafe"],[["Luonnonveden uintirata (4 köysillä erotettua rataa; talven käytössä olevat radat varmistettava)","lap",1]]],
      ["fi-kallijarven-avantouintipaikka","Kallijärven avantouintipaikka","https://www.keminmaa.fi/vapaa-aika/liikunta-ja-luonto/uinti/avantouinti/","Järventaustantie 10, Keminmaa","outdoor",false,"https://www.keminmaa.fi/vapaa-aika/liikunta-ja-luonto/uinti/avantouinti/","477de7b2b58e53c0f38148deaa042b0ffe9f92f22c4c183e111324b96eaf7a3a","2027-05-31",["sauna","hotTub","gym","cafe"],[]],
      ["fi-inra-majan-sauna-hausjarvi","INRA-majan sauna","https://www.rinva.fi/inra-maja/","Uimalantie 27, 12310 Ryttylä","mixed",false,"https://www.rinva.fi/inra-maja/","c6b88069b8f977393cef40ce01e089bc93ec6a3c92923d04ffd4fd37bd94bece","2027-06-30",["gym"],[]],
      ["fi-elonkierron-savusauna-jokioinen","Elonkierron savusauna","https://www.elonkierto.fi/2026/11/26/savusaunailta-6/","Ojaistentie 40, 31600 Jokioinen","mixed",false,"https://www.elonkierto.fi/savusauna-2/","fb13a468df5c81d5c63b9f15d591002384c4e7c1a915fe0fe1a2fe020416e158","2027-06-30",["gym","hotTub"],[]],
      ["fi-pereensaaren-sauna-pirkkala","Pereensaaren sauna","https://pereensaarensauna.fi/","Pereensaarentie 43, 33950 Pirkkala","mixed",false,"https://pereensaarensauna.fi/info/","579e7ebdaabe4db3346d763c43d5fb41ae015027e0d8e5ae616971e4cff0eaed","2027-06-30",["divingTower"],[]],
      ["fi-rauha-sauna-lounge-pori","Rauha Sauna & Lounge","https://rauhasauna.fi/sauna-ja-lounge/paasymaksut/","Raatimiehenranta 1, 28100 Pori","mixed",false,"https://rauhasauna.fi/sauna-ja-lounge/tilat-ja-palvelut/","a57ef868e1730d4dbdd78b824223ff990c3986ad4cf995a32bb77fb41ad4b34b","2027-06-30",["gym","hotTub"],[]],
      ["fi-vartiokylan-talviuintipaikka-helsinki","Vartiokylän talviuintipaikka","https://www.vrvk.fi/talviuinti-2024-2025","Varjakanvalkama 21 A, 00950 Helsinki","outdoor",false,"https://paatokset.hel.fi/fi/asia/hel-2025-014528/e36566fa-ece3-4ccf-9245-40b06cabe7f9?decision=e36566fa-ece3-4ccf-9245-40b06cabe7f9","1bcb6da1dfe667d7f045cb670bdb6fd16cd62e6b94b571a9a99540a2e356f54b","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-kinkamon-pirtin-savusauna-keuruu","Kinkamon pirtin savusauna","https://kinkamonpirtti.fi/en_US/smoke-sauna-shift","Kinkamontie 80, 42700 Keuruu","mixed",false,"https://kinkamonpirtti.fi/fi_FI/saunat/savusaunavuoro-2","d0659a8529b46fae29a7c6503ff75aaa40654d9d30fecc220d26ff1b7bf3c4c5","2027-06-30",["gym","hotTub"],[]],
      ["fi-ouluntullin-avantosaunat","Ouluntullin Avantosaunat","https://www.montunsaunacafe.fi/","Kokkokankaantie 414, 90450 Kempele","outdoor",false,"https://www.montunsaunacafe.fi/usein-kysytyt-kysymykset","bd1bff7129be88a00769aa1ee8cf8a748815f8f7e6881f39c92fa62f148753ac","2027-04-30",["gym","hotTub"],[]],
      ["fi-herralan-kylasauna","Herralan kyläsauna","https://kylmarinki.weebly.com/","Könnintie 27A, 60800 Ilmajoki","outdoor",false,"https://vello.fi/kylasauna","e3988993429a394f01463aaaedb6f95e3c95358227ffe6689a0fb12077daf2f8","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-solvallan-rantasaunat","Solvallan rantasaunat","https://saunat.fi/lippu/solvallan-rantasaunat/","Nuuksiontie 82, 02820 Espoo","indoor",true,"https://www.solvalla.fi/fi/rantasauna","50dc28e5ff6a03b36c134928a5ee4692dff569a13a411fc75316986c74640914","2027-06-30",["gym","hotTub"],[]],
      ["fi-dyynin-sauna-hanko","Dyynin sauna","https://www.dyynihanko.fi/sauna","Tulliniemen Rantapolku 11, 10940 Hanko","mixed",true,"https://www.dyynihanko.fi/sauna","fe17f2ac4889c9d6a16cb7d33d59f0b30c15719b5e1c3013bba7ba9a3e6d9b7e","2027-06-30",["gym"],[]],
      ["fi-tommolansalmen-rantasauna-mantyharju","Tommolansalmen puulämmitteinen rantasauna","https://www.tommolansalmi.fi/vanha_sivusto/traditional_sauna_en.html","Kouvolantie 2216, 52700 Mäntyharju","mixed",true,"https://www.tommolansalmi.fi/palvelut/lomakeskuspalvelut/puusauna/","2e1db3ed6eccc57f69037a6c45c92df6a54f7f664df9f8a51657bd57e1309ce5","2027-06-30",["gym","hotTub"],[]],
      ["fi-tommolansalmen-sahkorantasauna-mantyharju","Tommolansalmen sähkölämmitteinen rantasauna","https://www.tommolansalmi.fi/vanha_sivusto/sauna_en.html","Kouvolantie 2216, 52700 Mäntyharju","mixed",true,"https://www.tommolansalmi.fi/palvelut/lomakeskuspalvelut/rantasauna/","63c68183cf5eff472b9bb972a7374e0f14ed059df10e3a4a15d1156eae2f6a3c","2027-06-30",["gym","hotTub"],[]],
      ["fi-urpolan-kartano-viikinkisauna-humppila","Viikinkisaunan Saunamaailma","https://www.urpolankartano.fi/in-english/saunas/","Perkiöntie 14, 31640 Humppila","mixed",true,"https://www.urpolankartano.fi/saunat/","26679eb6507cb81f6bcccbf7949482f2af32f90642fdb6c792ff91b5a6265777","2027-06-30",["gym"],[]],
      ["fi-tupaswillan-savusauna-laukaa","Tupaswillan savusauna","https://www.tupaswilla.fi/en","Ränssintie 5, 41370 Kuusa","mixed",true,"https://tupaswilla.fi/sauna/","df8fbe0d799dfacbc1f48effdcff05e00a62f81c023b8e630f178b64cbc70d9f","2027-06-30",["gym"],[]],
      ["fi-tervanokan-sauna","Tervanokan sauna","https://www.tervanokansatama.com/","Tervanokantie 10, 04400 Järvenpää","mixed",true,"https://www.tervanokansatama.com/sauna","b47fcc5506a911e917e0fbd231d5e8cc9bb6e1da5af8eaf8652774ca51e156a4","2027-04-30",["gym"],[]],
      ["fi-cafe-kaijan-sauna","Café Kaijan sauna","https://www.cafekaija.fi/","Marjaniementie 821, 90480 Hailuoto","indoor",true,"https://www.cafekaija.fi/","580c9b67d5b0141fc81d8cff5276b1486a0dd74101f74ddef8afe3260cac7075","2027-06-30",["hotTub","gym"],[]],
      ["fi-helenansaaren-sauna-parikkala","Helenansaaren sauna","https://www.suomi.fi/palvelut/palvelupiste/helenansaari-parikkalan-kunta/0bb60b0c-9172-465e-a061-c83a4f8a5c21","Helenansaarenkuja 4, 59100 Parikkala","mixed",true,"https://parikkala.fi/asuminen-ja-ymparisto/kunnan-vuokrattavat-tilat/helenansaari/","ea11f4e81dbd8fd4cf9f6e9e5034750dd1ce9755e4a73a4f2e27aefb8a6d9a0c","2027-06-30",["hotTub","gym","cafe"],[]],
      ["fi-retrosauna-uurainen","RetroSauna","https://uurainen.fi/wp-content/uploads/2025/04/Tilavarausten-OHJEET25.pdf",null,"indoor",true,"https://varaus.asio.fi/onlinekalenteri/uurainen/guest.php?ctila=15&kt=tila&laji=Retro-Sauna","3419e7cfff6febc8ab6a7c695fd95a5590564aa94549f5b4f89ea8cacce3c697","2027-06-30",["gym","hotTub","cafe","divingTower"],[]],
      ["fi-saariselan-sauna","Saariselän Sauna","https://www.saariselkavillas.fi/saariselansauna/","Koivupolku 1, 99830 Saariselkä","mixed",false,"https://www.saariselkavillas.fi/saariselansauna/","7a49af7378bda23622b08f468e4e59c5c7fb5423c727a14cb7403b510b86c774","2027-06-30",["divingTower"],[["Drop-poreallas","leisure",1],["Kylmäallas ulkona","leisure",1]]],
      ["fi-uusi-sauna-helsinki","Uusi Sauna","https://uusisauna.fi/","Välimerenkatu 10, Helsinki","indoor",false,"https://finlandnaturally.com/sauna/uusi-sauna-a-modern-neighborhood-sauna-in-helsinkis-jatkasaari/","444a0469399f820aa6763c4c278f15272300e1ba99b8a394624b33963ef0c346","2027-06-30",["divingTower"],[]],
      ["fi-rajaportin-sauna-tampere","Rajaportin sauna","https://www.rajaportinsauna.fi/sauna.html","Pispalan valtatie 9, 33250 Tampere","indoor",false,"https://hmk-henri.blogspot.com/2023/03/saunaharrastus.html","a16e5bdcd0046ab60ead28bfbcd3de10483c72c9882ff5a9c90912732537f923","2027-06-30",["divingTower"],[]],
      ["fi-sauna-hermanni-helsinki","Sauna Hermanni","https://www.saunahermanni.fi/","Hämeentie 63, 00550 Helsinki","indoor",false,"https://kellysamantha.com/travel/the-great-helsinki-sauna-crawl","7833ca93e78bfb7f398d35d60a23917537422f67a6362feda5d3b2aa08e4ec0e","2027-06-30",["divingTower"],[]],
      ["fi-kotiharjun-sauna-helsinki","Kotiharjun sauna","https://www.kotiharjunsauna.fi/","Harjutorinkatu 1, 00500 Helsinki","indoor",false,"https://www.tango.fi/en/event-details/hmw-goes-queer","16fac1791bc0180f58e38bd31acc189ef471c3c81f06ea8df7be50efd34ad4b1","2027-06-30",["divingTower"],[]],
      ["fi-kiperin-talviuintipaikka-eura","Kiperin talviuintipaikka","https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/","Kiperintie 83, Eura","mixed",false,"https://maaseutu.fi/tarina/eupapapat-toivat-avantouinnin-euraan-kunnan-ja-leader-tuen-avulla/","43e766ece2dab4783789f2c317fc334807a9cbc6a01e95555a9d7a6048861c00","2027-04-30",["divingTower"],[]],
      ["fi-tenhonperan-rantasauna-rauma","Tenhonperän rantasauna","https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","Santperäntie 88, Rauma","indoor",false,"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","f5f299399698469db0210286592c070d7757148477935f75e9d600733aabdb4d","2027-06-30",["divingTower"],[]],
      ["fi-noitajarven-rantasauna-rauma","Noitajärven rantasauna","https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","Noitajärventie 80, Vermuntila","indoor",false,"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","f5f299399698469db0210286592c070d7757148477935f75e9d600733aabdb4d","2027-06-30",["divingTower"],[]],
      ["fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo","Varvojärven uimarannan sauna- ja kokoustila","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Varvontie 478, Pertteli","indoor",false,"https://kohteet.visitsalo.fi/varvojarven-uimaranta/","35d1fa0357cf39799318e969fa6055ad8a8ee240092ebe8ef3079e25f75348b5","2027-04-30",["divingTower"],[]],
      ["fi-marynummen-talviuintipaikka-salo","Märynummen talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Hirvitie 92, 25250 Märynummi","mixed",false,"https://kohteet.visitsalo.fi/marynummen-uimaranta/","3f7f0329b4ed7591e593831c26a9613eef9743c77c3d470064384a8e301b0329","2027-04-30",["divingTower"],[]],
      ["fi-niksaaren-talviuintipaikka-salo","Niksaaren talviuintipaikka","https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","Niksaarentie 340, 25640 Förby","mixed",false,"https://kohteet.visitsalo.fi/niksaaren-sauna/","7df38e70826b7db34b8003ad030aa16a92a3e08dfbb88ef5d9e98696d1879b09","2027-04-30",["divingTower"],[]],
      ["fi-valkealatalon-rantasauna","Valkealatalon rantasauna","https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/valkealatalon-uimahalli/","Toikkalantie 5, 45370 Valkeala","mixed",false,"https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/","60d07a98a8c01977c1d41951204901feb2c5c6277a074d15b544ee4159fe6d3b","2027-04-30",["divingTower"],[]],
      ["fi-saunaravintola-kaihu-mikkeli","Saunaravintola Kaihu","https://mikkelipuisto.fi/saunaravintola-kaihu/","Pursialankatu 5, 50100 Mikkeli","mixed",false,"https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu","1e6a615c01001425c921a67fa2c130f70df1db0f3a9d2fe60d09446acac37315","2027-06-30",["divingTower"],[]],
      ["fi-saunaravintola-kaihu-mikkeli","Saunaravintola Kaihu","https://mikkelipuisto.fi/saunaravintola-kaihu/","Pursialankatu 5, 50100 Mikkeli","mixed",false,"https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu","1e6a615c01001425c921a67fa2c130f70df1db0f3a9d2fe60d09446acac37315","2027-06-30",["divingTower"],[["Vilvoitteluallas (ulkoallas)","leisure",1]]],
      ["fi-paljakka-saunapiha","Paljakka Saunapiha","https://paljakka.fi/en/company/sauna-garden/","Hoikanvaarantie, 89140 Kotila","outdoor",false,"https://www.lakeresortpaljakka.fi/saunapiha/","54a1e781fdd9a56d47b47d67be1020d50e08a24f4320235193e0948e94239054","2027-06-30",["divingTower"],[]],
      ["fi-rantalan-sauna-lempaala","Rantalan Sauna","https://rantalansaunalle.fi/","Ruodasjärventie 50, 37560 Lempäälä","mixed",false,"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/uimarannat/","189473a7ebfa4ec079b0c086cfbff8a2b4623f5472138ab9b835270614fa6213","2027-04-30",["divingTower"],[]],
      ["fi-kakola-spa","Kakola Spa","https://kakolaspa.fi/info/","Graniittilinnankatu 2 F, 20100 Turku","indoor",false,"https://kakolaspa.fi/spa/","051e28ed5d26e77acc8d171dff34bf58479cdadce5a4913b5f8df9dc55eb8bdf","2027-06-30",["hotTub"],[["Pääallas","leisure",1],["Suola-allas","leisure",1],["Kylmävesiallas","leisure",1],["Lämminvesiallas","leisure",1]]],
      ["fi-sahanlammen-talviuintipaikka","Sahanlammen talviuintipaikka","https://www.seinajoki.fi/avantouintikausi-on-alkanut-sahanlammella/","Vapaudentie 4, 60100 Seinäjoki","outdoor",false,"https://www.suomi.fi/palvelut/palvelupiste/sahanlammen-uimaranta-seinajoen-kaupunki/80e62d88-8d44-47bc-80d5-8b74dd42e2e7","3961ec354172972d1ac69d37646efbbfe2f7c65affb36e7beebd908c64eba356","2027-04-30",["divingTower"],[]],
      ["fi-sotkamon-talviuintipaikka","Sotkamon talviuintipaikka","https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","Niemeläntie 1 A, 88600 Sotkamo","outdoor",false,"https://www.sotkamo.fi/uutiset/talviuintikausi-alkaa-1-10-2026/","cd359e49d180117ef0548698bfd615d39e9901e03c3c14cc6fb09cb75304d14c","2027-05-31",["divingTower"],[]],
      ["fi-vaasan-sisasataman-avantouintipaikka","Sisäsataman avantouintipaikka","https://www.vaasa.fi/en/outdoors-and-nature/sea-and-shores/the-winter-swimming-area-in-vaasas-inner-harbour/","Hietasaarenkatu, 65100 Vaasa","outdoor",false,"https://www.sttinfo.fi/tiedote/72437277/sisasataman-avantouintipaikka-aukeaa-611?lang=fi&publisherId=67975446","2273adafc3173957e6bf616e5e83d5f694a2061f6a9417720a5c6a1e9cfd5f2d","2027-04-30",["divingTower"],[]],
      ["fi-eskolan-maauimala","Eskolan maauimala","https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/","Leppilammentie 11, 69150 Eskola","outdoor",false,"https://kannus.fi/asuminen-ja-ymparisto/kadut-tiet-ja-yleiset-alueet/uimapaikat/","86a686ef5b2dda28cd08f3f605a50b03643fa42c05aebe34d2d86c9b5f354abd","2027-05-31",["gym"],[]],
      ["fi-eskolan-maauimala","Eskolan maauimala","https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/","Leppilammentie 9, 69150 Eskola","outdoor",false,"https://kannus.fi/asuminen-ja-ymparisto/kadut-tiet-ja-yleiset-alueet/uimapaikat/","86a686ef5b2dda28cd08f3f605a50b03643fa42c05aebe34d2d86c9b5f354abd","2027-05-31",["gym"],[]],
      ["fi-lempoisten-uimala-ja-avanto-lempaala","Lempoisten uimala ja avanto","https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/lempoisten-uimala-ja-avanto/","Nokkatie 5 A, 37500 Lempäälä","mixed",true,"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/uimarannat/","189473a7ebfa4ec079b0c086cfbff8a2b4623f5472138ab9b835270614fa6213","2027-06-30",["divingTower"],[]],
      ["fi-saunakeskus-lempea-sulkava","Saunakeskus Lempeä","https://tiittalankartano.fi/saunakeskus-lempea","Alanteentie 3, 58700 Sulkava","mixed",false,"https://tiittalankartano.johku.com/fi_FI/saunat/maisemasauna-uitto-2h-perhelippu","5c7f26f2c9d9725b35d949c50309e75cc5f06444c7c3aca1ec8d3626818b407e","2027-06-30",["hotTub","gym"],[]],
      ["fi-arctic-sauna-world","Arctic Sauna World","https://harriniva.fi/en/arctic-sauna-world/","Jerisjärventie 91, 99300 Muonio","indoor",false,"https://harriniva.fi/en/arctic-sauna-world/?mode=winter","8a2b005bd9f6802a162042ffa6e1623bd4f621fbd69fbc85cd502352ab6d7649","2027-04-11",["hotTub","gym"],[]],
      ["fi-visulahden-vesipuisto","Visulahden vesipuisto","https://www.visulahti.fi/","Visulahdentie 1, 50180 Mikkeli","outdoor",false,"https://www.visulahti.fi/attraction/uima-altaat/","dff79f6949fb5cb221fc633c6b48ca773d5a6b15110997faca4765373e2bdd26","2027-06-30",["hotTub"],[["Vesipuiston altaat (säästä riippuen)","leisure",1]]],
      ["fi-saraisniemen-avantouintipaikka-vaala","Säräisniemen avantouintipaikka","https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2","Ruunutörmäntie 1, 91760 Säräisniemi","outdoor",false,"https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2","872de798229c9857e0c758e8f0676a56bf52586137a5de14bad3b31922601427","2027-04-30",["sauna","hotTub"],[]],
      ["fi-munkkiniemen-talviuintipaikka-helsinki","Munkkiniemen talviuintipaikka","https://www.munkkiniemenavantouimarit.com/hae-j%C3%A4seneksi","Munkkiniemenranta 44, 00330 Helsinki","outdoor",false,"https://www.hel.fi/static/ymk/uimavedet/uimavesiprofiili-munkkiniemi.pdf","7932f76e46896f89bdf85b71149b71c3185cc169b08d478d06088908bcc8ba0a","2027-04-30",["divingTower"],[]],
      ["fi-rastilan-talviuintipaikka-helsinki","Rastilan talviuintipaikka","https://helsinginlatu.fi/talviuinti-rastilassa/","Vuoraitti 2, 00980 Helsinki","outdoor",false,"https://www.hel.fi/static/ymk/uimavedet/uimavesiprofiili-rastila.pdf","6a1ce88cab63c194da3d01f6ff0e9144ad9c8f069a3f26b94a2d8960bbb9537d","2027-04-30",["divingTower"],[]],
      ["fi-vetokannaksen-talviuimapaikka","Vetokannaksen talviuimapaikka","https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/vetokannaksen-talviuimapaikka","Vantaanlaaksontie 3, 01610 Vantaa","outdoor",false,"https://www.vantaa.fi/sites/default/files/document/Uimavesiprofiili_Vetokannas_2026.pdf","3faed37404f7910232a8c9e62f1c6b33e94b7454124e9f004f5ff1bcf1486513","2027-04-30",["divingTower"],[]],
      ["fi-kuusijarven-talviuimapaikka","Kuusijärven talviuimapaikka","https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-talviuimapaikka","Kuusijärventie 3, 01260 Vantaa","outdoor",false,"https://www.vantaa.fi/sites/default/files/document/Uimavesiprofiili_Kuusij%C3%A4rvi_2026.pdf","2babdc11ea2bbc93238755e4bc84d675b59c49ccd491d4ec0f84b4289cb961c9","2027-04-30",["divingTower"],[]],
      ["fi-hanikan-talviuintipaikka-espoo","Hanikan talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/73337","Suvisaarentie 9, 02380 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Hanikan_uimaranta_saavutettava_0.pdf","19ca8785b3517edda29248027a2193bbded53bec41f73a12489231852a5f9cb7","2027-05-31",["divingTower"],[]],
      ["fi-haukilahden-talviuintipaikka-espoo","Haukilahden talviuintipaikka (Mellsten)","https://www.espoo.fi/fi/toimipisteet/44522","Mellstenintie 6, 02170 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Haukilahden_uimaranta_saavutettava_0.pdf","1c6f61b9bc40ba63839bc85f2deefae59cd6c042c52b6a259ad6310ce05a1df7","2027-05-31",["divingTower"],[]],
      ["fi-westendin-talviuintipaikka-espoo","Westendin talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/67840","Westendintie 4, 02160 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Westendin_uimaranta_saavutettava.pdf","ec2cbce8c71affaac902a08d8ff3f61606854bb992a8215aa7e1b314c80cdac7","2027-05-31",["divingTower"],[]],
      ["fi-laaksolahden-talviuintipaikka-espoo","Laaksolahden talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44509","Lähdepurontie 1, 02720 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Laaksolahden_uimaranta_saavutettava.pdf","dd351f985e25c06ec4a3bc19186eee21176db94deea5cbf43cd3e64fc869d340","2027-05-31",["divingTower"],[]],
      ["fi-klobbenin-talviuintipaikka-espoo","Klobbenin talviuintipaikka (Soukka)","https://www.espoo.fi/fi/toimipisteet/44521","Soukanlahdentie 15, 02360 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Klobbenin_uimaranta_saavutettava.pdf","d4d1687892f0e3abeb266996cb721ae9437dec76a4ccc822eba6010f385776fd","2027-05-31",["divingTower"],[]],
      ["fi-kivenlahden-talviuintipaikka-espoo","Kivenlahden talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44545","Merivalkama 11, 02320 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Kivenlahden_uimaranta_saavutettava.pdf","2697f188effc95441aefa22bd572ece21be2c84f6be613522b3ac8c46b25b39f","2027-05-31",["divingTower","hotTub"],[]],
      ["fi-matinkylan-talviuintipaikka-espoo","Matinkylän talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44523","Koukkuniementie 1, 02230 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Matinkyl%C3%A4n_uimaranta_saavutettava.pdf","9072828a27512e8f85934bbb67b1a0db3bdd86804ead062df47e7ab578d8c4fd","2027-05-31",["divingTower","hotTub"],[]],
      ["fi-oittaan-talviuintipaikka-espoo","Oittaan talviuintipaikka","https://www.espoo.fi/fi/toimipisteet/44524","Kunnarlantie 33-39, 02740 Espoo","outdoor",false,"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Oittaan_uimaranta_saavutettava.pdf","7ec0d5eb4fd3f0dce4194ab9a90728b8f8382fe146fdb54a859e27f5458baa60","2027-05-31",["divingTower","hotTub"],[]],
      ["fi-petreliuksen-uimahalli","Petreliuksen uimahalli","https://www.turku.fi/petreliuksen-uimahalli","Ruiskatu 2, 20720 TURKU","indoor",false,"https://www.turku.fi/en/petrelius-swimming-hall/pools-facilities-and-services-petrelius-swimming-hall","b90a8735b95d4fa03e1f57d01ccab671794f495ea8cf8d978f86f721f9b6f9e5","2027-06-30",["cafe"],[["Pääallas","lap",1]]],
      ["fi-kaupunkisillan-maauimala","Kaupunkisillan maauimala","http://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/virkistys-ja-ulkoilu1/uimarannat/","Ahdenkallionkatu 29-31, 05820 Hyvinkää","outdoor",false,"https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/virkistys-ja-ulkoilu1/uimarannat/","db7511c6115410de6ec4ca04a423bee413f90d3852dea32754bddc765adbf3c8","2027-06-30",["sauna","hotTub","divingTower"],[["Pääallas",null,1]]],
      ["fi-ahveniston-maauimala","Ahveniston maauimala","https://api.lipas.fi/v1/sports-places/515409","Olympiakatu 18-20, 13130 Hämeenlinna","outdoor",false,"https://www.appara.fi/ahveniston-maauimala","dc15ddd403f212f0b5cd414834ea8c525f07d8466044442236956d962a6781ce","2027-06-30",["sauna"],[["Pääallas","lap",1]]],
      ["fi-eskolan-maauimala","Eskolan maauimala","https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/","Leppilammentie 11, 69150 Eskola","outdoor",false,"https://kannus.fi/asuminen-ja-ymparisto/kadut-tiet-ja-yleiset-alueet/uimapaikat/","86a686ef5b2dda28cd08f3f605a50b03643fa42c05aebe34d2d86c9b5f354abd","2027-05-31",["hotTub","cafe"],[]],
      ["fi-eskolan-maauimala","Eskolan maauimala","https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/","Leppilammentie 9, 69150 Eskola","outdoor",false,"https://kannus.fi/asuminen-ja-ymparisto/kadut-tiet-ja-yleiset-alueet/uimapaikat/","86a686ef5b2dda28cd08f3f605a50b03643fa42c05aebe34d2d86c9b5f354abd","2027-05-31",["hotTub","cafe"],[]],
      ["fi-furuvikin-rantasauna-helsinki","Furuvikin rantasauna","https://saunat.fi/public-sauna-shifts","Furuvikintie 5, 00870 Helsinki","indoor",true,"https://villafuruvik.fi/furuvikin-rantasauna/avoimet-saunavuorot/","b60d03ce55c478b286f1e850586448978becdcd2c87079f69af7f60faf73a766","2027-06-30",["cafe"],[]],
      ["fi-mustan-sauna-raahe","Mustan Sauna","https://mustansauna.fi/","Pikkulahti, Raahe","mixed",false,"https://www.raahe.fi/ajankohtaista/haluatko-rakentaa-raaheen-uuden-vesiurheilun-ja-matkailun-vetonaulan","7361d9f29b30d429ad8c23bd450e7c16b477d9ec89b6af60ecb0260667932d50","2027-04-30",["cafe"],[]],
      ["fi-merry-camping-avantosauna-merikarvia","Merry Camping avantosauna","https://merikarvia.fi/en/vapaa-aika-ja-hyvinvointi/ulkoilu/ulkoliikuntapaikat/","Palosaarentie 67, Merikarvia","mixed",false,"https://merrycamping.fi/palvelut/","93870bff4581dadb86bc35a24f050b476253046038edd0912fd1796957b203bc","2027-04-30",["cafe"],[]],
      ["fi-saksalan-uimahalli","Saksalan uimahalli","https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/","Pyökkipolku 2, 15520 LAHTI","indoor",false,"https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/saksalan-uimahalli/","791766b94aacb72a0588fccb8276482a69a4d485b499e19664e6ed02775e6881","2027-06-30",["cafe"],[["Pääallas","lap",1],["Allas 2",null,1]]],
      ["fi-lamminjarven-talviuintipaikka-kirkkonummi","Lamminjärven talviuintipaikka","https://www.suomi.fi/palvelut/avantouintipaikat-kirkkonummen-kunta/98bf6bd8-3ef4-4334-9789-4e35d36ca1c7","Hyvänmielentie 9, 02880 Veikkola","mixed",false,"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","2027-04-30",["hotTub"],[]],
      ["fi-syvajarven-talviuintipaikka-kirkkonummi","Syväjärven talviuintipaikka","https://www.suomi.fi/palvelut/palvelupiste/syvajarven-uimaranta-ja-talviuintipaikka-kirkkonummen-kunta/d29f28cc-6a38-407a-a0c1-bec729a87091","Upinniementie 238, 02400 Kirkkonummi","mixed",false,"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","2027-04-30",["hotTub"],[]],
      ["fi-olosauna","Olosauna","https://www.olosauna.fi/","Vaakunakyläntie 9, 90510 Oulu","indoor",true,"https://www.olosauna.fi/saunaetiketti/","797349d6398407913460f559a614e279fb9b01d54e72190b3a648009a6494699","2027-06-30",["divingTower"],[]],
      ["fi-ulvilan-uimahalli","Ulvilan uimahalli","https://www.ulvila.fi/palvelut-ja-asuminen/vapaa-aikapalvelut/liikuntapalvelut/kaskelotti/","Pappilantie 2, 28450 VANHA-ULVILA","indoor",false,"https://www.suomi.fi/palvelut/palvelupiste/ulvilan-uimahalli-ulvilan-kaupunki/4e384366-ead5-44d9-8899-376af04ecb8f","1293d40fc332bef0b5d4ff7e69d111ace60d199872642e22ff56fd62dec30286","2027-06-30",["divingTower"],[["Pääallas","lap",1],["Allas 2","lap",1],["Allas 3",null,1],["Kahluuallas","leisure",1]]],
      ["fi-harjavallan-uimahalli","Harjavallan uimahalli","https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/","Yhdyskatu 2, 29200 Harjavalta","indoor",false,"https://www.visitfinland.com/en/product/0f8f693a-0479-4981-9568-c6f8fb0abcdc/harjavalta-sports-and-swimming-hall/","15fa0999d89c9d78f0df4433ed7e29181b42dd9f55019dc3f0542742806d0cb9","2027-06-30",["divingTower"],[["Iso allas","lap",1],["Monitoimiallas","leisure",1],["Opetusallas","teaching",1],["Tenava-allas","leisure",1],["Kylmävesiallas","leisure",1],["Liukumäen pysäytysallas","leisure",1]]],
      ["fi-kilon-uimahalli","Kilon uimahalli","https://www.fitpit.fi/fi/kilon-uimahalli","Kutojantie 2, 02630 Espoo","indoor",true,"https://www.fitpit.fi/fi/kilon-uimahalli","3c8d35aad595517081020b059e5b92db7653e80d1c4f3efb2d892bce9238ee7a","2027-06-30",["cafe"],[["Uima-allas","lap",1]]],
      ["fi-kokemaen-uimahalli","Kokemäen uimahalli","https://kokemaki.fi/vapaa-aika/uimahalli/","Koulupolku 5, 32800 Kokemäki","indoor",false,"https://kokemaki.fi/vapaa-aika/uimahalli/","eddf5c40c67c657b751ea72f520f6ea01faa4be7084ca00678a6c0d85f264528","2027-06-30",["cafe"],[["Pääallas","lap",1],["Allas 2",null,1]]],
      ["fi-kokemaen-uimahalli","Kokemäen uimahalli","https://kokemaki.fi/vapaa-aika/uimahalli/","Koulupolku 5, 32800 Kokemäki","indoor",false,"https://kokemaki.fi/vapaa-aika/uimahalli/","eddf5c40c67c657b751ea72f520f6ea01faa4be7084ca00678a6c0d85f264528","2027-06-30",["cafe","hotTub","divingTower"],[["Pääallas","lap",1],["Allas 2",null,1],["Kylmävesiallas","leisure",1]]],
      ["fi-karkolan-uimahalli","Kärkölän uimahalli","https://api.lipas.fi/v1/sports-places/505876","Opintie 2, 16600 Järvelä","indoor",false,"https://karkola.fi/vapaa-aika/liikunta/uimahalli/","1ad8165160e91a5d76ec4d9a03bdee3cb8d1d71bebf4f44f7f160c6eacaeee7e","2027-06-30",["cafe"],[["Pääallas","lap",1],["Allas 2",null,1],["Kylmäallas","leisure",1]]],
      ["fi-leivonmaen-uimahalli","Leivonmäen uimahalli","https://www.joutsa.fi/vapaa-aika/liikuntapaikat/","Leivonmäentie 6, 41770 Leivonmäki","indoor",false,"https://www.joutsa.fi/vapaa-aika/liikuntapaikat/","647593f5d57c2210924a99acf654ec584a591b7aef918262f0a65c17fa242bd2","2027-06-30",["cafe"],[["Pääallas",null,1]]],
      ["fi-aurlahden-sauna-lohja","Aurlahden sauna","https://aurlahdensauna.fi/","Liessaarenkatu 1, 08100 Lohja","mixed",true,"https://aurlahdensauna.fi/","7be484ab1b58b25d2b7f719ea309bba7a1a2738b0715bec8359573e8b8ce06fe","2027-06-30",["cafe"],[]],
      ["fi-mukkulan-kartanon-rantasaunat","Mukkulan Kartanon rantasaunat","https://www.mukkulankartano.fi/fi/rantasauna","Niemenkatu 30, 15240 Lahti","mixed",false,"https://www.mukkulankartano.fi/fi/rantasauna","fe74acf16785f67c78087ceaa6b7908ccec1a3737148780c58b1cf5b160e6cf5","2027-06-30",["cafe"],[]],
      ["fi-saunalaituri-hoyry-uusikaupunki","Saunalaituri Höyry","https://saunalaiturihoyry.fi/hinnasto/","Pilssitie 23, 23500 Uusikaupunki","mixed",true,"https://saunalaiturihoyry.fi/","8bcde04de53e4dd0f03536902a10b06076f0342359370ea1c20c0d4eab7a6efd","2027-06-30",["cafe"],[]],
      ["fi-veeranrannan-avantouintisauna","Veeranrannan avantouintisauna","https://puumala.fi/avantouintisaunat/","Niementie 1 C, 52200 Puumala","outdoor",false,"https://puumala.fi/matkailu-ja-satama/satama/","b3e4cf216f94be2c5e34f7e3377bc2844f2836f75e549de720a8300234932673","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-ritavalkean-talviuintipaikka-pello","Ritavalkean talviuintipaikka","https://www.suomi.fi/palvelut/uimarannat-ja-talviuinti-pellon-kunta/310c9c74-3d55-48f2-b7bf-d848038fbf1a","Ritavalkea, 95700 Pello","mixed",false,"https://www.pello.fi/kulttuuri-ja-vapaa-aika/liikuntapaikat/talviuinti","e5c99a3ebab2b84d730271249ac01c7bd994951d657c6b13aa447c3940031bc9","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-munkkiniemen-talviuintipaikka-helsinki","Munkkiniemen talviuintipaikka","https://www.munkkiniemenavantouimarit.com/hae-j%C3%A4seneksi","Munkkiniemenranta 44, 00330 Helsinki","outdoor",false,"https://www.munkkiniemenavantouimarit.com/meist%C3%A4","c01760cb71d27293561c66b2becc9034b6dda6ecc1b421028db75cbeb6b440b8","2027-04-30",["cafe"],[]],
      ["fi-rastilan-talviuintipaikka-helsinki","Rastilan talviuintipaikka","https://helsinginlatu.fi/talviuinti-rastilassa/","Vuoraitti 2, 00980 Helsinki","outdoor",false,"https://rastilacamping.hel.fi/saunat/sauna-2-ryhmasauna/","caa7b4bd0a0444a266dfad8110b9b073be87d14d1fe9d1dacce4958dedac5441","2027-04-30",["cafe"],[]],
      ["fi-veneskosken-avantosauna","Veneskosken avantosauna","https://veneskoski.fi/avantosauna/","Kuortaneentie 905, 60640 Isokoski","outdoor",false,"https://veneskoski.fi/avantosauna/","41e9bb783d509c7a59fb06e8c2a297063deae7bf1ba2f47d4fd93f2e39e47a02","2027-04-30",["hotTub","cafe"],[]],
      ["fi-turarannan-rantasauna-eura","Turarannan rantasauna","https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/","Etelärannantie 239, Turajärvi","mixed",false,"https://eura10.oncloudos.com/cgi/DREQUEST.PHP?id=2026414-8&page=meetingitem","c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241","2027-06-30",["gym","hotTub"],[]],
      ["fi-paljakka-saunapiha","Paljakka Saunapiha","https://paljakka.fi/en/company/sauna-garden/","Hoikanvaarantie, 89140 Kotila","outdoor",false,"https://paljakka.fi/yritys/saunapihan-kota-tilausravintola/","3788211dd82979333b14befe41e5e35a5175ebe4ec1c1eb8ec05553bc7a323a8","2027-06-30",["cafe"],[]],
      ["fi-lempoisten-uimala-ja-avanto-lempaala","Lempoisten uimala ja avanto","https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/lempoisten-uimala-ja-avanto/","Nokkatie 5 A, 37500 Lempäälä","mixed",true,"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/tilat-ja-alueet/vuokrattavat-tilat/saunat/lempoisten-uimala/","6022c0173512a75083ee2c5525d7cb7e56a7e17fdb997ae8b11efe303ea49784","2027-06-30",["gym","hotTub"],[]],
      ["fi-jollasrannan-sauna-ja-avanto-helsinki","Hotel Jollasrannan sauna ja avanto","https://www.jollasranta.fi/avantojasauna","Matosaarenkuja 5, 00850 Helsinki (rantasauna; vastaanotto Jollaksentie 89)","mixed",true,"https://www.jollasranta.fi/saunat","e2fb8015e7f95c4b7a6296c07ea4960a27dad17b6dd2b26114622551e941a47e","2027-01-31",["gym","hotTub","cafe"],[]],
      ["fi-tohlopin-tynnyrisauna-tampere","Tohlopin tynnyrisauna","https://sites.google.com/view/tohlopinuimaseura/tohlopin-tynnyrisauna","Pyydyspohjankatu 1, 33310 Tampere","indoor",false,"https://yle.fi/a/74-20214339","1c09495a3595b4dad03ec0e3abdc9af8baa3dfc4450436441aef819d9309cc3c","2027-03-31",["cafe"],[]],
      ["fi-vesannon-talviuintipaikka","Kirkonkylän talviuintipaikka","https://vesanto.fi/hyvinvointi/liikunta-ja-ulkoilu/puistot-ja-uimarannat/talviuintipaikka/","Rantatie, Vesanto","outdoor",false,"https://maaseutuverkosto.fi/projects/perakarrysauna-ja-talviuintipaikan-infran-parantaminen/","f11793915be223f9d884e63687c7f56d0b29bc42af1120074dd04ea74aa07641","2027-04-30",["gym","hotTub","cafe"],[]],
      ["fi-honkalinna-sauna-vuokatti","Honkalinna sauna","https://vuokattibooking.fi/es/servicios/sauna-de-honkalinna","Suvikkaantie 8, Vuokatti","mixed",false,"https://vuokattibooking.fi/palvelut/honkalinna-sauna","162ec3bf04efac3eb95f1e7f1841277e7f4f88d43bb23d8597fd04546e567b6d","2027-06-30",["hotTub"],[]],
    ].some(([id,venueName,website,address,environment,reservationOnly,url,digest,reviewBy,keys,shape])=>
      section.id===id&&section.name===venueName&&section.website===website&&(section.address??null)===address&&section.environment===environment&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.sectionId===id&&entry.url===url&&entry.digest===digest&&
      negativeEnd===reviewBy&&keys.includes(key)&&Boolean(note)&&available===false&&section.pools?.length===shape.length&&
      shape.every(([name,kind,quantity])=>section.pools.some(p=>p.name===name&&(p.kind??null)===kind&&(p.quantity??1)===quantity)));
    if(entry.scoped123Amenity&&(!scoped123Amenity||
        section.id==="fi-himoisten-rantasauna-vehmaa"&&(!isDeepStrictEqual(section.location,[60.67778,21.57807])||section.sources?.facts?.url!=="https://www.vehmaa.fi/hyvinvointi-ja-vapaa-aika/saunat-ja-uimarannat/"||section.poolCount!==undefined)||
        section.id==="fi-verkkorannan-rantasauna-eurajoki"&&(!isDeepStrictEqual(section.location,[61.38899,21.54738])||section.sources?.facts?.url!=="https://luviantalviuimarit.fi/"||section.poolCount!==undefined)||
        section.id==="fi-satamosaaren-laiturin-sauna-lappeenranta"&&(!isDeepStrictEqual(section.location,[61.19469,28.55672])||section.sources?.facts?.url!=="https://ekvas.fi/saunat/")||
        section.id==="fi-koveron-nuorisoseuran-avantosauna-joensuu"&&(!isDeepStrictEqual(section.location,[62.5415608,30.532821])||section.sources?.facts?.url!=="https://www.koveronnuorisoseura.com/l%C3%B6yly"||section.poolCount!==undefined)||
        section.id==="fi-vaasan-pingviinit-hietasaari"&&(section.location!==undefined||section.sources?.facts?.url!=="https://www.vaasanpingviinit.fi/"||section.poolCount!==undefined)||
        section.id==="fi-vammalan-rantasauna-sastamala"&&(!isDeepStrictEqual(section.location,[61.3406489,22.9334182])||section.sources?.facts?.url!=="https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/yleisovuorot/"||section.poolCount!==undefined)||
        section.id==="fi-ykslammin-talviuimapaikka-hausjarvi"&&(!isDeepStrictEqual(section.location,[60.8061799,24.7504489])||section.sources?.facts?.url!=="https://www.suomi.fi/palvelut/palvelupiste/ykslammin-talviuimapaikka-hausjarven-kunta/5da6a9b9-a7a2-4deb-a0aa-0bc9f9508faf"||section.poolCount!==undefined)||
        section.id==="fi-palojarven-sauna-vihti"&&(!isDeepStrictEqual(section.location,[60.29109,24.39287])||section.sources?.facts?.url!=="https://www.vihti.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilatjapaikat/talviliikunta-alueet/talviuinti/")||
        section.id==="fi-savusauna-alavieska"&&(!isDeepStrictEqual(section.location,[64.22552,24.27514])||section.sources?.facts?.url!=="https://linnakallio.fi/saunat/")||
        section.id==="fi-lamminjarven-talviuintipaikka-kirkkonummi"&&key==="hotTub"&&(!isDeepStrictEqual(section.location,[60.2751528,24.4271674])||section.sources?.facts?.url!=="https://www.suomi.fi/palvelut/avantouintipaikat-kirkkonummen-kunta/98bf6bd8-3ef4-4334-9789-4e35d36ca1c7")||
        section.id==="fi-syvajarven-talviuintipaikka-kirkkonummi"&&key==="hotTub"&&(!isDeepStrictEqual(section.location,[60.0999942,24.4226958])||section.sources?.facts?.url!=="https://www.suomi.fi/palvelut/palvelupiste/syvajarven-uimaranta-ja-talviuintipaikka-kirkkonummen-kunta/d29f28cc-6a38-407a-a0c1-bec729a87091")||
        section.id==="fi-olosauna"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[65.02841,25.4443])||section.sources?.facts?.url!=="https://visitoulu.fi/saunat-ja-saunalautat-oulussa/"||section.sources?.address?.url!=="https://www.olosauna.fi/")||
        section.id==="fi-ulvilan-uimahalli"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[61.4323907044224,21.8903313244226])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/506002"||section.poolCount!==undefined||section.pools.find(p=>p.name==="Pääallas")?.length!==25||section.pools.find(p=>p.name==="Allas 2")?.length!==25||section.pools.find(p=>p.name==="Allas 3")?.length!==7.5||section.pools.find(p=>p.name==="Kahluuallas")?.length!==3.5)||
        section.id==="fi-harjavallan-uimahalli"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[61.3103972386575,22.1466469250078])||section.sources?.facts?.url!=="https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/"||section.poolCount!==undefined||section.pools.some(p=>p.length!==undefined||p.depth!==undefined||p.temperature!==undefined))||
        section.id==="fi-luumaen-palvelukeskuksen-allasosasto"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[60.9235237689977,27.5608094761419])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/505934"||section.poolCount!==undefined||section.pools[0]?.length!==15)||
        section.id==="fi-kilon-uimahalli"&&["cafe","divingTower"].includes(key)&&((key==="divingTower"&&section.poolCount!==undefined)||!isDeepStrictEqual(section.location,[60.2102593688806,24.7490244465813])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/529056"||section.pools[0]?.length!==25||section.pools[0]?.lanes!==4||!isDeepStrictEqual(section.pools[0]?.temperature,[27,28]))||
        section.id==="fi-kontulan-uimahalli"&&key==="cafe"&&(!isDeepStrictEqual(section.location,[60.2373331106765,25.085216190408])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/505856"||section.poolCount!==4||section.pools.find(p=>p.name==="Pääallas")?.length!==25||section.pools.find(p=>p.name==="Allas 2")?.length!==8)||
        section.id==="fi-jakomaen-uimahalli"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[60.2598576861429,25.0805776329103])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/505827"||section.poolCount!==2||section.pools.find(p=>p.name==="Iso allas")?.length!==25||section.pools.find(p=>p.name==="Opetusallas")?.length!==14.5)||
        section.id==="fi-lauritsalan-uimahalli"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[61.075384242342,28.2663326544554])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/505885"||section.poolCount!==undefined||section.pools.find(p=>p.name==="Pääallas")?.length!==25||section.pools.find(p=>p.name==="Allas 2")?.length!==11)||
        section.id==="fi-norrvallan-uimahalli"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[63.1542045696168,22.2686347473824])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/505918"||section.poolCount!==undefined||section.pools.find(p=>p.name==="Pääallas")?.length!==16.6||section.pools.find(p=>p.name==="Pääallas")?.lanes!==4)||
        section.id==="fi-kuhmon-uimahalli"&&key==="gym"&&(!isDeepStrictEqual(section.location,[64.11751224397221,29.517991531734538])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/505862"||section.poolCount!==undefined||section.pools.find(p=>p.name==="Pääallas")?.length!==25||section.pools.find(p=>p.name==="Allas 2")?.length!==10)||
        section.id==="fi-sinetan-saunahuone-rovaniemi"&&(!isDeepStrictEqual(section.location,[66.64502,25.46281])||section.sources?.facts?.url!=="https://saunahuone.fi/aloitussivu/sauna-1"||!isDeepStrictEqual(section.pools[0]?.depth,[1.5,1.5])||!isDeepStrictEqual(section.pools[0]?.temperature,[4,10])||section.pools[0]?.temperatureSource?.url!=="https://saunahuone.fi/aloitussivu/sauna-1")||
        section.id==="fi-hellnas-marina-sauna-voyri"&&key==="gym"&&(section.location!==undefined||section.sources?.facts?.url!=="https://www.vora.fi/"||section.sources?.address?.url!=="https://www.campcation.com/fi/campsite/hellnas-marina-bastu/")||
        section.id==="fi-mallassauna-oulu"&&key==="gym"&&!isDeepStrictEqual(section.location,[65.0184392,25.4531237])||
        section.id==="fi-allas-pool"&&key==="gym"&&(!isDeepStrictEqual(section.location,[60.167085612138216,24.957441568098215])||section.sources?.facts?.url!=="https://www.allaspool.fi/en/pools/"||section.pools.find(p=>p.name==="Lämminvesiallas")?.length!==25||section.pools.find(p=>p.name==="Merivesiallas")?.length!==11||section.pools.find(p=>p.name==="Lastenallas")?.length!==17)||
        section.id==="fi-sarvijoen-maauimala"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[62.8231135116245,21.8055423025924])||section.pools.find(p=>p.name==="Iso allas")?.length!==12.05||section.pools.find(p=>p.name==="Pieni allas")?.length!==8)||
        section.id==="fi-narvijoen-maauimala"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[62.6589960373949,21.7546541534468])||section.pools[0]?.length!==19)||
        section.id==="fi-olkkolan-rantasauna-savitaipale"&&(!isDeepStrictEqual(section.location,[61.20284,27.67208])||section.sources?.facts?.url!=="https://olkkolanhovi.fi/")||
        section.id==="fi-kaupinojan-sauna-tampere"&&(!isDeepStrictEqual(section.location,[61.51525,23.80443])||section.sources?.facts?.url!=="https://talviuimarit.fi/")||
        section.id==="fi-vetokannaksen-talviuimapaikka"&&key==="hotTub"&&(!isDeepStrictEqual(section.location,[60.27001,24.881071])||section.sources?.facts?.url!=="https://api.hel.fi/servicemap/v2/unit/56455/")||
        section.id==="fi-saunaravintola-kaihu-mikkeli"&&key==="hotTub"&&(section.poolCount!==undefined||!isDeepStrictEqual(section.pools[0]?.temperature,[28,28])||section.pools[0]?.temperatureSource?.url!=="https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu"||section.pools[0]?.temperatureSource?.checkedAt!=="2027-01-02T00:48:28.453Z")||
        section.id==="fi-villa-vihta-ikaalinen"&&(!isDeepStrictEqual(section.location,[61.77929,23.04471])||section.sources?.facts?.url!=="https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot")||
        section.id==="fi-caf-laiturin-sauna-kotka"&&(!isDeepStrictEqual(section.location,[60.45859,26.95117])||section.sources?.facts?.url!=="https://marinacafelaituri.fi/kylmavesiuinti/")||
        section.id==="fi-stansvikin-kartanon-rantasauna-helsinki"&&(!isDeepStrictEqual(section.location,[60.16284,25.028986])||section.sources?.facts?.url!=="https://api.hel.fi/servicemap/v2/unit/79508/")||
        section.id==="fi-rusutjarven-talviuintipaikka-tuusula"&&!isDeepStrictEqual(section.location,[60.429917,24.9888648])||
        section.id==="fi-keitelen-avantouintipaikka"&&!isDeepStrictEqual(section.location,[63.179488,26.356267])||
        section.id==="fi-hayrylan-avantouintipaikka"&&(!isDeepStrictEqual(section.location,[62.624874,26.344268])||section.pools[0]?.restricted!==true||section.pools[0]?.swimLength!==25)||
        section.id==="fi-santtion-talviuintipaikka-uusikaupunki"&&!isDeepStrictEqual(section.location,[60.80919832012793,21.394659247908407])||
        section.id==="fi-kallijarven-avantouintipaikka"&&!isDeepStrictEqual(section.location,[65.798737,24.534977])||
        section.id==="fi-vihkosaaren-talviuintipaikka"&&(!isDeepStrictEqual(section.location,[65.330449,25.381184])||section.pools[0]?.restricted!==true||section.pools[0]?.swimLength!==25)||
        section.id==="fi-kokemaen-uimahalli"&&key==="divingTower"&&(!isDeepStrictEqual(section.location,[61.2568089377861,22.3467985021524])||section.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/505853"||section.poolCount!==undefined||section.pools.find(p=>p.name==="Pääallas")?.length!==25||section.pools.find(p=>p.name==="Pääallas")?.lanes!==4||section.pools.find(p=>p.name==="Allas 2")?.length!==8||section.pools.find(p=>p.name==="Kylmävesiallas")?.length!==2)||
        section.id==="fi-kokemaen-uimahalli"&&key==="hotTub"&&
          (!entry.namedPhysicalInventory||section.poolCount!==undefined||section.sources.poolMeasurements||
           !isDeepStrictEqual(section.pools,[...namedPhysicalInventoryRules[section.id].existing,...namedPhysicalInventoryRules[section.id].extra]))))continue;
    const seasonalBabySwim = !entry.scoped105Amenity && !espooCouncil && key === "babysim";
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
    // The former gym operator explicitly relinquished the swimming hall
    // gym, and the city's current complete public/private gym listing and
    // separate municipal gym directory agree. No room-removal inference.
    const kurikkaPublicGym = entry.url==="https://visitkurikka.fi/omatoimisen-liikunnan-mahdollisuuksia-matkailijalle-2/" &&
      entry.digest==="3ef2693047db5884789512631728b9b3c3e0f3413c91568c9ae322567b183f99" &&
      key==="gym"&&section.environment==="indoor"&&!section.reservationOnly&&negativeEnd==="2027-06-30"&&(
        section.id==="fi-kurikan-uimahalli-molskis"&&section.website==="https://api.lipas.fi/v1/sports-places/505871"&&section.address==="Keskuspuistikko 24, 61300 KURIKKA" ||
        section.id==="fi-jalasjarven-uimahalli"&&section.website==="https://api.lipas.fi/v1/sports-places/505828"&&section.address==="Torikuja 9, 61600 Jalasjärvi");
    // Current municipal facility directory + exact building addresses,
    // historical complete municipal ownership description and separate
    // private gym programme. Only ordinary public gym within the pool.
    const laitilaSeparateGym = entry.url==="https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntatilat/" &&
      entry.digest==="794245728716db779740ba9f420acbbe6d17d8e0dfb79f00538cb2aefa67911c" &&
      section.id==="fi-laitilan-uimahalli" && key==="gym" && section.environment==="indoor" && !section.reservationOnly &&
      section.website==="https://api.lipas.fi/v1/sports-places/505878" && section.address==="Urheilutie 11, 23800 LAITILA" && negativeEnd==="2027-06-30";
    const separatePublicGym = [
      ["fi-uimahalli-heikinhalli", "https://www.kinnula.fi/hyvinvointi-liikunta-ja-sote-palvelut/liikuntapalvelut/uimahalli.html", ["Jääjoentie 2, 43900 KINNULA"], "https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli.html", "059128374c99c38ba946039516ff9a796b3cb7956b3546c6314f2878a7a71bd0"],
      ["fi-kihnion-terapia-allas", "https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat", ["Kivinevantie 11-13, 39820 Kihniö"], "https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat", "991f171938d67a675350ca2d629523f6232a6554b2c570f00126783d08d1f284"],
      ["fi-luumaen-palvelukeskuksen-allasosasto", "https://www.luumaki.fi/fi/palvelut/palvelukeskus/allasosasto", ["Patteritie 7, 54500 Taavetti"], "https://www.luumaki.fi/fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/kuntosalit", "a612ab5b11c22fe33ab49515883ba6821067e81df3a9f31e1eeb75b47a497056"],
      ["fi-pietarsaaren-uimahalli", "https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/uimahalli", ["Pietarinpuistikko 8, 68620 Pietarsaari"], "https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/liikuntapaikat/sisaliikuntapaikat", "bad02b3e4104720615a97459b9788789e0fecdd78231a6ce0ddac97db32d98c2"],
      ["fi-haapajarven-uimahalli","https://www.haapajarvi.fi/uimahalli",["Ståhlberginkatu 10, 85800 Haapajärvi"],"https://www.haapajarvi.fi/sisaliikuntapaikat","21864a847acea0042cae6b94ac41ad8c406243de6fa1c76fa73db5ebf5873fa4"],
      ["fi-isonkyron-uimahalli","https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/",["Knaapilantie 8, 61500 ISOKYRÖ"],"https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/liikuntapalvelut/sisaliikuntapaikat/","2fc63b6e1a4b0baf791259a46d4ee06e118f235c5ab486511c79702d23453008"],
      ["fi-uimahalli-lahde","https://www.oulainen.fi/uimahalli-lahde",["Uimarinkatu 2, 86300 Oulainen"],"https://oulainen.fi/sisaliikuntapaikat","9aa0829487176ecd5c46f81dbc82a71e0ee618ad9d05c6bdafac2d9a4cea18fa"],
      // Use the existing exact Savitaipale municipal PDF identity pin.
      ["fi-savitaipaleen-uimahalli",finnishVisitorReviews.find(r=>r.section==="fi-savitaipaleen-uimahalli")?.website,["Peltoinlahdentie 15, 54800 Savitaipale"],"https://savitaipale.fi/sisaliikunta","f518573c69fd87846e4e7d8fff3fc34515eb3c775f31ca842209852b5e1d1f9b"],
      ["fi-porvoon-uimahalli","https://api.lipas.fi/v1/sports-places/505944",["Linnankoskenkatu 2-6, 06100 Porvoo"],"https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/porvoon-uimahalli/uimahallin-muut-tilat/","09345068f89c4d8cad7f9f007038c9e6d468404201841235e1c5f47576a67c68"],
      ["fi-mantan-uimahalli","https://api.lipas.fi/v1/sports-places/505912",["Miinanpellonpolku 4, 35800 Mänttä","Miinanpellonkatu 4, 35800 Mänttä"],"https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/liikuntapaikat/kuntosalit/","9359993e8566177b2cd42e3ed8e237f351c8495cd9d1f2cda1212e4d25cdb88c"],
      ["fi-muhoksen-uimahalli","https://api.lipas.fi/v1/sports-places/505909",["Veturitie 7, 91500 Muhos","Veturitie 9, 91500 Muhos"],"https://muhos.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/","85f416f566bce92a6dd919fef69e7bb553a77cd44875307ada7c49b02eaf06b1"],
      ["fi-laihian-uimahalli","https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntatilat-ja-alueet/sisaliikuntapaikat/vesiliikunta-uimahalli/",["Reiniuksentie 8, 66400 LAIHIA"],"https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntatilat-ja-alueet/sisaliikuntapaikat/","def6b6c23437ac59d5b91ef1d2cacb593a0cf16165f0db2bdacb31caf0bb4de2"],
      ["fi-ilomantsin-uimahalli","https://api.lipas.fi/v1/sports-places/505817",["Henrikintie 4, 82900 Ilomantsi"],"https://www.suomi.fi/palvelut/sisaliikuntapaikat-ilomantsin-kunta/d6fba2df-f138-459d-a8c9-af92c62136f9","bf5bb35c6b07e543d2d5617b7573b791efbe55560b63b72afaa231d869756c4d"],
    ].some(([id,website,addresses,url,digest])=>section.id===id&&section.website===website&&addresses.includes(section.address)&&entry.url===url&&entry.digest===digest) &&
      key==="gym"&&section.environment==="indoor"&&!section.reservationOnly&&negativeEnd==="2027-06-30";
    const heinavesiSeparateGym = key==="gym" && section.id==="fi-heinaveden-allasosasto" &&
      section.environment==="indoor" && section.reservationOnly===true && section.address==="Sairaalantie 4, 79700 Heinävesi" &&
      section.website==="https://www.heinavesi.fi/vapaa-aika-ja-kulttuuri/liikunta/allas-osaston-varaus/" &&
      entry.url==="https://erp.asio.fi/onlinekalenteri/heinavesi/guest.php?page=" &&
      entry.digest==="75df11a2c2eec68eb1ef1ac79222ecd0c670a1f4516361cd03b8e8ce268edc4c" && negativeEnd==="2027-06-06";
    // Exact separate pool-booking and seasonal sauna visitor scope, not all-island
    // or health-centre physical equipment. Each proof has its own review horizon.
    const distinctGymVisitorScope = key==="gym" && section.environment==="indoor" && [
      ["fi-konneveden-terapia-allas", "https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/terapia-allas/", "Maijankuja 2, 44300 Konnevesi", true, "https://konnevesi.fi/vapaa-aika-ja-kulttuuri/", "8ba84b8c14dce008c8956e2d75d7ae1b87491c2cb0eecef78947631146003268", "2027-06-30"],
      ["fi-kaunissaaren-niemen-sauna-helsinki", "https://www.kaunissaarenravintola.fi/uusi-sivu", "Kaunissaari, Helsinki", false, "https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/kaunissaari", "7ab128768e5dbe845661e13360090abb13b2a1588afc9d9f33f15345394bb4f0", "2027-04-30"],
      ["fi-kaunissaaren-perhesauna-helsinki", "https://www.kaunissaarenravintola.fi/uusi-sivu", "Kaunissaari, Helsinki", true, "https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/kaunissaari", "7ab128768e5dbe845661e13360090abb13b2a1588afc9d9f33f15345394bb4f0", "2027-04-30"],
      ["fi-uunisaaren-sauna-helsinki", "https://www.uunisaari.fi/sauna/", "Pohjoinen Uunisaari 2, 00140 Helsinki", false, "https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/uunisaari", "6967c981b8344f3e4fb9197df67523ef631339816c7de943f392f4b32ac4ea98", "2027-06-30"],
    ].some(([id,website,address,reservationOnly,url,digest,end])=>section.id===id&&section.website===website&&section.address===address&&
      Boolean(section.reservationOnly)===reservationOnly&&entry.url===url&&entry.digest===digest&&negativeEnd===end);
    const ohrasaariSeparateGym = key==="gym" && section.id==="fi-ohrasaaren-sauna-sysma" &&
      section.environment==="mixed" && section.reservationOnly===true && section.address==="Ohrasaarentie 11, Sysmä" &&
      section.website==="https://sysma.fi/ohrasaari/" && entry.url===section.website &&
      entry.digest==="e16ab450544a7a4fd7429459c3190de51e724968c2bbc76d4f76dcb52fffa685" && negativeEnd==="2027-06-30";
    const vaasaSeparateClubSauna = key==="sauna" && section.id==="fi-vaasan-sisasataman-avantouintipaikka" &&
      section.environment==="outdoor" && !section.reservationOnly && section.address==="Hietasaarenkatu, 65100 Vaasa" &&
      section.website==="https://www.vaasa.fi/en/outdoors-and-nature/sea-and-shores/the-winter-swimming-area-in-vaasas-inner-harbour/" &&
      entry.url==="https://www.vaasa.fi/asu-ja-ela/vapaa-aika/meri-ja-rannat/sisasataman-talviuintipaikka/" &&
      entry.digest==="892d26b90aac4da68a015c3c33bf1bd29e704928f09da5b5930a645c2b45ef3b" && negativeEnd==="2027-04-30";
    const sotkuWinterAmenities = ["sauna","gym"].includes(key) && section.id==="fi-sotkun-talviuintipaikka" &&
      section.environment==="outdoor" && !section.reservationOnly && section.address==="Härköniementie 16, 74200 Vieremä" &&
      section.website==="https://vierema.fi/vapaa-aika-ja-hyvinvointi/liikunta/liikuntapaikat/" && entry.url===section.website &&
      entry.digest==="640a488854aebb2e729886752477aab0dddee244322c0fa847917c680c1cbe1c" && negativeEnd==="2027-04-30";
    const eskolaCitySite = entry.url === "https://kannus.fi/wp-content/uploads/2025/01/Turvallisuusasiakirja-2025.pdf" &&
      entry.digest === "a5ce7895ca268fff048f07dccc22f582592c3c0558486e3248f6fd21e18dbe7b" &&
      section.id === "fi-eskolan-maauimala" && key === "sauna" && section.environment === "outdoor" &&
      section.website === "https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/" &&
      ["Leppilammentie 9, 69150 Eskola","Leppilammentie 11, 69150 Eskola"].includes(section.address) && negativeEnd === "2027-05-31";
    const ouluTower = key==="divingTower" && negativeEnd==="2027-06-30" &&
      section.environment==="indoor" && (
        section.id==="fi-raatin-uimahalli" && section.address==="Raatintie 2, 90100 OULU" &&
        section.website==="https://www.ouka.fi/uimahallit/raatin-uimahalli" && entry.url===section.website &&
        entry.digest==="a387d22ca5c471e5f9752d913bb6092fc52f298a735453aa2b3a5ad51b8ce8d5" &&
        section.pools?.length===5 && section.pools.filter(p=>p.length===25).length===2 ||
        section.id==="fi-linnanmaan-uimahalli" && section.address==="Virkakuja 1, 90570" &&
        section.website==="https://www.ouka.fi/uimahallit/linnanmaan-uimahalli" && entry.url===section.website &&
        entry.digest==="bba37c3779e49cb94ec04f125dbc3ab6314859e20d0dfd421eb364258ac47664" &&
        section.pools?.length===4 && section.pools.some(p=>p.name==="Pääallas"&&p.length===25));
    const allasOutdoorWhirlpool = key==="hotTub" && negativeEnd==="2027-06-30" &&
      section.id==="fi-allas-pool" && section.environment==="outdoor" && section.website==="https://allaspool.fi/" &&
      section.address==="Katajanokanlaituri 2 A, 00160 Helsinki" &&
      entry.url==="https://www.allaspool.fi/uima-altaat/" &&
      entry.digest==="c98e79cb9b3f3fc67b4dafa9b52e8c0acd5f80f4ece70927adad739ef64d0ae1" &&
      section.poolCount===undefined && section.pools?.length===3 &&
      section.pools.some(p=>p.name==="Lämminvesiallas"&&p.length===25&&isDeepStrictEqual(p.temperature,[27,27])) &&
      section.pools.some(p=>p.name==="Merivesiallas"&&(p.length===undefined||p.length===11)) &&
      section.pools.some(p=>p.name==="Lastenallas"&&p.length===17&&isDeepStrictEqual(p.temperature,[27,27]));
    const lahtiInventory = entry.url === "https://www.lahti.fi/app/uploads/2026/05/lahden-vesiliikuntakeskus-hankesuunnitelma-11022026.pdf";
    const lahtiConfiguration = lahtiInventory &&
      (key === "hotTub" && ["fi-kivimaan-uimahalli", "fi-nastolan-uimahalli", "fi-saksalan-uimahalli"].includes(section.id) ||
       key === "divingTower" && section.id === "fi-nastolan-uimahalli");
    const liprakkaInventory = entry.url === "https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/";
    const liprakkaConfiguration = liprakkaInventory && section.id === "fi-liperin-uimahalli-liprakka" && key === "hotTub" &&
      negativeEnd === "2027-06-30" && section.environment === "indoor" && section.pools?.length === 2 && section.pools.some(p=>p.name === "Iso allas" && p.length === 25 && p.kind === "lap") &&
      section.pools.some(p=>p.name === "Tenava-allas" && p.kind === "leisure") &&
      section.pools.every(p=>p.temperature === 27 || isDeepStrictEqual(p.temperature,[27,27]));
    // Exact current municipal full basin counts, corroborated by the named
    // LIPAS records; no separate warm whirlpool rather than no therapy jets.
    // Do not apply to a changed basin inventory or unrelated reservation.
    const kuhmoPadasjokiWhirlpool = key==="hotTub" && negativeEnd==="2027-06-30" &&
      section.environment==="indoor" && !section.reservationOnly && section.poolCount===undefined &&
      section.pools?.length===2 && section.pools.some(p=>p.name==="Allas 2"&&p.length===(section.id==="fi-kuhmon-uimahalli"?10:12)) && (
        section.id==="fi-kuhmon-uimahalli" && ["https://api.lipas.fi/v1/sports-places/505862","https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/"].includes(section.website) &&
          section.address==="Kuntokatu 1, 88900 KUHMO" && section.pools.some(p=>p.name==="Pääallas"&&p.kind==="lap"&&p.length===25) &&
          entry.url==="https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/" &&
          entry.digest==="a30863c61df04d7b1a1eb9c51ab6d07c7f1d2acd32bc19999bb0f8c36c7f53e0" ||
        section.id==="fi-padasjoen-uimahalli-jokihelmi" && ["https://api.lipas.fi/v1/sports-places/505931","https://www.padasjoki.fi/hyvinvointi-ja-kulttuuri/vapaa-aika-ja-liikunta/uimahalli-jokihelmi"].includes(section.website) &&
          section.address==="Tammitie 7, 17500 Padasjoki" && section.pools.some(p=>p.name==="Pääallas"&&p.length===16.67) &&
          entry.url==="https://www.padasjoki.fi/hyvinvointi-ja-kulttuuri/vapaa-aika-ja-liikunta/uimahalli-jokihelmi" &&
          entry.digest==="65986ba470ecd17c9f3d17f7971f0e9389b15315e0b57d3a08d9309af6f46735");
    const piispalaWhirlpool = key==="hotTub" && negativeEnd==="2027-06-30" &&
      section.id==="fi-piispalan-uimahalli" && section.environment==="indoor" && !section.reservationOnly &&
      section.address==="Kurssitie 40, 43300 Kannonkoski" &&
      ["https://api.lipas.fi/v1/sports-places/505942","https://www.snk.fi/en/nuorisokeskukset/piispala-2/"].includes(section.website) &&
      section.poolCount===undefined && section.pools?.length===4 &&
      section.pools.some(p=>p.name==="Pääallas"&&p.kind==="lap"&&p.length===25) &&
      [["Allas 2",12],["Allas 3",8],["Allas 4",7]].every(([name,length])=>section.pools.some(p=>p.name===name&&p.length===length)) &&
      entry.url==="https://piispala.fi/liikuntatilat/" && entry.digest==="b71935c6a09c6fcdcffee1583f7a317a73df2c31e51a5485b518aad819bd743e";
    const exactCoolInventory = relatedCoolInventories[section.id];
    const coolInventorySource = coolInventorySources.has(entry.url);
    const coolConfiguration = key==="hotTub" && exactCoolInventory && exactCoolInventory[0]===entry.url &&
      negativeEnd===(exactCoolInventory[2]??"2027-06-30") && section.environment==="indoor" &&
      (!coolInventoryAdditions[section.id] || section.poolCount===undefined) && section.pools?.length===exactCoolInventory[1].length &&
      exactCoolInventory[1].every(expected=>section.pools.some(p=>sameCoolInventoryPool(p,expected)));
    if (negativeEnd !== undefined && (available !== false || !((seasonalBabySwim && !lahtiInventory && !liprakkaInventory && !coolInventorySource) || espooConfiguration || laguuniWinterOffer || lahtiConfiguration || liprakkaConfiguration || coolConfiguration || kamppiCurrentGym || orivesiSeparateGym || kurikkaPublicGym || laitilaSeparateGym || separatePublicGym || heinavesiSeparateGym || distinctGymVisitorScope || ohrasaariSeparateGym || vaasaSeparateClubSauna || sotkuWinterAmenities || scoped105Amenity || scoped106Amenity || scoped107Amenity || scoped108Amenity || scoped109Amenity || scoped110Amenity || scoped111Amenity || scoped112Amenity || scoped113Amenity || scoped114Amenity || scoped115Amenity || scoped116Amenity || scoped117Amenity || scoped118Amenity || scoped119Amenity || scoped121Amenity || scoped122Amenity || scoped123Amenity || scoped149Second || scoped150Source || scoped151Source || scoped163Source || scoped162Source || scoped161Source || scoped160Source || scoped159Source || scoped158Source || scoped157Source || scoped154Source || scoped153Source || scoped152Source || eskolaCitySite || ouluTower || allasOutdoorWhirlpool || kuhmoPadasjokiWhirlpool || piispalaWhirlpool || matchesReviewedSeparateIndoorWhirlpool(section,entry,key,negativeEnd) || exactOutdoorNegative(section,entry,key,negativeEnd) || solbackaPoolLadder) ||
        entry.sectionId !== section.id || !/^\d{4}-\d{2}-\d{2}$/u.test(negativeEnd) ||
        !Number.isFinite(Date.parse(negativeEnd)) || prior?.validTo && prior.validTo !== negativeEnd)) continue;
    const negativeExpired = negativeEnd && dateIn({checkedAt}) > negativeEnd;
    if (courseEnd !== undefined && (!available || !(["classes", "babysim"].includes(key) || (kemiExistingBubble || siilasPhysicalSauna || vahajarviSeasonalTower || vartiokylaSeasonalSauna || stGeorgeAccessibleRoute || aaltoOutdoorRest || apparaOutdoorRest || scoped110Positive || scoped111Positive || scoped114Positive || scoped117Positive || scoped118Positive || scoped122MonninkylaPositive || scoped125Positive || scoped149Second || scoped150Source || scoped151Source || scoped163Source || scoped162Source || scoped161Source || scoped160Source || scoped159Source || scoped158Source || scoped157Source || scoped154Source || scoped153Source || scoped152Source || vasatokkaAccessibleRoute) && entry.positiveProofThrough !== undefined) ||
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
  const exactViiluInventory = !entry.viiluPoolInventory ||
    section.id==="fi-sataman-viilu-sauna-jyvaskyla" && section.address==="Satamakatu 10, 40100 Jyväskylä" &&
    section.website==="https://satamanviilu.fi/saunaan/" && section.environment==="indoor" && !section.reservationOnly &&
    entry.sectionId===section.id && entry.url===section.website &&
    entry.digest==="a935c7a8906091f8c480183ce8a754af05954b9682897926d3d10cbc630d35e3" &&
    isDeepStrictEqual(entry.inventory,[]) && isDeepStrictEqual(entry.pools,[
      {name:"Järvivesiallas (Jyväsjärven vesi)",kind:"leisure",add:true},
      {name:"Porealtaat",kind:"leisure",quantity:2,add:true}
    ]);
  if (entry.pools && exactViiluInventory && recordNordicPoolReview(section, entry, source, rechecked)) changed = true;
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
      if(entry.correctMuukonsaariPierVisit&&facility.operator!=="Etelä-Karjalan virkistysaluesäätiö")continue;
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
      // Withdraw only this legacy restaurant-only cafe attribution. Retain the
      // actual bistro/bar visitor guidance, and never suppress newer or
      // independent evidence of a dedicated cafe if one is later established.
      const vanaiCafe=section.amenities.cafe;
      if(entry.withdrawVanaiRestaurantCafe===true&&facility.id==="fi-vanai-bastu-hameenlinna"&&
        facility.name==="Vanai Bistro & Bastu"&&facility.operator==="Vanai Bistro & Bastu"&&facility.municipalityCode==="109"&&
        section.id===facility.id&&section.name===facility.name&&section.website==="https://vanai.fi/sauna-ja-poreet/"&&
        section.address==="Mensanaukio 4, 13200 Hämeenlinna"&&section.environment==="mixed"&&!section.reservationOnly&&
        section.pools?.length===0&&entry.url==="https://vanai.fi/ravintola/"&&
        entry.digest==="b14984da32bb22e4dbc929ee96d377dba01843cc0cae5fca95149a972e6fb94d"&&
        vanaiCafe?.available===true&&vanaiCafe.source?.url==="https://vanai.fi/sauna-ja-poreet/"&&
        vanaiCafe.source.checkedAt==="2026-12-12T20:55:00.000Z"&&
        vanaiCafe.note==="Bistro/ravintola samassa rakennuksessa; sauna on anniskelualuetta.") {
        section.amenities.cafe={available:null,note:"Bistro/ravintola ja kesäbaarin terassilla myös kahvia ja pientä syötävää; sauna on anniskelualuetta. Erillistä kahvilapalvelua ei ole nykyisissä omistajan palvelukuvauksissa vahvistettu."};
        changed=true;
      }
      // Coffee-price evidence only established a small self-service kiosk,
      // not an ordinary dedicated cafe. Withdraw only that exact prior value.
      const sinetaCafe=section.amenities.cafe;
      if(entry.withdrawSinetaKioskCafe===true&&facility.id==="fi-sinetan-saunahuone-rovaniemi"&&
        facility.name==="Sinetän Saunahuone"&&facility.operator==="RiikoSa Oy"&&facility.municipalityCode==="698"&&
        section.id===facility.id&&section.name===facility.name&&section.website==="https://saunahuone.fi/aloitussivu/sauna-1"&&
        section.address==="Jaarasenharjuntie 5, 97220 Sinettä"&&section.environment==="indoor"&&!section.reservationOnly&&
        entry.url===section.website&&entry.digest==="d3b01420b4f4032ce0936104b723cdc029cfd21f48ad732f001a07318ec8f580"&&
        sinetaCafe?.available===true&&sinetaCafe.source?.url===entry.url&&sinetaCafe.source.checkedAt==="2026-12-12T17:25:00.000Z"&&
        !sinetaCafe.note&&!sinetaCafe.guidance&&!sinetaCafe.validTo) {
        section.amenities.cafe={available:null,note:"Itsepalvelukioskissa on jääkaapissa kivennäisvesiä. Saunavuoron yhteydessä voi itse keittää kahvia tai teetä; erillistä kahvilapalvelua ei ole nykyisissä omistajan palvelukuvauksissa vahvistettu."};
        changed=true;
      }
      // Regatta's source-owned old cafe was only terrace drinks at the
      // separate spa. Current hotel dining / Sun Terrace is at Torikatu 2;
      // retain the refreshments guidance and do not deny independent cafes.
      const regattaCafe=section.amenities.cafe;
      if(entry.withdrawRegattaTerraceCafe===true&&facility.id==="fi-regatta-spa"&&
          facility.name==="Regatta Spa"&&facility.operator===""&&facility.municipalityCode==="078"&&
          facility.sections.length===1&&section.id===facility.id&&section.name===facility.name&&
          section.website==="https://regattaspahotel.fi/spa-kylpyla/"&&section.address==="Merikatu 2, 10900 Hanko"&&
          section.environment==="indoor"&&!section.reservationOnly&&section.poolCount==null&&
          (isDeepStrictEqual(section.pools.map(p=>p.name),["Pääallas"])||matchesRegattaPhysical121(section))&&
          entry.url==="https://regattaspahotel.fi/spa-kylpyla/kylpylaosasto/"&&
          entry.digest==="1f11f117c340f08b485e0b42d156c9fe23c1459a439b7165db111514303a7dce"&&
          isDeepStrictEqual(regattaCafe,{available:true,note:"Terassin juomatarjoilu.",
            source:{url:"https://regattaspahotel.fi/spa-kylpyla/",checkedAt:"2026-12-12T07:30:00.000Z"}})) {
        const note="Kylpylän näköalaterassilla tarjoillaan juomia. Brasserie Regatta ja hotellin Sun Terrace sijaitsevat erikseen hotellin yhteydessä osoitteessa Torikatu 2; kylpylä on Merikatu 2. Kylpylän oma erillinen kahvilapalvelu ei ole vahvistettu (1.1.2027).";
        section.amenities.cafe={available:null,note};
        if(Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(note))section.visit.notes.push(note);
        if(Array.isArray(section.visit?.links)&&!section.visit.links.some(l=>l.url===entry.url))
          section.visit.links.push({url:entry.url,title:"Regatta Span terassi ja tilat"});
        changed=true;
      }
      // Exact legacy word matches were restaurant or food-sales statements,
      // not evidence of a dedicated cafe. Do not suppress independently
      // sourced or subsequently verified cafe information.
      const foodSaleCafeScopes={
        "fi-mallassauna-oulu":["Mallassauna","Hailuodon Panimo","564","Pikisaarentie 15, 90100 Oulu","https://mallassauna.fi/","afde8928e2f30f320ccb53de1de193a247f58e0df4446ec1c9006acec7d7ee59","2026-12-12T04:39:00.000Z","Mallassaunan olutravintolassa on ruoka- ja juomatarjoilu sekä panimon puoti; pihasaunat ovat erilliset. Erillistä kahvilapalvelua ei ole nykyisissä omistajan palvelukuvauksissa vahvistettu."],
        "fi-myllysaaren-sauna-lappeenranta":["Myllysaaren sauna","LiveLife","405","Myllysaarenpolku 45, 53100 Lappeenranta","https://livelife.fi/sauna-avanto/","6607d909895d538192a90279fdfd8f154516fdecb16f68a3081b8a80f1735b4e","2026-12-12T04:57:40.000Z","Saunan terassilla voi grillata; myynnissä on makkaraa ja alkoholittomia virvoitusjuomia, ja omat eväät ovat sallittuja. Rantakahvila kuuluu Myllysaaren erilliseen puistopalveluun; saunan omaa kahvilapalvelua ei ole vahvistettu."],
      };
      const foodSaleScope=foodSaleCafeScopes[section.id],foodSaleCafe=section.amenities.cafe;
      if(entry.withdrawLegacyFoodSaleCafe===true&&foodSaleScope&&facility.id===section.id&&
        facility.name===foodSaleScope[0]&&section.name===facility.name&&facility.operator===foodSaleScope[1]&&
        facility.municipalityCode===foodSaleScope[2]&&section.address===foodSaleScope[3]&&section.website===foodSaleScope[4]&&
        section.environment==="mixed"&&!section.reservationOnly&&Array.isArray(section.pools)&&section.pools.length===0&&
        entry.url===section.website&&entry.digest===foodSaleScope[5]&&foodSaleCafe?.available===true&&
        foodSaleCafe.source?.url===entry.url&&foodSaleCafe.source.checkedAt===foodSaleScope[6]&&
        !foodSaleCafe.note&&!foodSaleCafe.guidance&&!foodSaleCafe.validTo) {
        section.amenities.cafe={available:null,note:foodSaleScope[7]};
        changed=true;
      }
      // Withdraw only the exact old Bodom beer-tap regex receipt. Current
      // official visitor and owner descriptions corroborate drinks and food,
      // not a dedicated cafe. Do not remove independent or newer cafe facts.
      if(entry.withdrawBodomBeerTapCafe===true&&facility.id==="fi-bodom-bar-sauna"&&
          facility.name==="Bodom Bar & Sauna"&&facility.operator===facility.name&&facility.municipalityCode==="049"&&
          facility.sections.length===1&&section.id===facility.id&&section.name===facility.name&&
          section.website==="https://www.bodombar.com/"&&section.address==="Merituulentie 35, 02200 Espoo"&&
          section.environment==="indoor"&&!section.reservationOnly&&section.pools?.length===0&&
          entry.url==="https://www.visitespoo.fi/en/visitor/see-do/activities/3-unique-sauna-experiences-espoo"&&
          entry.digest==="bd9242078e33a9a4a9e579b0949f82c14b634d21307c3ba87d57592f1958b895"&&
          isDeepStrictEqual(section.amenities.cafe,{available:true,source:{url:section.website,checkedAt:"2026-12-12T08:17:18.983Z"}})){
        section.amenities.cafe={available:null,note:"Bodom Bar & Saunassa on baari, juomia ja pizzaa. Erillistä kahvilapalvelua ei ole vahvistettu."};
        changed=true;
      }
      if (recordFinnishVisitorFacts(section, entry, checkedAt)) changed = true;
    }
  }
  return changed;
}
