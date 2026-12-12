import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { horsensId, horsensUrl, parseHorsensPool } from "../scripts/horsens-pool-hours.mjs";
registerHooks({resolve(s,c,next){return next(c.parentURL?.includes("/src/")&&/^\.\/[a-z-]+$/u.test(s)?s+".ts":s,c);}});
const {findFacilities,initialFilters} = await import("../src/directory.ts");
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
seed.facilities = seed.facilities.filter(f=>f.id===horsensId);
const now = new Date("2026-12-10T12:00:00Z");
const source={url:horsensUrl,checkedAt:now.toISOString()};
const ordinary={
  "Aqua Forum":["06:00 – 08:00;11:00 – 21:00","06:00 – 21:00","06:00 – 08:00;11:00 – 21:00",
    "06:00 – 21:00","07:00 – 19:00","08:00 – 16:00","08:00 – 16:00"],
  "50m bassin":["14:00 – 16:00 (4 baner);16:00 – 18:00 (2 baner)","","",
    "14:00 – 16:00 (4 baner);16:00 – 18:00 (2 baner)","","10:30 – 16:00 (4 baner)","10:30 – 16:00 (4 baner)"],
  "Velværebassin":["06:00 – 08:00;14:00 – 16:00","06:00 – 07:45","06:00 – 08:00","","","08:00 – 16:00","08:00 – 16:00"],
};
const days="Mandag Tirsdag Onsdag Torsdag Fredag Lørdag Søndag".split(" ");
const schedule=([name,week])=>'<div data-venue="'+name+'"><ul>'+week.map((row,i)=>
  "<li><span>"+days[i]+"</span><div>"+row.split(";").filter(Boolean).map(t=>"<span>"+t+"</span>").join("")+"</div></li>").join("")+"</ul></div>";
const dates=["21.12.26","22.12.26","23.12.26","24.12.26","25.12.26","26.12.26","27.12.26",
  "28.12.26","29.12.26","30.12.26","31.12.26","01.01.27","02.01.27","03.01.27","04.01.27"];
const table = '<table><tr><td colspan="5">Juleferie 2026</td></tr><tr><td></td><td>Aqua Forum</td><td>Velvære bassin</td>'+
  '<td colspan="2">50m bassin</td></tr>'+dates.map((day,i)=>"<tr><td>"+day+"</td>"+
    ([3,4,5,10,11].includes(i)?'<td colspan="4">Lukket</td>':
      ([6,12,13].includes(i)?["08:00-16:00","08:00-16:00","10:30-16:00",""]:["07:00-19:00","07:00-19:00","07:00-10:00","15:00-19:00"])
        .map(t=>"<td>"+t+"</td>").join(""))+"</tr>").join("")+"</table>";
const html="<main><p>OBS. D. 11.12.26 lukker svømmehallen kl. 18:00, og der åbnes op for årets Christmas Night kl. 19:00.</p>"+
  "<p>Billetsalget lukker 40 min før lukketid. Der kaldes op af vandet 20 minutter før lukketid.</p>"+
  table+Object.entries(ordinary).map(schedule).join("")+"</main>";

test("Aqua Forum preserves true water windows, pool scopes, lane boundaries and date exceptions without implying entry",()=>{
  const venue=structuredClone(seed.facilities[0]);
  const section=venue.sections[0];
  Object.assign(section,parseHorsensPool(html,source,horsensId));
  section.sources.hours=source;
  const [main,long,entry]=section.hours;
  assert.equal(main.poolName,"Motionsbassin");
  assert.equal(long.poolName,"50 m bassin");
  assert.equal(section.hours.length,4);
  assert.deepEqual(hoursFor(section,main,"2026-12-14"),[{start:360,end:460},{start:660,end:1240}]);
  assert.deepEqual(hoursFor(section,long,"2026-12-14"),[{start:840,end:960,note:"4 baner"},{start:960,end:1080,note:"2 baner"}]);
  assert.deepEqual(hoursFor(section,long,"2026-12-20"),[{start:630,end:940,note:"4 baner"}]);
  assert.deepEqual(hoursFor(section,main,"2026-12-11"),[{start:420,end:1060}]);
  assert.deepEqual(hoursFor(section,long,"2026-12-11"),[]);
  for(const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
    for(const group of section.hours) assert.deepEqual(hoursFor(section,group,date),[]);
    assert.equal(availability(venue,now,true,venue.sections,{date,minute:780}).kind!=="open",true);
  }
  assert.deepEqual(hoursFor(section,long,"2026-12-21"),[{start:420,end:600},{start:900,end:1120}]);
  assert.deepEqual(hoursFor(section,long,"2027-01-03"),[{start:630,end:940}]);
  assert.equal(hoursFor(section,entry,"2026-12-21"),null);
  for(const [date,minute] of [["2026-12-11",1045],["2026-12-14",1225],["2026-12-21",1105]]) {
    for(const group of [main,long]) assert.deepEqual(plannedSwimWindows(section,group,now,{date,minute,duration:5}),[]);
    for(const length of [undefined,25,50]) assert.equal(findFacilities([venue],{...initialFilters(),length,plan:{date,minute,duration:5}},"name",undefined,now,true).length,0);
  }
  assert.equal(hoursFor(section,main,"2027-02-01"),null);
});

test("Aqua Forum failure retains last-good edition and check timestamp",async()=>{
  const cafeUrl="https://forumhorsens.dk/information/cafeen/";
  const cafeHtml="<title>Caféen - Forum Horsens</title><h1>Caféen</h1><p>Henvendelser til cafeen sker via mail</p>";
  const first=await refreshNordicCatalogue(seed,{now,report:assert.fail,fetchImpl:async url=>{
    if(url===cafeUrl)return new Response(cafeHtml);
    assert.equal(url,horsensUrl);return new Response(html);
  }});
  assert.equal(first.facilities[0].sections[0].amenities.cafe.available,true);
  for(const body of [html.replace("40 min","45 min"),html.replace("lukker svømmehallen kl. 18","lukker svømmehallen kl. 17"),
    html.replace("01.01.27","01.01.26"),html.replace("4 baner","5 baner"),html.replace("06:00 – 07:45","06:00 – 08:00")]){
    const reports=[];
    const next=await refreshNordicCatalogue(first,{now:new Date("2026-12-10T12:40:00Z"),
      report:r=>reports.push(r),fetchImpl:async url=>new Response(url===cafeUrl?cafeHtml:body)});
    assert.equal(reports.length,1);
    // The independent café refresh advances only the catalogue generation date.
    assert.deepEqual(next,{...first,generatedAt:"2026-12-10T12:40:00.000Z"});
  }
  const unavailable=await refreshNordicCatalogue(first,{now:new Date("2026-12-10T12:40:00Z"),
    report:()=>{},fetchImpl:async()=>new Response("Unavailable",{status:404})});
  assert.deepEqual(unavailable,first);
  const expired=await refreshNordicCatalogue(first,{now:new Date("2027-01-31T23:00:00Z"),
    report:()=>{},fetchImpl:async()=>new Response(html)});
  assert.deepEqual(expired,first);
});
