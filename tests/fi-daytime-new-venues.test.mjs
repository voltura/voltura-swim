import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateMarketCatalogue,marketInventoryDigest} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {newVenueProgrammes,newEuraVenueSpecs} from "../scripts/fi-daytime-new-venue-programmes.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const ids=new Set(newVenueProgrammes.map(r=>r.id));
const f=id=>seed.facilities.find(f=>f.id===id);
const s=id=>f(id).sections[0];
test("thirteen additional Finnish public venues replay idempotently; previous live venue evidence is not replaced",()=>{
  validateMarketCatalogue("fi",seed,true);
  assert.equal(ids.size,13);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>!ids.has(f.id));
  const previous=structuredClone(old.facilities[0]);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.equal(old.facilities.length,seed.facilities.length);
  assert.deepEqual(old.facilities[0],previous);
  assert.equal(marketInventoryDigest(old),marketInventoryDigest(seed));
  assert.equal(addReviewedVenues(old,seed),false);
  validateMarketCatalogue("fi",old,true);
  for(const id of ids){
    const facility=f(id),section=s(id),now=new Date(section.sources.hours.checkedAt);
    const route=nordicRoute("fi",facility,now,false)?.finnish;
    assert.ok(route,id);
    assert.ok(route.ownsPrevious(section,section,now),id);
    assert.ok(section.sources.facts.checkedAt,id);
    assert.equal(seed.facilities.filter(f=>f.id===id).length,1,id);
  }
});
test("Höyry is a booking-only public sauna, with verified address and no guessed point",()=>{
  const section=s("fi-saunalaituri-hoyry-uusikaupunki");
  assert.equal(section.reservationOnly,true);
  assert.deepEqual(section.hours[0].week[0],[{start:600,end:1320,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.equal(section.location,undefined);
  assert.equal(section.address,"Pilssitie 23, 23500 Uusikaupunki");
});
test("Santtio municipal changing room hours do not claim water hours or sauna access",()=>{
  const section=s("fi-santtion-talviuintipaikka-uusikaupunki");
  assert.equal(section.amenities.sauna.available,false);
  assert.equal(section.amenities.accessible.available,false);
  assert.equal(section.hours.length,1);
  assert.equal(section.hours[0].kind,"entry");
  assert.deepEqual(section.hours[0].week[4],[{start:480,end:1140}]);
  assert.ok(section.exceptions.find(x=>x.from==="2027-01-01"&&x.intervals.length===0));
  assert.equal(section.hours[0].validTo,"2027-04-16");
});
test("Eura named sites are distinct LIPAS locations; only Kiperi gets winter public hours",()=>{
  for(const spec of newEuraVenueSpecs){
    const section=s(spec.id);
    assert.deepEqual(section.location,spec.point);
    assert.equal(section.sources.facts.url,"https://api.lipas.fi/v2/sports-sites/"+spec.lipas);
    assert.equal(section.hours[1].validFrom,"2027-06-01");
    assert.equal(section.hours[1].validTo,"2027-08-31");
  }
  assert.deepEqual(s("fi-kiperin-talviuintipaikka-eura").hours[0].week[0],[{start:990,end:1200}]);
  assert.deepEqual(s("fi-kotkaniemen-rantasauna-eura").hours[0].week,Array.from({length:7},()=>[]));
  assert.deepEqual(s("fi-turarannan-rantasauna-eura").hours[0].week,Array(7).fill(null));
  assert.deepEqual(s("fi-vahajarven-rantasauna-eura").hours[1].week[5],[{start:960,end:1200}]);
});
test("Zoolandia public sauna is not the adjacent campground or hostel private sauna",()=>{
  const section=s("fi-zoolandian-savusauna-lieto");
  assert.equal(section.address,"Eläintarhantie 51, 21360 Lieto as.");
  assert.equal(section.location,undefined);
  assert.equal(section.reservationOnly,undefined);
  assert.equal(section.hours[0].validTo,"2027-03-25");
  assert.deepEqual(section.hours[0].week,[[],[],[{start:1020,end:1260}],[{start:1020,end:1260}],[],[],[]]);
  assert.ok(section.exceptions.some(x=>x.from==="2026-12-31"&&x.intervals[0].start===1020));
  assert.deepEqual(section.admission[0].prices,["Aikuinen 16,50 €","Lapsi 3–12 v 10,50 €"]);
});
test("Stansvik public sauna has exact municipal coordinates and separate changing facilities",()=>{
  const section=s("fi-stansvikin-kartanon-rantasauna-helsinki");
  assert.deepEqual(section.location,[60.16284,25.028986]);
  assert.equal(section.sources.facts.url,"https://api.hel.fi/servicemap/v2/unit/79508/");
  assert.deepEqual(section.hours[0].week[1],[{start:1020,end:1260}]);
  assert.deepEqual(section.hours[0].week[5],[{start:780,end:1260}]);
  assert.equal(section.reservationOnly,undefined);
  assert.equal(section.hours[1].facilityOnly,true);
  assert.deepEqual(section.hours[1].week[0],[{start:360,end:1260}]);
  assert.equal(section.hours[0].validTo,"2027-05-02");
  assert.deepEqual(section.exceptions.find(x=>x.from==="2026-12-31").intervals,[{start:540,end:1260,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
});
test("Vasatokka publicly bookable women's and men's sessions preserve distinct hours, closure and season end",()=>{
  const section=s("fi-vasatokan-avantosauna-inari");
  assert.equal(section.address,"Angelintie 696, 99870 Inari");
  assert.equal(section.location,undefined);
  assert.equal(section.reservationOnly,true);
  assert.deepEqual(section.hours[0].week[6],[{start:960,end:1110,restricted:true,note:"Varaus vaaditaan; naisten vuoro",publicBookable:true}]);
  assert.deepEqual(section.hours[1].week[6],[{start:1125,end:1215,restricted:true,note:"Varaus vaaditaan; miesten vuoro",publicBookable:true}]);
  assert.equal(section.hours[0].validTo,"2027-03-28");
  assert.deepEqual(section.exceptions,[{from:"2027-02-14",to:"2027-02-14",intervals:[]}]);
  assert.equal(section.admission[0].prices[0],"Kertakäynti 14 €");
});
test("Stallören exact municipal winter swim point has paid access and distinct sauna versus changing programme",()=>{
  const section=s("fi-stallorenin-avantouintipaikka-raasepori");
  assert.deepEqual(section.location,[59.976865087013685,23.429335401313303]);
  assert.equal(section.sources.facts.url,"https://api.lipas.fi/v2/sports-sites/513284");
  assert.equal(section.reservationOnly,undefined);
  assert.deepEqual(section.hours[0].week,[[],[{start:840,end:1260}],[],[],[{start:840,end:1260}],[],[]]);
  assert.equal(section.hours[0].validTo,"2027-04-30");
  assert.equal(section.hours[1].facilityOnly,true);
  assert.equal(section.hours[1].validTo,"2027-05-31");
  assert.deepEqual(section.hours[1].week[0],[{start:300,end:1320}]);
  assert.deepEqual(section.exceptions.map(e=>e.from),["2027-01-01","2027-03-26","2027-04-30"]);
  assert.ok(section.exceptions.every(e=>e.label==="Talviuinti ja sauna (rannekkeella)"&&e.unconfirmed));
  assert.equal(section.admission[0].prices[0],"Kertakäynti 4 €, alennettu 3 €");
  assert.match(section.admission[0].terms[0],/6 €.*2 h/);
  assert.match(section.amenities.accessible.note,/Ei vahvistettua esteetöntä pääsyä veteen/);
});
test("Tyyskä exact municipal water point is separate from Ilopisara and adjacent sauna construction",()=>{
  const section=s("fi-varkauden-avantouintipaikka");
  assert.deepEqual(section.location,[62.3103674718902,27.8892720759902]);
  assert.equal(section.address,"Wredenkatu, 78250 Varkaus");
  assert.equal(section.sources.facts.url,"https://api.lipas.fi/v2/sports-sites/518385");
  assert.equal(section.amenities.sauna.available,false);
  assert.deepEqual(section.hours[0].week,Array(7).fill([{start:0,end:1440}]));
  assert.equal(section.hours[0].facilityOnly,undefined);
  assert.equal(section.hours[0].validTo,"2027-01-31");
  assert.match(section.hours[0].notes[1],/saunatyömaa rajoittaa kulkua/);
  assert.deepEqual(section.hours[1].week,Array(7).fill(null));
  assert.deepEqual(section.exceptions,[]);
  assert.deepEqual(section.admission[0].prices,["Jäsen 50 €/kausi","Ei jäsen 80 €/kausi"]);
});
test("Mustikkamaa exact operator point distinct from Keilaniemi and other beach saunas",()=>{
  const section=s("fi-laguuni-mustikkamaa-talviuintipaikka");
  assert.deepEqual(section.location,[60.18275024941293,24.993462914475533]);
  assert.equal(section.address,"Mustikkamaantie 8, 00570 Helsinki");
  assert.equal(section.sources.facts.url,"https://api.lipas.fi/v2/sports-sites/610647");
  assert.deepEqual(section.hours[0].week,Array(7).fill([{start:360,end:1260,restricted:true,note:"Kausikortilla"}]));
  assert.equal(section.hours[0].facilityOnly,undefined);
  assert.equal(section.hours[0].validTo,"2027-04-11");
  assert.deepEqual(section.hours[1].week,Array(7).fill(null));
  assert.equal(section.amenities.sauna.available,null);
  assert.deepEqual(section.admission[0].prices,["Mustikkamaan kausikortti 99 €","Keilaniemi ja Mustikkamaa yhdistelmäkausikortti 120 €"]);
  assert.match(section.hours[1].notes[0],/ei ole näkyvissä/);
  assert.equal(section.exceptions.length,0);
});

test("Zoolandia current weekly schedule can retire only its exact previous explicit holiday opening",()=>{
  const section=s("fi-zoolandian-savusauna-lieto");
  const route=newVenueProgrammes.find(item=>item.id===section.id);
  const updated=structuredClone(section);
  updated.exceptions[0]={from:"2026-12-31",to:"2026-12-31",unconfirmed:true};
  const now=new Date("2026-12-31T16:59:00Z");
  assert.ok(route.ownsPrevious(section,updated,now));
  assert.ok(route.ownsPrevious(updated,updated,now));
  const changed=structuredClone(section);
  changed.exceptions[0].intervals[0].end=1200;
  assert.equal(route.ownsPrevious(changed,updated,now),false);
});
