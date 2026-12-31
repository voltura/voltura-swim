import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { publicAdditions } from "../scripts/fi-public-additions.mjs";
import { finnishYearEndRoute } from "../scripts/finnish-year-end-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { hoursFor } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import facilities from "./fixtures/fi-yrjo-saimaa-current-2026-12-31/facilities.json" with {type:"json"};
const now=new Date("2026-12-31T05:55:00Z");
const get=id=>structuredClone(facilities.find(f=>f.id===id));
const html=name=>read(new URL("./fixtures/fi-yrjo-saimaa-current-2026-12-31/"+name+".html",import.meta.url),"utf8");
const windows=(s,date)=>hoursFor(s,s.hours[0],date,"fi")?.map(({start,end})=>[start,end]);
function verify(route,f,content){
  const source={url:route.url,checkedAt:now.toISOString()},s=f.sections[0];
  assert.ok(route.matches(f,s));
  const result=route.parse(content,source,f.id);
  assert.ok(route.ownsPrevious(s,result,now));
  const bad=structuredClone(s);
  bad.exceptions.push({from:"2027-01-03",to:"2027-01-03",kind:"swim",intervals:[]});
  assert.equal(route.ownsPrevious(bad,result,now),false);
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.ok(route.ownsPrevious(s,route.parse(content,source,f.id),now));
  return s;
}
test("Yrjönkatu confirms public women's Sunday 07–20 from new year, not expired special-card dates or the post-entry water allowance",()=>{
  const f=get("fi-yrjonkatu"),route=publicAdditions.find(x=>x.id===f.id),content=html("yrjo");
  const s=verify(route,f,content);
  assert.deepEqual(windows(s,"2026-12-31"),[[390,900]]);
  assert.deepEqual(windows(s,"2027-01-01"),[]);
  assert.deepEqual(windows(s,"2027-01-03"),[[420,1200]]);
  assert.equal(s.hours[0].validFrom,"2026-12-31");
  assert.ok(s.hours[0].notes[0].includes("Naisten uintipäivät"));
  assert.ok(s.exceptions.every(e=>e.from>="2026-12-31"));
  assert.throws(()=>route.parse(content.replace("Sun 7.00-20.00","Sun 8.00-20.00"),{url:route.url,checkedAt:now.toISOString()},f.id));
});
test("Saimaa Rauha's exact holiday edition renews pool exit times, not unannounced Epiphany hours",()=>{
  const f=get("fi-saimaan-rauhan-kylpyla"),route=finnishYearEndRoute(finnishPools.find(x=>x.id===f.id),now),content=html("saimaa");
  const s=verify(route,f,content);
  assert.deepEqual(windows(s,"2026-12-31"),[[600,1230]]);
  assert.deepEqual(windows(s,"2027-01-01"),[[600,1230]]);
  assert.deepEqual(windows(s,"2027-01-03"),[[600,1050]]);
  assert.deepEqual(windows(s,"2027-01-04"),[[720,1170]]);
  assert.equal(windows(s,"2027-01-06"),undefined);
  assert.ok(s.hours[0].notes.some(x=>x.includes("Kattosauna")));
  assert.throws(()=>route.parse(content.replace("Ma-la 10–21","Ma-la 10–20"),{url:route.url,checkedAt:now.toISOString()},f.id));
});
