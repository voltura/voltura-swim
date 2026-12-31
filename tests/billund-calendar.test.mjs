import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { load } from "cheerio";
import { parseBillundCalendar,billundRoute } from "../scripts/billund-calendar.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";
const id="dk-billund-bad",url="https://billund-bad.dk/aabningstider/",endpoint="https://billund-bad.dk/wp-json/bb-hours/v1/week";
const now=new Date("2026-12-31T03:02:00Z"),source={url,checkedAt:now.toISOString()};
const fixture=f=>read(new URL("./fixtures/billund-calendar/"+f,import.meta.url),"utf8");
const html=fixture("page.html"),next=fixture("week-01.json");
const seed=JSON.parse(read(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id===id);
const input={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
const at=result=>result.facilities[0].sections[0];
const parse=(page=html,api=next)=>parseBillundCalendar(page,source,id,api);
const group=(s,day,label)=>s.hours.find(h=>h.label===label&&h.validFrom<=day&&h.validTo>=day);
const swim=(s,day,label)=>hoursFor(s,group(s,day,label),day,"dk");
const morning="Morgensvømning",pool="Svømmehal/Wellness",entry="Billetsalg – sidste adgang ikke oplyst";
const setConfig=(page,transform)=>{
  const $=load(page);
  $("div.bb-hours[data-config]").each((_,e)=>$(e).attr("data-config",JSON.stringify(transform(JSON.parse($(e).attr("data-config"))))));
  return $.html();
};
const run=(input,p,api,now)=>refreshNordicCatalogue(input,{reviewedSeed:{...seed,facilities:[current],cardThumbnails:undefined},now,report:()=>{},
  download:async address=>{if(address===url)return p;throw Error("unrelated fixture");},
  fetchImpl:async address=>{
    if(address===url)return new Response(p,{headers:{"content-type":"text/html"}});
    if(String(address).startsWith(endpoint+"?date="))return new Response(api,{headers:{"content-type":"application/json"}});
    throw Error("unrelated fixture");
  },
});
test("Billund reads the actual holiday calendar, not the static fallback, and preserves tomorrow's closure",()=>{
  const s={...parse(),holidays:[]};
  assert.deepEqual(swim(s,"2026-12-31",morning),[]);
  assert.deepEqual(swim(s,"2026-12-31",pool),[]);
  assert.deepEqual(swim(s,"2027-01-01",pool),[]);
  assert.deepEqual(swim(s,"2026-12-30",pool),[{start:600,end:900}]);
  assert.deepEqual(swim(s,"2027-01-02",morning),[{start:420,end:540}]);
  assert.deepEqual(swim(s,"2027-01-05",pool),[{start:630,end:705},{start:840,end:1050}]);
  assert.equal(swim(s,"2027-01-05",entry),null);
  assert.equal(group(s,"2027-01-11",pool),undefined);
  assert.equal(group(s,"2027-01-05",pool).source.url,endpoint+"?date=2027-01-04");
});
test("Billund fails closed on a malformed, inconsistent or newly restricted official calendar",()=>{
  const bad=transform=>{const data=JSON.parse(next);transform(data);return JSON.stringify(data);};
  for(const api of [bad(d=>d.rows.pool.pop()),bad(d=>d.rows.pool[2].date="2027-01-08"),
    bad(d=>d.rows.pool[1].slots[0][1]="25:00"),bad(d=>d.rows.wellness[1].slots=[]),
    bad(d=>d.note="Kun medlemmer"),bad(d=>d.week=2),bad(d=>d.rows.morning[0].restricted=true)])assert.throws(()=>parse(html,api));
  assert.throws(()=>parse(setConfig(html,c=>({...c,endpoint:"https://other.invalid"}))));
  assert.throws(()=>parse(html.replace('id="bb-hours-1"','hidden id="bb-hours-1"')));
  assert.throws(()=>parse(html.replace("fløjtet op","skal forlade bygningen")));
  assert.throws(()=>parseBillundCalendar(html,{...source,checkedAt:"2027-01-04T10:00:00Z"},id,next));
});
test("Billund collector refreshes both weeks, resolves exact old unknown closures, rolls without extrapolation",async()=>{
  const initial=structuredClone(input),prior=at(initial);
  assert.equal(billundRoute(initial.facilities[0],now).matches(initial.facilities[0],prior),true);
  const originalPools=structuredClone(prior.pools);
  const good=await run(initial,html,next,now),s=at(good);
  assert.equal(s.sources.hours.checkedAt,source.checkedAt);
  assert.equal(s.exceptions.some(e=>e.from==="2026-12-31"&&e.unconfirmed),false);
  assert.deepEqual(swim(s,"2026-12-31",pool),[]);
  assert.deepEqual(s.pools,originalPools);
  const later=new Date("2026-12-31T04:02:00Z"),broken=await run(good,html,"{}",later);
  assert.deepEqual(at(broken).hours,s.hours);
  assert.equal(at(broken).sources.hours.checkedAt,source.checkedAt);
  const rolled=new Date("2027-01-04T09:00:00Z"),newPage=setConfig(html,c=>({...c,initial:JSON.parse(next)}));
  const following=JSON.parse(next);
  const shift=value=>new Date(Date.parse(value)+7*86400000).toISOString().slice(0,10);
  following.monday=shift(following.monday);following.start=shift(following.start);following.end=shift(following.end);
  following.week=2;following.label="11 – 17. januar 2027";
  for(const rows of Object.values(following.rows))for(const row of rows)row.date=shift(row.date);
  const changed=await run(good,newPage,JSON.stringify(following),rolled),r=at(changed);
  assert.equal(r.sources.hours.checkedAt,rolled.toISOString());
  assert.equal(group(r,"2027-01-18",pool),undefined);
  assert.deepEqual(swim(r,"2027-01-12",pool),[{start:630,end:705},{start:840,end:1050}]);
  assert.ok(r.exceptions.some(e=>e.from==="2026-12-31"&&e.intervals?.length===0));
  const wrong=structuredClone(good.facilities[0]);wrong.sections[0].address="Other street";
  assert.equal(billundRoute(wrong,rolled).matches(wrong,wrong.sections[0]),false);
});
