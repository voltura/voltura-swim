import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import venues from "../data/registered-venues.json" with { type: "json" };
import {importRegistered} from "../scripts/registered.mjs";

const v=venues.find(x=>x.id==="vanningen");
const day="2026-12-20", before=day+"T09:00:00Z", after=day+"T14:00:00Z";
const row=(label, value)=>"<tr><td>"+label+"</td><td>"+value+"</td></tr>";
const late="12.00-16.00 Lek och bad<br>16.00-20.30 Motionssimning<br>Kassan stänger kl. 19.30";
const early="10.00-13.30 Lek och bad<br>13.30-16.30 Motionssimning<br>Kassan stänger kl. 15.30";
const holiday=[["21-22/12",late],["23/12",early],["24/12","Stängt"],["25/12","Stängt"],["26/12",early],
  ["27-30/12",late],["31/12","Stängt"],["1/1","Stängt"],["2-4/1",late],["5-6/1",early]].map(x=>row(...x)).join("");
const weekly=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(x=>row(x,
  x==="Måndag"?"07.00-08.00 Morgonsim (bad till 08.30)<br>10.00-11.00 Vuxensim (bad till 12.00)<br>12.00-16.00 Lek och bad":
    "12.00-16.00 Lek och bad")).join("");
const page='<link rel="canonical" href="'+v.hoursUrl+'"><main><time datetime="2026-12-17T09:27:11+01:00"></time>'
  + '<table><caption>Tabellen visar öppettider under jul och nyår för det allmänna badet på Vanningen. Endast träningsbassängen är öppen.<br>'
  + 'Längre ner hittar du tider som gäller utanför dessa datum.<br>'
  + 'Vuxensim och morgonsim fortsätter som vanligt under ordinarie öppettider, dagar vi har öppet som helg är det inget morgonsim eller vuxensim (23/12 och 6/1).'
  + '</caption>'+holiday+'</table><table>'+weekly+'</table></main>';
const children='<link rel="canonical" href="'+v.secondaryPoolHoursUrl+'"><main><time datetime="2026-12-17T09:23:56+01:00"></time>'
  + '<p>Bassängen är öppen för barn under sju år och har särskilda öppettider för allmänheten.</p>'
  + '<div class="sv-collapsible-content"><h3>Öppettider undervisningsbassängen</h3>'
  + '<p>Under jul och nyår har vi undervisningsbassängen öppen 12-16 under ordinarie öpettider och när vi har öppet som helg gäller tiden 10-15 (23/12 och 6/1).</p><table>'
  + [["Måndag 21/12","12.00-16.00"],["Tisdag 22/12","12.00-16.00"],["Onsdag 23/12","10.00-15.00"],
    ["Torsdag 24/12","Stängt"],["Fredag 25/12","Stängt"],["Lördag 19/12","10.00-12.00"],["Söndag 20/12","10.00-12.00"]]
    .map(x=>row(...x)).join("")+'</table></div></main>';
const get=async (primary, secondary, stamp, prior, today = day)=>{
  const fetch=async url=>{
    if(url===v.url||url===v.hoursUrl) return primary;
    if(url===v.secondaryPoolHoursUrl && secondary) return secondary;
    throw new Error("HTTP 503");
  };
  const scope=async (name,run)=>{
    if(![v.name,v.secondaryPoolHoursUrl].includes(name)) return;
    try{return await run();} catch{return undefined;}
  };
  return (await importRegistered(fetch,scope,{facilities:prior?[prior]:[]},stamp,today)).find(x=>x.id===v.id);
};
const evidence=(s,date,label)=>s.exceptions.find(x=>x.from===date&&x.label===label);

test("Vanningen reads the prepended holiday board without mixing play, swimming, last admission or teaching",async()=>{
  const [s]=(await get(page,children,before)).sections;
  assert.equal(s.exceptions.filter(x=>x.label==="Kassan").length,17);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours.find(g=>g.label==="Motionssim").poolLength,25);
  assert.deepEqual(evidence(s,"2026-12-22","Motionssim").intervals,[{start:960,end:1230,note:"Motionssim"}]);
  assert.deepEqual(evidence(s,"2026-12-24","Motionssim").intervals,[]);
  assert.deepEqual(evidence(s,"2026-12-22","25-metersbassängen").intervals,[
    {start:720,end:960,note:"Lek och bad"},{start:960,end:1230,note:"Motionssim"}]);
  assert.deepEqual(evidence(s,"2026-12-22","Kassan").intervals,[{start:720,end:1170}]);
  assert.deepEqual(evidence(s,"2026-12-21","25-metersbassängen").intervals.slice(0,2),[
    {start:420,end:510,note:"Motionssim"},{start:600,end:720,note:"18-årsgräns",restricted:true}]);
  assert.deepEqual(evidence(s,"2026-12-24","25-metersbassängen").intervals,[]);
  for (const [date,start,end] of [["2026-12-20",600,720],["2026-12-22",720,960],["2027-01-06",600,900]]) {
    assert.deepEqual(evidence(s,date,"Undervisningsbassängen").intervals,[
      {start,end,restricted:true,note:"För barn under 7 år med vuxen i bassängen"}]);
  }
  assert.equal(evidence(s,"2026-12-27","Undervisningsbassängen").unconfirmed,true);
});

test("Vanningen retains confirmed scoped data on missing dates or independent teaching failure",async()=>{
  const prior=await get(page,children,before), [s]=prior.sections;
  const partial=page.replace(row("27-30/12",late),"");
  const [retained]=(await get(partial,children,after,prior)).sections;
  assert.deepEqual(retained.exceptions,s.exceptions);
  assert.deepEqual(retained.sources.hours,s.sources.hours);
  for(const degraded of [undefined,children.replace(row("Tisdag 22/12","12.00-16.00"),"")]) {
    const [replay]=(await get(page,degraded,after,prior)).sections;
    assert.equal(replay.sources.hours.checkedAt,after);
    const teaching=replay.hours.find(group=>group.poolKind==="teaching");
    assert.equal(teaching.source.checkedAt,before);
    assert.deepEqual(evidence(replay,"2026-12-22","Undervisningsbassängen"),evidence(s,"2026-12-22","Undervisningsbassängen"));
  }
});


test("Vanningen's 30 December rolling board removes past days and Wednesday adult swimming only", async () => {
  const revised = readFileSync(new URL("./fixtures/vanningen-2026-12-30.html", import.meta.url), "utf8");
  const stamp = "2026-12-30T23:35:00.000Z";
  const prior = await get(page, children, before);
  const [s] = (await get(revised, undefined, stamp, prior, "2026-12-31")).sections;
  assert.equal(s.sources.hours.checkedAt, stamp);
  assert.equal(s.hours[0].validFrom, "2026-12-30");
  assert.deepEqual(evidence(s, "2026-12-30", "25-metersbassängen").intervals, [
    {start:420,end:510,note:"Motionssim"}, {start:720,end:960,note:"Lek och bad"},
    {start:960,end:1230,note:"Motionssim"},
  ]);
  assert.deepEqual(evidence(s, "2026-12-30", "Kassan").intervals, [{start:420,end:510},{start:720,end:1170}]);
  assert.deepEqual(evidence(s, "2027-01-04", "25-metersbassängen").intervals.slice(0,2), [
    {start:420,end:510,note:"Motionssim"},{start:600,end:720,note:"18-årsgräns",restricted:true},
  ]);
  assert.deepEqual(evidence(s,"2027-01-02","Motionssim").intervals,[{start:810,end:990,note:"Motionssim"}]);
  assert.deepEqual(evidence(s,"2027-01-04","Motionssim").intervals,[
    {start:420,end:510,note:"Motionssim"},{start:600,end:720,note:"18-årsgräns",restricted:true},
    {start:960,end:1230,note:"Motionssim"}]);
  assert.deepEqual(evidence(s, "2027-01-04", "Kassan").intervals, [{start:420,end:510},{start:600,end:1170}]);
  assert.equal(s.hours.find(g=>g.poolKind==="teaching").source.checkedAt,before);
  const failed = revised.replace("10.00-12.00 Vuxensim", "10.30-12.00 Vuxensim");
  const [kept] = (await get(failed, undefined, "2026-12-31T12:00:00Z", { ...prior, sections:[s] }, "2026-12-31")).sections;
  assert.deepEqual(kept.sources.hours,s.sources.hours);
  assert.deepEqual(kept.exceptions,s.exceptions);
});
