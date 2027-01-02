import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {chromium} from "playwright";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {registryUi163,preciseRegistry163,preciseRegistryNote163,applyPreciseRegistry163 as apply} from "../scripts/norwegian-precise-register163.mjs";
const at="2027-01-02T15:09:00Z",f=r=>structuredClone(catalogue.facilities.find(x=>x.id===r.sectionId));
for(const r of preciseRegistry163){
 test(r.sectionId+" precision and exact venue guards",()=>{
  const a=f(r),b=f(r),s=a.sections[0],entry={facility:b,section:b.sections[0]};s.pools=structuredClone(r.priorPools);if(r.priorSource)s.sources.poolMeasurements=structuredClone(r.priorSource);
  const old=structuredClone(s);
  assert.equal(apply("no",a,s,entry,at),true);
  assert.deepEqual(s.pools,[{...(old.pools[0]??{name:"Opplæringsbasseng",kind:"teaching"}),length:r.length,width:r.width}]);
  assert.deepEqual(s.sources.poolMeasurements,{url:r.checkedUrl,checkedAt:r.checkedAt});
  assert.deepEqual({...s.sources,poolMeasurements:undefined},{...old.sources,poolMeasurements:undefined});
  for(const k of Object.keys(old))if(!["pools","sources","visit"].includes(k))assert.deepEqual(s[k],old[k]);
  for(const l of old.visit.links)assert.ok(s.visit.links.some(x=>x.url===l.url));for(const note of old.visit.notes)assert.ok(s.visit.notes.includes(note));
  assert.ok(s.visit.notes.includes(preciseRegistryNote163(r)));
  if(r.priorSource)assert.ok(s.visit.links.some(x=>x.url===r.priorSource.url));
  assert.equal(apply("no",a,s,entry,at),false);
  for(const k of ["address","location","website"]){const c=f(r),d=c.sections[0];d.pools=structuredClone(r.priorPools);d[k]="wrong";assert.equal(apply("no",c,d,entry,at),false);}
  const c=f(r),d=c.sections[0];d.pools=[{name:"Other",length:25}];assert.equal(apply("no",c,d,entry,at),false);
  assert.equal(apply("no",f(r),s,entry,at),false);
 });
}
test("Native national registry exact machine-readable values and owner bridge",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 for(const r of preciseRegistry163){
  const res=await fetch(r.checkedUrl,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);const j=await res.json(),d=j.data;
  assert.equal(d.id,r.registeredId);assert.equal(d.name,r.registeredName);assert.equal(d.category,"Svømme- og stupeanlegg");assert.equal(d.facility_type,"Opplæringsbasseng (inne)");
  assert.equal(d.owner,r.registeredOwner);assert.equal(d.operator,r.registeredOwner);assert.equal(d.municipality,r.municipality);assert.equal(d.status,"Eksisterende");assert.deepEqual([d.lat,d.lon],r.coordinates);assert.equal(d.built_year,r.built);assert.equal(d.last_rebuilt_year,r.rebuilt);
  assert.ok(j._meta.sources.some(x=>x.publisher==="Kultur- og likestillingsdepartementet"&&x.license==="https://data.norge.no/nlod/en/2.0/"));
  for(const [description,amount] of [["Lengde",r.length],["Bredde",r.width]])assert.deepEqual(d.measurements.filter(x=>x.description===description),[{description,amount,unit:"m"}]);
  const own=await fetch(r.ownerSource.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(own.status,200);const $=load(await own.text());$("script,style").remove();assert.ok($("body").text().replace(/\s+/gu," ").includes(r.ownerSource.match),r.sectionId);
  await new Promise(resolve=>setTimeout(resolve,300));
 }
});
test("Direct public official register exact IDs, same owners, and known whole-metre UI",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const b=await chromium.launch({headless:true});
 try {
  for(const r of preciseRegistry163){
   const p=await b.newPage();
   try{
    await p.goto(registryUi163,{waitUntil:"domcontentloaded",timeout:30000});
    await p.locator("input[type=text]").last().fill(r.searchName);
    await p.getByRole("button",{name:"Søk",exact:true}).click();
    await p.getByText("Liste",{exact:true}).click();
    await p.getByText(String(r.registeredId),{exact:true}).click({timeout:15000});
    await p.getByText("Kartkoordinater",{exact:true}).waitFor({timeout:15000});
    const text=await p.locator("body").innerText();
    for(const fact of [r.registeredName,"Anleggsnummer\n"+r.registeredId,"Kommune\n"+r.municipality,"Eier\n"+r.registeredOwner,"Drifter\n"+r.registeredOwner,"Anleggstype\nOpplæringsbasseng (inne)","Lengde: "+r.uiRounded[0]+" m","Bredde: "+r.uiRounded[1]+" m","Status\nEksisterende"])assert.ok(text.includes(fact),r.sectionId+": "+fact);
   }finally{await p.close();}
  }
 }finally{await b.close();}
});
