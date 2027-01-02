import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {saunaRenewals,finnishSaunaRoute} from "../scripts/fi-winter-sauna-renewals.mjs";

const stamp="2026-12-31T12:00:00Z";
const programmes=id=>[...saunaReviews,...saunaRenewals].find(r=>r.id===id);
const main="<title>Public sauna</title><article>Opening Hours</article>";
const extra="<title>Public sessions</title><article>Public dates</article>";
const fixture=review=>{
  const pool=saunaHours({...review,proof:saunaDocument(main).digest,...(review.supplement&&{
    supplement:{...review.supplement,proof:saunaDocument(extra).digest}
  })});
  const source={url:pool.url,checkedAt:stamp};
  const result=pool.parse(main,source,pool.id,extra);
  const rows=(label,date)=>hoursFor(result,result.hours.find(h=>h.label===label),date,"fi");
  return {pool,source,result,rows};
};
const window=(start,end)=>({start,end});

test("Radalla publishes only the 18 dated public sessions, not recurring Fridays or private brunches",()=>{
  const review=programmes("fi-rantasauna-iitti");
  const {pool,source,result,rows}=fixture(review);
  const label=result.hours[0].label;
  assert.equal(result.hours[0].validFrom,"2027-01-22");
  assert.equal(result.hours[0].validTo,"2027-03-26");
  assert.equal(result.exceptions.length,18);
  assert.deepEqual(result.exceptions.map(e=>e.from),[
    "2027-01-22","2027-01-27","2027-01-29","2027-02-03","2027-02-05","2027-02-10","2027-02-17","2027-02-19",
    "2027-02-24","2027-02-26","2027-03-03","2027-03-05","2027-03-10","2027-03-12","2027-03-17","2027-03-19","2027-03-24","2027-03-26"
  ]);
  assert.ok(result.exceptions.every(e=>JSON.stringify(e.intervals)===JSON.stringify([window(960,1260)])));
  assert.equal(rows(label,"2026-12-31"),null);
  assert.equal(rows(label,"2027-01-15"),null);
  assert.deepEqual(rows(label,"2027-01-27"),[window(960,1260)]);
  assert.equal(rows(label,"2027-02-12"),null);
  assert.equal(rows(label,"2027-02-28"),null);
  assert.equal(rows(label,"2027-03-27"),null);
  assert.throws(()=>pool.parse(main,source,pool.id,extra.replace("Public dates","Cancelled dates")));
  assert.throws(()=>pool.parse(main,source,pool.id,undefined));
});

test("Joensuu named sauna holiday changes do not replace Rento's Wednesday morning",()=>{
  const review=programmes("fi-joensuun-jaakarhut-joensuu");
  const {pool,source,result,rows}=fixture(review);
  assert.deepEqual(rows("Rento-sauna","2026-12-31"),[window(480,1380)]);
  assert.equal(rows("Ryhti-sauna","2026-12-31"),null);
  assert.deepEqual(rows("Ryhti-sauna","2027-01-01"),[window(480,1380)]);
  assert.deepEqual(rows("Ryhti-sauna","2027-01-02"),[window(480,1380)]);
  assert.deepEqual(rows("Ryhti-sauna","2027-01-04"),[window(600,1380)]);
  assert.deepEqual(rows("Ryhti-sauna","2027-01-06"),[window(480,1380)]);
  assert.deepEqual(rows("Rento-sauna","2027-01-06"),[window(420,1380)]);
  assert.deepEqual(rows("Ryhti-sauna","2027-03-29"),[window(480,1380)]);
  const old=structuredClone(result);
  old.hours[1].week=Array.from({length:7},()=>[window(600,1380)]);
  old.exceptions=review.normal.map(from=>({from,to:from,unconfirmed:true}));
  old.sources={hours:source};
  assert.equal(saunaTimetableKey(old),review.currentPrior[0]);
  assert.equal(pool.ownsPrevious(old,result,new Date(stamp)),true);
  old.hours[1].week[0][0].start=540;
  assert.equal(pool.ownsPrevious(old,result,new Date(stamp)),false);
  const invalid=saunaHours({...review,proof:saunaDocument(main).digest,sessionChanges:{"2027-01-06":{"Wrong sauna":"8-23"}}});
  assert.throws(()=>invalid.parse(main,source,invalid.id));
});

test("Löyly normalizes only the visible daily banner independently verified by the weekly source",()=>{
  const review=programmes("fi-loyly-helsinki");
  const document=clock=>'<title>Yleinen Sauna Helsinki | Löyly</title><main><div role="listitem" class="opening-hours_item is-pink w-dyn-item"><div class="opening-hours_text">Sauna avoinna '+clock+'</div></div><p>Public sauna</p></main>';
  const source={url:review.supplement.url,checkedAt:stamp};
  const first=saunaDocument(document("12-22"),review,source).digest;
  assert.equal(saunaDocument(document("13-23"),review,{...source,checkedAt:"2027-01-08T12:00:00Z"}).digest,first);
  assert.equal(saunaDocument(document("9-11 &amp; 13-23"),review,{...source,checkedAt:"2027-01-02T12:00:00Z"}).digest,first);
  assert.throws(()=>saunaDocument(document("12-21"),review,source));
  assert.throws(()=>saunaDocument(document("12-22").replace("<main>","<main hidden>"),review,source));
  assert.throws(()=>saunaDocument(document("12-22").replace("<main>","<main style='display: none'>"),review,source));
  assert.notEqual(saunaDocument(document("12-22").replace("Public sauna","Closed for repairs"),review,source).digest,first);
});

test("Liinalammin seasonal changing-room wristband access is separate from ticket office hours",()=>{
  const review=programmes("fi-liinalammin-talviuintipaikka-janakkala");
  const {result,rows}=fixture(review);
  const label=result.hours[0].label;
  assert.deepEqual(rows(label,"2027-01-01"),[window(330,1320)]);
  assert.deepEqual(rows(label,"2027-05-23"),[window(330,1320)]);
  assert.equal(rows(label,"2027-05-24"),null);
  assert.equal(rows(result.hours[1].label,"2027-01-01"),null);
  assert.match(result.hours[0].notes.join(" "),/Rannekkeita saa pääkirjastosta/u);
});

test("Löyly exact seven-template edition uses independent weekly programme, not hidden current-day banners",()=>{
  const review=programmes("fi-loyly-helsinki");
  const template='<title>Yleinen Sauna Helsinki | Löyly</title><div class="opening-hours_lines">'+
    Array.from({length:7},()=>'<div class="opening-hours_item is-pink is-hidden"><div class="opening-hours_text">SAUNA AVOINNA TÄNÄÄN</div></div>').join("")+'</div><p>Public sauna</p>';
  const changed=template.replace("Public sauna","Closed for repairs");
  const primary="<title>Public sauna weekly</title><article>Independent full timetable</article>";
  const source={url:review.url,checkedAt:"2027-01-02T05:11:00Z"};
  const scoped={...review,january2Proof:saunaDocument(primary).digest,january2TemplateProof:winterDocument(template).digest};
  const pool=saunaHours(scoped),out=pool.parse(primary,source,pool.id,template);
  assert.deepEqual(out.hours[0].week[5],[window(540,660),window(780,1380)]);
  assert.throws(()=>pool.parse(primary,source,pool.id,changed),/review/u);
  assert.throws(()=>pool.parse(primary,{...source,checkedAt:stamp},pool.id,template));
  assert.throws(()=>pool.parse(primary.replace("Independent","Conflicting"),source,pool.id,template));
});

test("Kisakallio January hours prefer the exact dedicated venue source, not dynamic storefront content",()=>{
  const legacy=programmes("fi-rantasauna-lohja");
  const old=saunaHours(legacy);
  const day=new Date("2027-01-02T05:15:00Z");
  assert.equal(finnishSaunaRoute(old,new Date("2027-01-01T10:00:00Z")),old);
  const current=finnishSaunaRoute(old,day);
  assert.equal(current.url,"https://www.kolmekampusta.fi/fi/meista/tilat/kisakallion-rantasauna");
  assert.equal(current.through,"2027-03-28");
  const section={id:legacy.id,name:legacy.name,website:legacy.url,environment:legacy.environment,sources:{hours:{url:legacy.url}}};
  const facility={id:legacy.id,municipalityCode:legacy.code,sections:[section]};
  assert.ok(current.matches(facility,section));
  assert.equal(current.matches(facility,{...section,website:"https://other.invalid"}),false);
  assert.throws(()=>current.parse(main,{url:current.url,checkedAt:day.toISOString()},current.id),/review/u);
});
test("Mukkula current source remains rental-only after the separately reviewed closure",()=>{
  const legacy=programmes("fi-mukkulan-kartanon-rantasaunat");
  const old=saunaHours(legacy);
  const current=finnishSaunaRoute(old,new Date("2027-01-02T05:15:00Z"));
  assert.equal(current.url,legacy.url);
  assert.equal(current.through,"2027-01-31");
  assert.throws(()=>current.parse("<title>Mukkula</title><p>Open all days</p>",{url:current.url,checkedAt:"2027-01-02T05:15:00Z"},current.id),/review/u);
});
