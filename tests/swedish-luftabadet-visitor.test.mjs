import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { refreshLuftaVisitor, verifyLuftaGuestScope } from "../scripts/swedish-luftabadet-visitor.mjs";

const venue=JSON.parse(readFileSync(new URL("../data/registered-venues.json",import.meta.url))).find(v=>v.id==="luftabadet");
const url=venue.url,stamp="2027-01-01T16:00:00Z",today="2027-01-01",later="2027-01-02T10:00:00Z";
const html='<html><head><title>Poolområdet – Lufta Camping</title><link rel="canonical" href="'+url+'"></head><body><main><h4>Poolområdet</h4><p>POOLOMRÅDET<br>hålls tyvärr stängt 2027.</p><p>För våra incheckade gäster finns tillgång till en härlig vedeldad badtunna och bastu att hyra nere vid ån samt fler bastur på området.</p><p>Vedeldad bastu: 500 kr/3 timmar</p><p>Vedeldad bastu + vedeldad badtunna: 1200 kr/3 timmar.</p><p>Max 6 pers.</p><p>Bokas i restaurangen i god tid.</p></main></body></html>';
const start=()=>parseRegistered(venue,html,html,today,stamp);
const safe=async(_name,fn)=>{try{return await fn();}catch{return undefined;}};
test("exact public current guest restriction is not a public pool amenity",()=>{
  assert.equal(verifyLuftaGuestScope(html),true);
  for(const edited of [html.replace("2027.","2026."),html.replace("våra incheckade gäster","alla gäster"),html.replace("<p>För våra","<p hidden>För våra"),html.replace(url,"https://www.luftacamping.se/"),html.replace("Poolområdet – Lufta Camping","Andra badet")])assert.equal(verifyLuftaGuestScope(edited),false);
  const old=start(),f=refreshLuftaVisitor(old,undefined,stamp,today,html),s=f.sections[0];
  assert.match(s.visit.notes.join(" "),/endast för incheckade campinggäster.*inte ett publikt alternativ/);
  assert.deepEqual(s.sources.visit,{url,checkedAt:stamp});
  assert.deepEqual(s.amenities,old.sections[0].amenities);assert.deepEqual(s.pools,old.sections[0].pools);
  assert.deepEqual(s.closure,old.sections[0].closure);assert.deepEqual(s.hours,old.sections[0].hours);
  assert.deepEqual(s.admission,old.sections[0].admission);
  assert.equal(refreshLuftaVisitor({...old,municipalityCode:"0000"},undefined,stamp,today,html).sections[0].visit,undefined);
});
test("prior evidence retained only on transport or fresh exact closure, never rolled into next year",()=>{
  const old=start(),f=refreshLuftaVisitor(old,undefined,stamp,today,html),s=f.sections[0];
  const retry=refreshLuftaVisitor(old,s,later,"2027-01-02",undefined).sections[0];
  assert.deepEqual(retry.sources.visit,s.sources.visit);
  assert.deepEqual(retry.visit,s.visit);
  const changed=refreshLuftaVisitor(f,s,later,"2027-01-02",html.replace("incheckade gäster","gäster")).sections[0];
  assert.deepEqual(changed.visit.notes,[]);assert.equal(changed.sources.visit,undefined);assert.deepEqual(changed.closure,s.closure);
  const expired=refreshLuftaVisitor(f,s,"2028-01-01T10:00:00Z","2028-01-01",undefined).sections[0];
  assert.deepEqual(expired.visit.notes,[]);assert.equal(expired.sources.visit,undefined);
});
test("registered per-venue import uses its existing opening response without separate visitor fetch",async()=>{
  let reads=0;
  const prior=start(),f=(await importRegistered(async u=>{if(u===url){reads++;return html;}throw Error("synthetic transport");},safe,{facilities:[prior]},stamp,today)).find(x=>x.id===venue.id);
  assert.ok(f);
  assert.equal(f.sections[0].sources.visit.checkedAt,stamp);
  assert.equal(reads,1);
  assert.match(f.sections[0].visit.notes.join(" "),/endast för incheckade campinggäster/);
  assert.deepEqual(f.sections[0].closure,prior.sections[0].closure);
});
