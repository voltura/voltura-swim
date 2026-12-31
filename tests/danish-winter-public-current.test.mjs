import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { danishCurrentWinterRoute,parseDanishCurrentWinterHours } from "../scripts/danish-winter-public-current.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import facilities from "./fixtures/danish-current-winter-2026-12-31/facilities.json" with {type:"json"};
const entries=[
  ["dk-aeroe-svoemmehal","aeroe","2027-01-09",[{start:600,end:840}],[]],
  ["dk-svoemmehallen-i-gudenaacenteret","gudenaa","2027-01-05",[{start:960,end:1060}],null],
  ["dk-naeshoejskolens-svoemmehal","harlev","2027-01-06",[{start:1140,end:1260}],null]
];
const now=new Date("2026-12-31T04:49:00Z");
for(const [id,file,first,slots,holiday] of entries)test(id+" renews only the positively verified ordinary programme and treats holidays correctly",()=>{
  const f=structuredClone(facilities.find(f=>f.id===id)),s=f.sections[0],r=danishCurrentWinterRoute(f,now),source={url:r.url,checkedAt:now.toISOString()};
  const html=read(new URL("./fixtures/danish-current-winter-2026-12-31/"+file+".html",import.meta.url),"utf8");
  assert.equal(r.matches(f,s),true);
  assert.equal(nordicRoute("dk",f,now,false).danish.through,"2027-01-31");
  const parsed=parseDanishCurrentWinterHours(html,source,id);
  const old=structuredClone(s.amenities);
  Object.assign(s,{hours:parsed.hours,exceptions:parsed.exceptions,sources:{...s.sources,hours:source}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(r.matches(f,s),true);
  assert.deepEqual(s.amenities,old);
  const h=d=>hoursFor(s,s.hours[0],d,"dk");
  assert.deepEqual(h("2026-12-31"),holiday);
  assert.deepEqual(h(first),slots);
  assert.equal(h("2027-02-01"),null);
  if(file==="aeroe")assert.deepEqual(h("2027-01-06"),[]);
  assert.throws(()=>parseDanishCurrentWinterHours(html.replace("</main>","<p>Closed today</p></main>"),source,id),/needs review/u);
  assert.throws(()=>parseDanishCurrentWinterHours(html,source,"wrong"),/needs review/u);
  assert.throws(()=>parseDanishCurrentWinterHours(html,{...source,checkedAt:"2027-02-01T04:00:00Z"},id),/needs review/u);
  s.exceptions.push({from:first,to:first,kind:"swim",intervals:[]});assert.equal(r.matches(f,s),false);
});
