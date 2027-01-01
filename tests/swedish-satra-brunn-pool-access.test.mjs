import assert from "node:assert/strict";
import { test } from "node:test";
import {collectSatraBrunnPoolAccess,satraBrunnRoutes,verifySatraPublicBath,verifySatraCurrentSpa,verifySatraMeasurement,verifySatraAccess,verifySatraMuseumContinuity,verifySatraOwnershipContinuity} from "../scripts/swedish-satra-brunn-pool-access.mjs";
const site="https://satrabrunn.se/spa/oppettider-i-badhuset/",spa="https://satrabrunn.se/spa/",measure="https://satrabrunn.se/cykelpaket/",access="https://satrabrunn.se/att-gora/guidade-visningar/",museum="https://brunnsmuseet.substack.com/p/nyhetsbrev-62",transfer="https://brunnsmuseet.substack.com/p/nyhetsbrev-82";
const now="2027-01-01T10:00:00Z",later="2027-01-10T10:00:00Z";
const page=(url,title,heading,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main><h1>'+heading+'</h1>'+body+'</main></body></html>';
const pages={
  [site]:page(site,"Öppettider i badhuset - Sätra Brunn","Öppettider i badhuset",'<p>Priser och öppettider nedan gäller för dig som vill ta ett dopp i poolen eller träna ett pass på gymmet, utan att vara hotellgäst eller bokat Spa över dagen.</p><h2>Allmänbad i Pool &amp; Bubbelpool</h2><p>Entré gäller för pool, bubbelpool, dusch &amp; bastu.</p>'),
  [spa]:page(spa,"Spa | Sätra Brunn Sköna spabehandlingar och varma bad","Sätra Brunn Spa",'<p>Stor pool med 34 grader varmt vatten, bubbelpool och bastu</p><p>Vår spaavdelning 34 gradig pool Bubbelpool</p>'),
  [measure]:page(measure,"Cykelpaket - Sätra Brunn","Cykelpaket",'<p>Dag 2 fortsätter färden till oss på Sätra Brunn</p><p>Här kan man bada i vår 15 meter långa varma bassäng som håller 34 grader eller ta ett dopp i bubbelpoolen.</p><p>Sist ändrad: måndag 24 juni, 2019 Publicerad av: Sätra Brunn</p>'),
  [access]:page(access,"Guidade visningar - Sätra Brunn","Guidade visningar",'<p>Tillgängligheten för rörelsehindrade är mycket begränsad i våra 1700-tals hus, men på området i övrigt samt i vår matsal och badhus går det bra att ta sig runt med rullstol/rullator.</p>'),
  [museum]:page(museum,"30 år med friskvårdshuset på Sätra Brunn (#62)","30 år med friskvårdshuset på Sätra Brunn (#62)",'<p>1994 invigdes det länge efterlängtade friskvårdshuset, även omnämnt som det nya badhuset, på Sätra Brunn.</p><p>Den nya simbassängen med 34-gradigt vatten och anpassning för rörelsehindrade</p><p>Idag är simbassängen fortsatt en stor tillgång för spagästerna</p>'),
  [transfer]:page(transfer,"Sätra Brunn har fått ny ägare (#82) - by Gustav Fröjdlund","Sätra Brunn har fått ny ägare (#82)",'<p>Sätra Brunn Hälsobrunn Resort AB (556805-1022) har sålts via aktieöverlåtelse.</p><p>Tillträdet skedde den 21 maj 2026.</p><p>verksamheten kommer att fortsätta utan några omedelbara förändringar.</p>'),
};
const create=()=>({id:"satra-brunn-spa",name:"Sätra Brunn",operator:"Sätra Brunn",municipalityCode:"1981",sections:[{id:"satra-brunn-spa",name:"Sätra Brunn",website:site,address:"Sätra Brunn",environment:"indoor",pools:[{name:"Varmbassängen",kind:"leisure",temperature:[34,34],temperatureSource:{url:spa,checkedAt:now}}],amenities:{hotTub:{available:true,source:{url:spa,checkedAt:now}}},hours:[{label:"Allmänbad"}],sources:{facts:{url:spa,checkedAt:now}},visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("Sätra exact public bath, historic main measurement, current same pool and ownership continuity all independently scoped",()=>{
  assert.equal(verifySatraPublicBath(pages[site]),true);
  assert.equal(verifySatraCurrentSpa(pages[spa]),true);
  assert.equal(verifySatraMeasurement(pages[measure]),true);
  assert.equal(verifySatraAccess(pages[access]),true);
  assert.equal(verifySatraMuseumContinuity(pages[museum]),true);
  assert.equal(verifySatraOwnershipContinuity(pages[transfer]),true);
  assert.equal(verifySatraMeasurement(pages[measure].replace("15 meter","20 meter")),false);
  assert.equal(verifySatraMeasurement(pages[measure].replace("2019","2026")),false);
  assert.equal(verifySatraAccess(pages[access].replace("och badhus","och hotell")),false);
  assert.equal(verifySatraAccess(pages[access].replace('<p>Tillgängligheten','<p hidden>Tillgängligheten')),false);
  assert.equal(verifySatraMuseumContinuity(pages[museum].replace("Idag är simbassängen fortsatt","Idag är simbassängen inte")),false);
  assert.equal(verifySatraOwnershipContinuity(pages[transfer].replace("utan några omedelbara förändringar","efter omfattande ombyggnad")),false);
});
test("historic 15m physical main only, current 34 preserved, separate existing hot tub and no current lift claim",async()=>{
  const f=create(),urls=[],r=await collectSatraBrunnPoolAccess(f,undefined,now,async u=>{urls.push(u);return read(u)},attempt),s=r.sections[0];
  assert.deepEqual(urls,[site,spa,measure,museum,transfer,access]);
  assert.equal(s.pools[0].length,15);
  assert.equal(s.pools[0].width,undefined);
  assert.equal(s.pools[0].depth,undefined);
  assert.deepEqual(s.pools[0].temperature,f.sections[0].pools[0].temperature);
  assert.deepEqual(s.pools[0].temperatureSource,f.sections[0].pools[0].temperatureSource);
  assert.deepEqual(s.amenities.hotTub,f.sections[0].amenities.hotTub);
  assert.equal(s.sources.poolMeasurements.url,measure);
  assert.match(s.visit.notes[1],/2019.*inte en ny mätning/);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/inte bekräftat hur man kan komma ned/);
  assert.equal(s.amenities.accessible.source.url,access);
  assert.deepEqual(s.hours,f.sections[0].hours);
  assert.deepEqual(satraBrunnRoutes(f,s),{measurement:measure,accessible:access});
  assert.equal(satraBrunnRoutes({...f,municipalityCode:"0000"},s),undefined);
});
test("historical continuity not repeatedly fetched, independent measurements preserved, failures separate",async()=>{
  const f=create(),r=await collectSatraBrunnPoolAccess(f,undefined,now,read,attempt),urls=[];
  const fresh=await collectSatraBrunnPoolAccess(f,r.sections[0],later,async u=>{urls.push(u);return read(u)},attempt);
  assert.deepEqual(urls,[site,spa,access]);
  assert.equal(fresh.sections[0].sources.poolMeasurements.checkedAt,later);
  const changed=await collectSatraBrunnPoolAccess(r,r.sections[0],later,async u=>u===access?"<p>Closed</p>":read(u),attempt);
  assert.equal(changed.sections[0].pools[0].length,15);
  assert.equal(changed.sections[0].amenities.accessible.available,null);
  const missing=await collectSatraBrunnPoolAccess(f,undefined,now,async u=>u===museum?"<p>Different</p>":read(u),attempt);
  assert.equal(missing.sections[0].pools[0].length,undefined);
  assert.equal(missing.sections[0].amenities.accessible.available,true);
  const independent=create();independent.sections[0].pools[0].length=16;independent.sections[0].sources.poolMeasurements={url:"https://example.org/",checkedAt:now};
  const kept=await collectSatraBrunnPoolAccess(f,independent.sections[0],later,read,attempt);
  assert.equal(kept.sections[0].pools[0].length,16);
  assert.equal(kept.sections[0].sources.poolMeasurements.url,"https://example.org/");
  const badOwner=await collectSatraBrunnPoolAccess(r,r.sections[0],later,async u=>u===spa?"<p>Different venue</p>":read(u),attempt);
  assert.equal(badOwner.sections[0].pools[0].length,undefined);
  assert.equal(badOwner.sections[0].amenities.accessible.available,null);
  assert.deepEqual(badOwner.sections[0].pools[0].temperature,[34,34]);
});
