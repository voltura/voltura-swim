import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseMosfellsbaerPool,mosfellsbaerHoursUrl } from "../scripts/mosfellsbaer-pool-hours.mjs";
import { parseFjardabyggdPool,fjardabyggdHoursUrl,fjardabyggdHolidayUrl } from "../scripts/fjardabyggd-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";
const source={url:mosfellsbaerHoursUrl,checkedAt:"2026-12-31T00:19:00Z"};
const read=f=>readFileSync(new URL("./fixtures/"+f+"-2026-12-30.html",import.meta.url),"utf8");
const mos=read("mos-pools"),fjarda=read("fjarda-pools"),holiday=read("fjarda-holidays");
const ids=["is-lagafellslaug","is-varmarlaug","is-stefanslaug","is-sundlaug-eskifjardar","is-sundlaugin-faskrudsfirdi"];
const seed=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const snapshot={...seed,facilities:seed.facilities.filter(f=>ids.includes(f.id)),cardThumbnails:undefined};
const pages=new Map([[mosfellsbaerHoursUrl,mos],[fjardabyggdHoursUrl,fjarda],[fjardabyggdHolidayUrl,holiday],
  ["https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar",fjarda]]);
const clock=new Date(source.checkedAt);
function run(previous,map,now,requests=[]){
  return refreshNordicCatalogue(previous,{reviewedSeed:snapshot,now,report:()=>{},fetchImpl:async url=>{
    if(!map.has(url))throw Error("unrelated fixture");
    requests.push(url);
    return Object.defineProperty(new Response(map.get(url),{headers:{"content-type":"text/html"}}),"url",{value:url});
  }});
}
const get=(data,id)=>data.facilities.find(f=>f.id===id).sections[0];
test("Mosfellsbær holiday table is controlled and assigns each pool its own opening times",()=>{
  const lap=parseMosfellsbaerPool(mos,source,"lagafellslaug");
  const varm=parseMosfellsbaerPool(mos,source,"varmarlaug");
  assert.deepEqual(lap.exceptions.find(x=>x.from==="2026-12-31").intervals,[{start:480,end:720}]);
  assert.deepEqual(varm.exceptions.find(x=>x.from==="2026-12-31").intervals,[{start:480,end:780}]);
  assert.deepEqual(varm.exceptions.find(x=>x.from==="2026-12-26").intervals,[]);
  for(const changed of [mos.replace("accordion-panel-107954\" aria-expanded","wrong-panel\" aria-expanded"),
    mos.replace("Afgreiðslutímar um jól og áramót 2026","Afgreiðslutímar um jól og áramót 2025"),
    mos.replace(">Varmárlaug</th>",">Lágafellslaug</th>")]){
    assert.notEqual(changed,mos);assert.throws(()=>parseMosfellsbaerPool(changed,source,"varmarlaug"));
  }
});
test("three Fjarðabyggð holiday tables apply only to the named pools and share one news request",async()=>{
  const requests=[];
  const result=await run(snapshot,pages,clock,requests);
  assert.equal(requests.filter(u=>u===fjardabyggdHolidayUrl).length,1);
  for(const id of ids){
    const s=get(result,id);
    assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01","is"),[]);
    assert.equal(s.sources.hours.checkedAt,clock.toISOString());
    assert.equal(s.sources.specialHours.url,id.includes("lagafell")||id.includes("varmarl")?mosfellsbaerHoursUrl:fjardabyggdHolidayUrl);
  }
  const stef=get(result,"is-stefanslaug"),esk=get(result,"is-sundlaug-eskifjardar"),fas=get(result,"is-sundlaugin-faskrudsfirdi");
  assert.deepEqual(hoursFor(stef,stef.hours[0],"2026-12-27","is"),[{start:780,end:1080}]);
  assert.deepEqual(hoursFor(esk,esk.hours[0],"2026-12-27","is"),[{start:660,end:960}]);
  assert.deepEqual(hoursFor(fas,fas.hours[0],"2026-12-31","is"),[]);
  const broken=new Map(pages);
  broken.set(fjardabyggdHolidayUrl,holiday.replace("Sundlaug Eskifjarðar</h3>","Sundlaug óþekkt</h3>"));
  assert.notEqual(broken.get(fjardabyggdHolidayUrl),holiday);
  const later=new Date("2026-12-31T12:19:00Z");
  const next=await run(result,broken,later);
  assert.deepEqual(get(next,"is-sundlaug-eskifjardar").hours,esk.hours);
  assert.deepEqual(get(next,"is-sundlaug-eskifjardar").exceptions,esk.exceptions);
  assert.equal(get(next,"is-stefanslaug").sources.hours.checkedAt,later.toISOString());
  const after=new Date("2027-01-02T12:19:00Z"),afterRequests=[];
  const afterResult=await run(result,pages,after,afterRequests);
  assert.equal(afterRequests.filter(u=>u===fjardabyggdHolidayUrl).length,0);
  assert.deepEqual(get(afterResult,"is-stefanslaug").exceptions,stef.exceptions);
  assert.throws(()=>parseFjardabyggdPool(fjarda,{url:fjardabyggdHoursUrl,checkedAt:source.checkedAt},"eskifjordur"),/Missing published/);
});
