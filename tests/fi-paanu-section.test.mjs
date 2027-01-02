import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {isPaanuHost,isPaanuSection,reviewedPaanuAddition,paanuAdditionalRoute,applyPaanuProgramme,createPaanuSection} from "../scripts/fi-paanu-section.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {marketInventoryDigest,validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const host=d=>d.facilities.find(f=>f.id==="fi-harman-kylpyla");
const active=()=>{const d=structuredClone(seed);host(d).sections.pop();return d;};
const now=new Date(Date.parse(host(seed).sections[1].sources.hours.checkedAt)+60000);
test("Paanu precise verified additional section replay retains primary and rejects forged or duplicate sections",()=>{
  const old=active(),primary=structuredClone(host(old).sections[0]);
  assert.ok(isPaanuHost(host(old)));
  assert.ok(isPaanuSection(host(seed).sections[1]));
  assert.equal(paanuAdditionalRoute(host(seed),now)?.id,"fi-paanu-relax-spa");
  assert.equal(paanuAdditionalRoute(host(seed),new Date("2027-02-01T10:00:00Z")),undefined);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(host(old).sections[0],primary);
  assert.equal(host(old).sections.length,2);
  assert.equal(marketInventoryDigest(old),marketInventoryDigest(seed));
  assert.equal(addReviewedVenues(old,seed),false);
  validateMarketCatalogue("fi",old,true);
  const bad=structuredClone(seed);host(bad).sections[1].address="Changed";
  assert.equal(reviewedPaanuAddition(active(),bad),undefined);
  assert.throws(()=>addReviewedVenues(active(),bad),/Paanu/);
  const duplicate=structuredClone(seed);duplicate.facilities[0].sections.push(structuredClone(host(duplicate).sections[1]));
  assert.equal(reviewedPaanuAddition(active(),duplicate),undefined);
  assert.throws(()=>addReviewedVenues(active(),duplicate),/Paanu/);
  const moved=active();host(moved).sections[0].location=[63,22];
  assert.throws(()=>addReviewedVenues(moved,seed),/Paanu/);
});
test("Paanu live programme has independent admission, age limits and January event",()=>{
  const section=host(seed).sections[1];
  assert.deepEqual(section.hours[0].week[0],[{start:660,end:1080},{start:1080,end:1260,restricted:true,note:"Vain aikuisille"}]);
  assert.deepEqual(section.hours[0].week[5],[{start:600,end:1320,restricted:true,note:"Vain aikuisille"}]);
  assert.deepEqual(section.hours[0].week[6],[{start:600,end:1200}]);
  assert.deepEqual(section.exceptions.find(x=>x.from==="2027-01-16").intervals,[{start:600,end:1050,restricted:true,note:"Vain aikuisille"}]);
  assert.deepEqual(section.admission[0].prices,["Aikuinen 29 €","Lapsi 0–12 v 20 €","Majoittuja aikuinen 15 € / lapsi 8 €"]);
  assert.equal(section.amenities.accessible.available,false);
  assert.equal(section.amenities.hotTub.available,true);
  assert.equal(section.reservationOnly,undefined);
  assert.ok(section.hours[1].week.every(d=>d===null));
  const html="<title>Public Paanu</title><article>Reviewed published programme</article>";
  const proof=saunaDocument(html).digest,f=structuredClone(host(seed)),primary=structuredClone(f.sections[0]);
  f.sections[1]=createPaanuSection(html,new Date(+now-60000).toISOString(),proof);
  assert.equal(applyPaanuProgramme(f,html,now.toISOString(),proof),true);
  assert.deepEqual(f.sections[0],primary);
  assert.equal(f.sections[1].sources.hours.checkedAt,now.toISOString());
  const before=structuredClone(f.sections[1]);
  assert.throws(()=>applyPaanuProgramme(f,html+"<p>Closed</p>",now.toISOString(),proof));
  assert.deepEqual(f.sections[1],before);
  f.sections[1].admission[0].prices=["Changed"];
  assert.throws(()=>applyPaanuProgramme(f,html,now.toISOString(),proof),/admission/);
});
test("Paanu collector plans secondary fields and isolates source failure from primary timetable",async()=>{
  const snapshot={...structuredClone(seed),facilities:[structuredClone(host(seed))],cardThumbnails:undefined};
  const items=[];
  await refreshNordicCatalogue(snapshot,{now,plan:(...args)=>items.push(args),report:()=>{}});
  assert.ok(items.some(x=>x[0]==="fi-paanu-relax-spa"&&x[1]==="hours"&&x[3]==="https://harmankylpyla.fi/paanu/"));
  assert.ok(items.some(x=>x[0]==="fi-paanu-relax-spa"&&x[1]==="admission"));
  assert.ok(items.some(x=>x[0]==="fi-harman-kylpyla"&&x[1]==="hours"));
  const body="Härmän Kylpylän allasosasto palvelee kaikkia, niin hotellin asukkaita kuin päiväkävijöitäkin! "+
    "Kylpylän aukioloajat Maanantai-torstai 7.00-21.00 Perjantai 7.00-22.00 Lauantai 8.00-22.00 Sunnuntai 8.00-20.00 "+
    "Arkipyhät arki-aukioloaikojen mukaan. Pukuhuoneet suljetaan 30 min kylpylän sulkeutumisen jälkeen "+
    "Kylpylän vuosihuolto:-14.-20.12.2026 huollamme 25m altaan ja lastenaltaan. Muut altaat käytössä."+
    "-16.12.2026 kylpylän höyrysauna (poissa käytöstä yhden päivän)"+
    "-4.-10.1.2027 huollamme keidasaltaan ja sen lastenaltaan. Muut altaat käytössä."+
    "-18.-24.1.2027 huollamme 16m altaan. Muut altaat käytössä. "+
    "Arkipyhät kylpylässä normaalien aukioloaikojen mukaisesti. Poikkeusaukioloajat: Lauantaina 16.1.2027 kylpylä avoinna klo 16.00 saakka. Klo 18.00 alkaen ysäribileet K18.";
  const html='<title>Kylpylä | Härmän Kylpylä</title><link rel="canonical" href="https://harmankylpyla.fi/kylpyla/"><main>'+body+'</main>';
  const fetchImpl=async u=>new Response(String(u)==="https://harmankylpyla.fi/kylpyla/"?html:"unavailable",
    {status:String(u)==="https://harmankylpyla.fi/kylpyla/"?200:404,headers:{"content-type":"text/html"}});
  const result=await refreshNordicCatalogue(snapshot,{now,download:async u=>String(u)==="https://harmankylpyla.fi/kylpyla/"?html:undefined,fetchImpl,report:()=>{}});
  const expectedSecondary=structuredClone(host(snapshot).sections[1]);
  // Independently reviewed photos are merged even when the programme fetch fails.
  // All other secondary-section fields must remain byte-for-byte unchanged.
  expectedSecondary.photos=[
    {url:"https://harmankylpyla.fi/wp-content/uploads/2026/05/2025_Paanu_Brandikuvat_WEB_040.jpg",source:"https://harmankylpyla.fi/kylpyla/",publisher:"Härmän Kylpylä",caption:"Paanu Relax Span allasosasto, erillinen rentoutuskylpylä.",cover:true},
    {url:"https://harmankylpyla.fi/wp-content/uploads/2025/12/Paanu-Relax-Spa-kylma-kuuma-kavelyallas.jpg",source:"https://harmankylpyla.fi/paanun-kylvyt/",publisher:"Härmän Kylpylä",caption:"Paanu Relax Span kylmä-kuumakävelyallas.",cover:false}
  ];
  assert.deepEqual(host(result).sections[1],expectedSecondary);
  assert.equal(host(result).sections[0].sources.hours.checkedAt,now.toISOString());
});
