import test from "node:test";
import assert from "node:assert/strict";
import {parseVantaaCurrentCalendar,applyVantaaCurrentDetails} from "../scripts/fi-vantaa-current-calendar.mjs";
import {finnishCityPoolUrl} from "../scripts/finnish-icelandic-pool-hours.mjs";
import {saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {hoursFor,noticeApplies} from "../src/availability.ts";
const now="2026-12-31T16:00:00Z";
const article="https://www.vantaa.fi/fi/ajankohtaista/uutinen/korjaustoita-hakunilan-uimahallissa-ja-vetokannaksen-talviuimapaikalla-korson-uimahalli-sulkeutuu-ensi-kevaana";
const main='<title>Korso</title><article><a href="'+article+'">Korson uimahalli sulkeutuu keväällä 2027</a></article>';
const extra="<title>City notice</title><article>Reviewed closure decision 31.3.2027</article>";
function result(id,until){
  const source={url:finnishCityPoolUrl(id),checkedAt:now};
  const parse=(_html,_source,_id,reviewedUntil)=>{assert.equal(reviewedUntil,until);return {hours:["swim","entry"].map(kind=>({kind,label:kind,source,notes:[],validFrom:"2026-12-31",validTo:until,week:Array.from({length:7},()=>[{start:960,end:1200}])})),exceptions:id==="fi-myyrmaen-uimahalli"?["2027-01-07","2027-03-06"].flatMap(date=>["swim","entry"].map(kind=>({kind,from:date,to:date,intervals:[]}))):[]};};
  const proofs={main:saunaDocument(main).digest,article:saunaDocument(extra).digest};
  const p=parseVantaaCurrentCalendar(main,source,id,extra,proofs,parse);
  assert.throws(()=>parseVantaaCurrentCalendar(main+"<p>New closure</p>",source,id,extra,proofs,parse));
  const gym={available:true},s={hours:p.hours,exceptions:p.exceptions,holidays:[],notices:[],sources:{hours:source},amenities:{gym},visit:{notes:["Unrelated"],links:[]}};
  applyVantaaCurrentDetails(s,id,p);
  return {s,gym,parse,proofs,source,p};
}
test("Korso closure decision does not close the currently functioning hall, final day unconfirmed",()=>{
  const id="fi-korson-uimahalli",{s,gym,parse,proofs,source}=result(id,"2027-03-31");
  assert.equal(noticeApplies(s.closure,"2027-03-30"),false);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-03-30","fi"),[{start:960,end:1200}]);
  assert.equal(hoursFor(s,s.hours[0],"2027-03-31","fi"),null);
  assert.equal(noticeApplies(s.closure,"2027-04-01"),true);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-04-01","fi"),[]);
  assert.equal(s.sources.status.url,article);
  assert.equal(s.amenities.gym,gym);
  assert.match(s.closure.text,/tarkkaa avauspäivää ei ole ilmoitettu/);
  assert.throws(()=>parseVantaaCurrentCalendar(main,source,id,extra+"<p>Reopening</p>",proofs,parse));
  assert.throws(()=>parseVantaaCurrentCalendar(main,source,id,undefined,proofs,parse));
});
test("Myyrmäki competition and repair days close pools only, gym remains separate",()=>{
  const id="fi-myyrmaen-uimahalli",{s,gym,p}=result(id,"2027-03-06");
  assert.equal(s.closure,undefined);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-03-06","fi"),[]);
  assert.equal(s.amenities.gym,gym);
  assert.equal(s.notices.length,2);
  assert.match(s.notices[1].text,/kuntosali avoinna/);
  applyVantaaCurrentDetails(s,id,p);assert.equal(s.notices.length,2);
});

test("Korso and Myyrmäki exact January successors retain remaining scoped exceptions and closing status",()=>{
 for(const [id,through] of [["fi-korson-uimahalli","2027-03-31"],["fi-myyrmaen-uimahalli","2027-03-06"]]){
  const source={url:finnishCityPoolUrl(id),checkedAt:"2027-01-02T04:03:10Z"},x=result(id,through);
  const old=x.parse;
  const parse=(h,src,site,end)=>{const p=old(h,src,site,end);p.hours.forEach(g=>g.source=source);p.exceptions.push({from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[]});return p;};
  const expected=parse(main,source,id,through);
  if(id==="fi-korson-uimahalli")for(const kind of ["swim","entry"])expected.exceptions.push({from:"2027-03-31",to:"2027-03-31",kind,unconfirmed:true});
  expected.hours.forEach(h=>h.validFrom="2027-01-01");
  expected.exceptions=expected.exceptions.filter(e=>e.from>="2027-01-01");
  const proofs={...x.proofs,key:saunaTimetableKey(expected)};
  const parsed=parseVantaaCurrentCalendar(main,source,id,extra,proofs,parse);
  assert.deepEqual(parsed.hours,expected.hours);
  assert.deepEqual(parsed.exceptions,expected.exceptions);
  assert.equal(Boolean(parsed.vantaaClosure),id==="fi-korson-uimahalli");
  assert.throws(()=>parseVantaaCurrentCalendar(main,source,id,extra,proofs,(...args)=>{const p=parse(...args);p.hours[0].week[0]=[];return p;}),/timetable changed/);
 }
});
