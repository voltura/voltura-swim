import test from "node:test";
import assert from "node:assert/strict";
import {poolProgrammeDetailRoute} from "../scripts/fi-pool-programme-details.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {hoursEntry} from "../scripts/finnish-pool-hours-shared.mjs";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
const now=new Date("2026-12-31T14:50:00Z");
const doc="<title>Pool</title><article>Reviewed programme</article>",extra="<title>City</title><article>Reviewed city rule</article>";
function result(id,url,label,baseWeek,until="2027-01-31"){
  const source={url,checkedAt:now.toISOString()},base={hours:[hoursEntry(label,"swim",baseWeek,"2026-12-30",until,source)],exceptions:[]};
  const route=poolProgrammeDetailRoute({id,url,parse:()=>structuredClone(base)},now,{main:saunaDocument(doc).digest,extra:saunaDocument(extra).digest});
  const p=route.parse(doc,source,id,extra);
  const s={hours:p.hours,exceptions:p.exceptions,holidays:[],notices:[],sources:{hours:source}};
  assert.equal(route.ownsPrevious(s,p,now),true);
  assert.throws(()=>route.parse(doc+"<p>New closure</p>",source,id,extra));
  route.applyDetails({},s,p);
  return {route,p,s,base};
}
test("Runni published holiday closure does not falsely open public smoke sauna before Jan14",()=>{
  const {s}=result("fi-runnin-kylpyla","https://spahotelrunni.fi/etusivu/aukioloajat/","Savusauna ja spa-osasto (päivälippu)",[null,null,null,[{start:960,end:1320}],[{start:840,end:1320}],[{start:840,end:1320}],null]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-07","fi"),[]);
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-14","fi"),[{start:960,end:1320}]);
});
test("Lauritsala women's spring swim is scoped and leaves ordinary pool programme unchanged",()=>{
  const {s,base,route}=result("fi-lauritsalan-uimahalli","https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli","Yleisöuinti",Array.from({length:7},()=>[{start:600,end:1050}]),"2027-04-03");
  const g=s.hours[1];
  assert.deepEqual(s.hours[0],base.hours[0]);
  assert.equal(g.validTo,"2027-05-02");
  assert.deepEqual(hoursFor(s,g,"2027-01-17","fi"),[{start:1080,end:1170,restricted:true,note:"Vain naiset"}]);
  assert.match(g.notes[0],/18–18.30, vain korttimaksu/);
  assert.deepEqual(plannedSwimWindows(s,g,now,{date:"2027-01-17",minute:1080,duration:30}),[]);
  assert.throws(()=>route.parse(doc,s.sources.hours,"fi-lauritsalan-uimahalli"));
});
test("Suonenjoki partial sauna maintenance not a whole-facility closure; special swim events described",()=>{
  const {s,p,route,base}=result("fi-suonenjoen-uimahalli","https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/","Yleisöuinti",Array.from({length:7},()=>[{start:660,end:1170}]));
  route.applyDetails({},s,p);
  assert.equal(s.notices.length,1);
  assert.equal(s.notices[0].from,"2027-01-04");
  assert.equal(s.notices[0].unavailableAmenities,undefined);
  assert.deepEqual(s.hours[0].week,base.hours[0].week);
  assert.match(s.hours[0].notes[0],/29.4.2027/);
  assert.equal(s.closure,undefined);
});
