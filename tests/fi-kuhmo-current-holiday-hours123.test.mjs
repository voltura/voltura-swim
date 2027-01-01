import test from "node:test";
import assert from "node:assert/strict";
import {finnishYearEndEditions,finnishJan1Current119Spec,finnishYearEndPool,finnishPreviousProgramme} from "../scripts/finnish-year-end-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
const id="fi-kuhmon-uimahalli",old=finnishYearEndEditions.find(x=>x.id===id);
const now="2027-01-01T23:30:00Z",spec=finnishJan1Current119Spec(old,now);
const html="<title>Kuhmo</title><main><h1>Kuhmo</h1><p>Current dated pool timetable</p></main>";
const proof=winterDocument(html).digest,oldAt="2026-12-31T23:45:35.702Z",source={url:spec.url,checkedAt:now};
test("Kuhmo Jan1 published dated pool hours preserve exact Jan1–17 dates without future weekly inference",()=>{
 assert.equal(finnishJan1Current119Spec(old,new Date(Date.parse(spec.alternateFrom)-1).toISOString()),old);
 assert.equal(spec.from,"2027-01-01");assert.equal(spec.through,"2027-01-17");
 const prior=finnishYearEndPool({...old,proof}).parse(html,{url:source.url,checkedAt:oldAt},id);
 const section={hours:prior.hours,exceptions:prior.exceptions,holidays:[],sources:{hours:{url:source.url,checkedAt:oldAt}}};
 const pool=finnishYearEndPool({...spec,alternate:proof,currentPrevious:finnishPreviousProgramme(section)});
 assert.throws(()=>pool.parse(html,{url:source.url,checkedAt:oldAt},id));
 assert.throws(()=>pool.parse(html.replace("Current","Future"),source,id));
 const result=pool.parse(html,source,id);assert.equal(result.hours.length,2);
 for(const h of result.hours){assert.deepEqual(h.week,Array(7).fill(null));assert.equal(h.validFrom,"2027-01-01");assert.equal(h.validTo,"2027-01-17");}
 assert.deepEqual(result.exceptions,prior.exceptions.filter(e=>e.from>="2027-01-01"));
 assert.ok(pool.ownsPrevious(section,result,new Date(now)));
 const changed=structuredClone(section);changed.exceptions[0].intervals=[{start:0,end:10}];
 assert.equal(pool.ownsPrevious(changed,pool.parse(html,source,id),new Date(now)),false);
});
