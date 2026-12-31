import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianWinterEditions, winterNorwegianPool } from "../scripts/norwegian-winter-hours.mjs";
import { winterDocument } from "../scripts/nordic-winter-document.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const id="no-sunnmorsbadet-fosnavag-as",spec=norwegianWinterEditions.find(s=>s.id===id);
const at=new Date("2026-12-31T17:27:00Z");
const beforeAt="2026-12-31T08:46:18.941Z";
const old="<title>Old timetable</title><article>Prior reviewed programme</article>";
const extra="<title>Holiday</title><article>Prior holiday programme</article>";
function venue(checkedAt=beforeAt){
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0];
  const prior=winterNorwegianPool({...spec,latest:undefined,proof:winterDocument(old).digest,extraProof:winterDocument(extra).digest},at);
  const source={url:spec.url,checkedAt};
  const p=prior.parse(old,source,id,extra);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions});
  s.sources.hours=source;
  s.sources.hoursSupplement=p.hoursSupplement;
  return f;
}
test("Sunnmørsbadet same-date morning evidence can migrate only from exact previous owned programme",()=>{
  const pool=winterNorwegianPool(spec,at),f=venue();
  assert.ok(pool.matches(f,f.sections[0]));
  const modified=venue();modified.sections[0].hours[0].week[1][0].start+=5;
  assert.equal(pool.matches(modified,modified.sections[0]),false);
  const newTime=venue("2026-12-31T12:30:00Z");
  assert.equal(pool.matches(newTime,newTime.sections[0]),false);
  const supplement=venue();supplement.sections[0].sources.hoursSupplement.checkedAt="2026-12-31T09:00:00Z";
  assert.equal(pool.matches(supplement,supplement.sections[0]),false);
  const wrong=venue();wrong.name="Other pool";assert.equal(pool.matches(wrong,wrong.sections[0]),false);
});
test("Sunnmørsbadet current direct programme supplies Jan4 opening without guessing other Mondays",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const pool=winterNorwegianPool(spec,at),f=venue(),s=f.sections[0];
  assert.ok(pool.matches(f,s));
  const html=await fetchNordicSource(spec.url,{retries:0}),extraHtml=await fetchNordicSource(spec.extraUrl,{retries:0});
  const result=pool.parse(html,{url:spec.url,checkedAt:at.toISOString()},id,extraHtml);
  assert.equal(result.hours[0].week[0],null);
  const jan4=result.exceptions.find(e=>e.from==="2027-01-04");
  assert.deepEqual(jan4.intervals.map(i=>[i.start,i.end]),[[390,510],[510,1200],[1200,1320]]);
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions});
  s.sources.hours=result.hours[0].source;s.sources.hoursSupplement=result.hoursSupplement;
  assert.ok(pool.matches(f,s));
});
