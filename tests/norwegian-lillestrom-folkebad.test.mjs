import { assertNorwegianReplay } from "./helpers/norwegian-replay.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {lillestromEvidence,lillestromProgramme,lillestromSources as src,lillestromVenue} from "../scripts/norwegian-lillestrom-folkebad.mjs";
import {availability,hoursFor,plannedSwimWindows,publicHoursFor} from "../src/availability.ts";
import {readSourceResponse} from "../scripts/source-response.mjs";

const ids=["no-dalen-svommehall","no-melvold-svommehall","no-skjetten-svommehall"];
const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T14:50:00Z");
const next=new Date("2026-12-11T15:00:00Z");
const find=(x,i)=>x.facilities.find(f=>f.id===ids[i]);
const sec=(x,i)=>find(x,i).sections[0];
function replay(base,now,docs,patch={}) {
  const calls=[],reports=[];
  return refreshNordicCatalogue(base,{
    now,report:message=>reports.push(message),download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      const url=String(input), val=patch[url]??docs[url];
      calls.push(url);
      if(val==="HTTP Refresh") return new Response(docs[url],{headers:{refresh:"0; url=/other/"}});
      if(typeof val!=="string") return new Response("",{status:val??404});
      return new Response(val,{headers:{"content-type":"text/html; charset=utf-8"}});
    },
  }).then(result=>({result,calls,reports}));
}
function sem(result,prev){
  const [d,m,s]=[0,1,2].map(i=>sec(result,i));
  const programme=(x,g,date)=>hoursFor(x,x.hours[g],date);
  assert.deepEqual(programme(d,0,"2026-12-13"),[{start:705,end:990}]);
  assert.deepEqual(programme(d,1,"2026-12-13"),[{start:705,end:960}]);
  assert.equal(publicHoursFor(d,d.hours[0],"2026-12-13")[0].end,960);
  assert.equal(programme(d,0,"2026-12-23"),null);
  for(const date of ["2026-12-21","2026-12-25","2026-12-28","2027-01-01"]) assert.deepEqual(programme(m,0,date),[]);
  assert.deepEqual(programme(m,0,"2027-01-04"),[{start:1080,end:1230}]);
  assert.equal(programme(m,1,"2027-01-04"),null);
  for(const date of ["2026-12-24","2027-01-05"]) assert.deepEqual(programme(s,0,date),[{start:390,end:435,restricted:true}]);
  for(const date of ["2026-12-29","2026-12-31"]) assert.deepEqual(programme(s,0,date),[]);
  assert.deepEqual(programme(s,1,"2026-12-18"),[{start:840,end:945,restricted:true}]);
  assert.equal(programme(s,1,"2027-01-08"),null);
  assert.equal(programme(s,0,"2026-12-20"),null);
  assert.equal(programme(s,2,"2026-12-24"),null);
  for(const [i,x] of [[0,d],[1,m],[2,s]]){
    assert.deepEqual(x.photos,sec(prev,i).photos);
    assert.deepEqual(x.booking,sec(prev,i).booking);
    assert.equal(x.amenities.sauna.available,true);
    assert.equal(x.hours.filter(g=>g.kind==="swim").every(g=>g.facilityOnly),true);
  }
  assert.equal(availability(find(result,0),at,true,[d],{date:"2026-12-13",minute:890,duration:20,length:25},(_x,g)=>!g.facilityOnly).kind!=="open",true);
  assert.deepEqual(plannedSwimWindows(d,d.hours[0],at,{date:"2026-12-13",minute:890,duration:20}),[{start:705,end:990,swimFrom:890,lastEntry:960}]);
  assert.equal(d.pools[0].length,25);
  assert.equal(s.pools[0].temperatureApproximate,28);
  assert.equal(m.pools.length,0);
  assert.match(d.visit.notes.join(" "),/Voksen 30 kr/);
  assert.match(m.visit.notes.join(" "),/Billettsalget|Salget stenger kl\. 20\.00/);
  assert.match(s.visit.notes.join(" "),/voksne over 18/);
  assert.ok(s.visit.links.some(x=>x.url.endsWith("/skjetten-svommehall.webp")));
  const request={date:"2027-01-04",minute:1140,duration:15};
  assert.notEqual(availability(find(result,1),at,true,[m],request).kind,"open");
}
test("pure schedules preserve separate gate, water, dated closures, named audience and gap semantics",()=>{
  const mock=structuredClone(seed);
  for(const [i,key] of [[0,"d"],[1,"m"],[2,"s"]]) {
    const s=sec(mock,i),{hours,exceptions}=lillestromProgramme(key,at.toISOString());
    s.hours=hours;s.exceptions=exceptions;
  }
  const d=sec(mock,0),m=sec(mock,1),s=sec(mock,2);
  assert.deepEqual(publicHoursFor(d,d.hours[0],"2026-12-13").map(x=>[x.start,x.end]),[[705,960]]);
  assert.equal(hoursFor(m,m.hours[1],"2027-01-04"),null);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-24"),[{start:390,end:435,restricted:true}]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-29"),[]);
  assert.equal(hoursFor(s,s.hours[1],"2027-01-08"),null);
});
test("raw proof checks rendering, scoped body alerts and official link destinations",()=>{
  const doc='<html><head><title>Svømmehall</title><link rel="canonical" href="https://test.invalid"></head><body>'+
    '<main><h1>Svømmehall</h1><p>Ope i dag</p><a href="/schedule">Opningstider</a></main><footer><p>Footer</p></footer></body></html>';
  for(const x of [doc.replace("<main>","<main hidden>"),doc.replace("/schedule","/detached"),
    doc.replace("<footer>","<footer><aside role=alert>Stengt i dag.<p>Kontakt svømmehallen.</p></aside>"),
    doc.replace("</head>","<style>main{display:none!important}</style></head>")]) {
    assert.notEqual(lillestromEvidence(x),lillestromEvidence(doc));
  }
  assert.throws(()=>lillestromEvidence(doc.replace("</head>",'<meta http-equiv=" Refresh " content="0;url=/closed/"></head>')),/redirect/);
});
test("exact incumbent venues; changed names, coordinates or basin cannot inherit the timetable",()=>{
  for(const i of [0,1,2]){
    const f=find(seed,i);
    assert.equal(lillestromVenue("no",f,f.sections[0]),["d","m","s"][i]);
    for(const edit of [
      x=>{x.name="Replacement aquatics";},x=>{x.sections[0].location=[59,12];},
      x=>{x.sections[0].pools=[{name:"Other",length:12}];},
    ]) {
      const bad=structuredClone(f);edit(bad);
      assert.equal(lillestromVenue("no",bad,bad.sections[0]),undefined);
    }
  }
});
test("opt-in exact public immutable, all six official sources and independent last-good replay",{
  skip:!process.env.LILLESTROM_LIVE_REPLAY,
},async t=>{
  const root="https://voltura.se/swim/data/no/";
  const read=async url=>{
    const r=await fetch(url,{headers:{"user-agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},redirect:"manual"});
    assert.equal(r.status,200,url);assert.equal(r.url,url);
    return r;
  };
  const manifest=await (await read(root+"current.v1.json")).json();
  const version=process.env.LILLESTROM_REPLAY_RELEASE??manifest.release;
  const catalogue=await (await read(root+"releases/"+version+"/catalog.v1.json")).json();
  assertNorwegianReplay(catalogue);
  t.diagnostic("NO immutable "+version);
  const docs={};
  for(const url of Object.values(src)) docs[url]=await readSourceResponse(await read(url),"text");
  const first=(await replay(catalogue,at,docs)).result;
  const changed=first.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(catalogue.facilities[i])).map(f=>f.id).sort();
  assert.deepEqual(changed,[...ids].sort());
  sem(first,catalogue);
  for(const i of [0,1,2]) assert.equal(sec(first,i).sources.hours.checkedAt,at.toISOString());
  const alert='<aside role="alert">Svømmehallen stengt i dag.<div><p>Mer informasjon hos kommunen.</p></div></aside>';
  const patch=(url,re,after)=>{const derived=docs[url].replace(re,after);assert.notEqual(derived,docs[url]);return derived;};
  for(const [i,url,change] of [
    [0,src.d,patch(src.d,/<\/body>/i,alert+"</body>")],
    [0,src.dm,patch(src.dm,src.d,src.d+"replacement/")],
    [1,src.m,patch(src.m,/<body\b/i,"<body hidden")],
    [1,src.school,patch(src.school,/<\/main>/i,alert+"</main>")],
    [2,src.s,patch(src.s,/<\/head>/i,'<style>main{display:none!important}</style></head>')],
    [2,src.sm,"HTTP Refresh"],
    [2,src.s,404],
  ]) {
    const {result}=await replay(first,next,docs,{[url]:change});
    for(const j of [0,1,2]){
      if(j===i) assert.deepEqual(find(result,j),find(first,j),url);
      else assert.equal(sec(result,j).sources.hours.checkedAt,next.toISOString(),url);
    }
  }
  const more=structuredClone(first),d=sec(more,0);
  d.exceptions.push({from:"2026-12-20",to:"2026-12-20",kind:"swim",intervals:[]});
  d.visit.notes.push("Independent visitor note");
  const {result}=await replay(more,next,docs);
  assert.deepEqual(find(result,0),find(more,0));
  assert.equal(sec(result,1).sources.hours.checkedAt,next.toISOString());
});

test("Dalen winter programme confirms January 10 reopening, not Østersund January 9",()=>{
  const mock=structuredClone(seed), d=sec(mock,0);
  const p=lillestromProgramme("d","2026-12-31T05:34:00.000Z");
  d.hours=p.hours;d.exceptions=p.exceptions;
  assert.deepEqual(hoursFor(d,d.hours[0],"2027-01-03"),[]);
  assert.deepEqual(hoursFor(d,d.hours[0],"2027-01-09"),[]);
  assert.deepEqual(hoursFor(d,d.hours[0],"2027-01-10"),[{start:705,end:990}]);
  assert.deepEqual(hoursFor(d,d.hours[1],"2027-01-10"),[{start:705,end:960}]);
  assert.deepEqual(publicHoursFor(d,d.hours[0],"2027-01-10"),[{start:705,end:960}]);
  assert.equal(hoursFor(d,d.hours[0],"2027-02-01"),null);
});
