import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {finnishPreviousProgramme} from "../scripts/finnish-year-end-hours.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {ametistiRegionalHours,ametistiId,ametistiOwner,ametistiRegionalUrl,isAmetistiRegionalProgramme} from "../scripts/fi-ametisti-regional-hours132.mjs";
import {finnishPools} from "../scripts/finnish-pool-hours-registry.mjs";
import {applyDecemberReview} from "../scripts/fi-december-review.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const now="2027-01-02T04:30:00Z", priorAt="2027-01-01T20:16:43.631Z", source={url:ametistiRegionalUrl,checkedAt:now};
const content="Lapland Hotels Luostotunturin ametistikylpylä on vieraiden käytössä päivittäin klo 10-21. Päivämäärät 01.06.2026-30.03.2027 Aika 10:00-21:00 Järjestäjä Lapland Hotels Luostotunturi Ametistikylpylä Paikka Lapland Hotels Luostontunturi Osoite Luppokeino 1 99555 Luosto Suomi Ametistikylpyläkäynnin hinnat klo 15-21: Aikuiset 18 € Lapset 4-12 v. 11 € Perhelippu 48 € Happy hour-hinta klo 10-15: Aikuiset 15 € Lapset 4-12 v. 9 € Perhelippu 41 €";
const fixture=(text=content)=>`<html><head><title>Ametistikylpylä | Luosto.fi</title><link rel="canonical" href="${ametistiRegionalUrl}"></head><body><main><h1>Ametistikylpylä</h1><p>${text}</p></main></body></html>`;
function prior(){const f=structuredClone(seed.facilities.find(f=>f.id===ametistiId)),s=f.sections[0]; const owner={url:ametistiOwner,checkedAt:priorAt};s.website=ametistiOwner;s.address="Luostontie 1, 99555 Luosto";s.location=[67.1573276638508,26.9148106027163];s.environment="indoor";
 s.sources.hours=owner;delete s.sources.hoursSupplement;delete s.sources.specialHours;delete s.closure;delete s.memberSwimming;delete s.nonPublicAccess;delete s.reservationOnly;s.holidays=[];s.pools=[{name:"Kylpylän altaat",kind:"leisure",temperature:[30,30],temperatureSource:{url:ametistiOwner,checkedAt:"2026-12-30T04:42:45.732Z"}}];s.sources.poolMeasurements={url:ametistiOwner,checkedAt:"2026-12-30T04:42:45.732Z"};
 s.hours=[{label:"Kylpylä",kind:"swim",week:Array.from({length:7},()=>[{start:600,end:1260}]),validFrom:"2026-12-31",validTo:"2027-01-31",source:owner,notes:["Kylpylään on päiväkävijöiden lippuja klo 10–15 ja klo 15–21. Viimeistä sisäänpääsyaikaa ei ole julkaistu."]}];s.exceptions=["2026-12-31","2027-01-01","2027-01-06"].map(from=>({from,to:from,kind:"swim",unconfirmed:true}));
 return {f,s};}
test("Ametisti exact independent regional organiser alternate preserves owner and holiday/entry uncertainty",()=>{
 const {f,s}=prior(),catalogue={...seed,facilities:[f]},before=structuredClone(s);
 assert.equal(finnishPreviousProgramme(s),"0602eea29cb0dd8ce8e71005be1fb75502634e46347e78a7c65c39465eeb764d");
 const html=fixture(),digest=nordicPageFingerprint(html,ametistiRegionalUrl).digest,a=ametistiRegionalHours(digest);
 assert.equal(finnishPools.filter(x=>x.id===ametistiId).length,1);assert.equal(finnishPools.find(x=>x.id===ametistiId).url,ametistiRegionalUrl);assert.ok(a.matches(f,s));
 assert.throws(()=>ametistiRegionalHours().parse(html,source,ametistiId),/edition/);
 for(const tamper of [content.replace("10-21.","9-21."),content.replace("30.03.2027","31.03.2027"),content.replace("Perhelippu 41 €","Perhelippu 42 €"),content+" Poikkeus: suljettu 6.1."]){
  const changed=fixture(tamper);assert.throws(()=>a.parse(changed,source,ametistiId));assert.throws(()=>ametistiRegionalHours(nordicPageFingerprint(changed,ametistiRegionalUrl).digest).parse(changed,source,ametistiId));}
 assert.throws(()=>a.parse(html,{...source,checkedAt:"2027-01-01T12:00:00Z"},ametistiId));assert.throws(()=>a.parse(html,{...source,checkedAt:"2027-02-01T12:00:00Z"},ametistiId));assert.throws(()=>a.parse(html,{...source,url:ametistiOwner},ametistiId));
 const result=a.parse(html,source,ametistiId);assert.deepEqual(result.exceptions,before.exceptions);assert.equal(result.hours[0].validFrom,"2027-01-02");assert.equal(result.hours[0].validTo,"2027-01-31");assert.deepEqual(result.hours[0].week,before.hours[0].week);assert.ok(!result.hours.some(h=>h.kind==="entry"));
 for(const [key,value] of [["address","other"],["website","https://example.com"],["environment","outdoor"],["reservationOnly",true],["closure",{kind:"temporary"}],["location",[0,0]]]){const old=s[key];s[key]=value;assert.equal(a.matches(f,s),false);s[key]=old;}
 const unrelated=structuredClone(s);unrelated.exceptions[2]={...unrelated.exceptions[2],intervals:[{start:600,end:1260}],unconfirmed:false};assert.equal(a.matches(f,unrelated),false);assert.equal(a.ownsPrevious(unrelated,result,new Date(now)),false);
 assert.ok(a.ownsPrevious(s,result,new Date(now)));assert.deepEqual(result.hoursSupplement,before.sources.hours);
 Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}});
 assert.ok(isCatalogue(catalogue));assert.ok(isAmetistiRegionalProgramme(s));assert.ok(a.matches(f,s));
 const next=a.parse(html,{...source,checkedAt:"2027-01-03T03:00:00Z"},ametistiId);assert.ok(a.ownsPrevious(s,next,new Date("2027-01-03T03:00:00Z")));assert.deepEqual(next.hoursSupplement,before.sources.hours);
 applyDecemberReview(catalogue,seed,now);assert.deepEqual(s.exceptions,before.exceptions);assert.deepEqual(s.admission,before.admission);assert.deepEqual(s.address,before.address);assert.deepEqual(s.pools,before.pools);
});
