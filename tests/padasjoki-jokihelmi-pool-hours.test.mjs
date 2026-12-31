import test from "node:test";
import { registerHooks } from "node:module";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { createHash } from "node:crypto";
import { isReviewedJokihelmiProjection, jokihelmiAccordionUrl, jokihelmiPool, jokihelmiId, jokihelmiUrl } from "../scripts/padasjoki-jokihelmi-pool-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
registerHooks({resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier+".ts" : specifier,context);
}});
const {statusTimetables}=await import("../src/status-timetable.ts");
const at=new Date("2026-12-11T12:31:00Z");
const next=new Date("2026-12-11T12:41:00Z");
const s=c=>c.facilities.find(f=>f.id===jokihelmiId).sections[0];
const w=(x,date,kind="swim")=>hoursFor(x,x.hours.find(h=>h.kind===kind),date);
const spans=(...rows)=>rows.map(([start,end])=>({start,end}));
test("Jokihelmi accepts just the four independently reviewed exact source editions",()=>{
  for(const digest of [
    "76faeda545b8e330fff393499e1238651de3f5a38ff88a937d7a44a61b187822",
    "b9700ad53aec867ae7b8e9a6c45480e221bc9624f7909a2520f27a327268a438",
    "4afab17483ae02bcf3b46655ea776fd05ace1c0b4c35c363c995e747d7e36f9e",
    "4958f5c32b35bfcca4e9330882a92184c4944b9ee929bb2ce0d7719a28e96993",
  ]){
    assert.equal(isReviewedJokihelmiProjection(digest),true);
    assert.equal(isReviewedJokihelmiProjection("0"+digest.slice(1)),false);
  }
  assert.equal(isReviewedJokihelmiProjection(""),false);
  assert.equal(isReviewedJokihelmiProjection(null),false);
});
test("one exact Jokihelmi adapter and bounded Helsinki civil edition",()=>{
  assert.equal(finnishPools.filter(x=>x.id===jokihelmiId).length,1);
  assert.throws(()=>jokihelmiPool.parse("",{url:jokihelmiUrl,checkedAt:"2027-01-31T22:00:00Z"},jokihelmiId),/tarkistusjakso/u);
});
test("Jokihelmi accepts only the exact previously bounded public programme", () => {
  const source = {url:jokihelmiUrl,checkedAt:"2026-12-11T16:45:50.685Z"};
  const week = [spans([840,1170]),spans([390,570],[840,1170]),spans([840,1170]),
    spans([390,570],[840,1170]),[],spans([840,1050]),spans([840,1050])];
  const hours = [
    {kind:"swim",label:"Yleisuinti",facilityOnly:true,week,validFrom:"2026-12-11",validTo:"2027-01-10",source,notes:[]},
    {kind:"entry",label:"Sisäänpääsy",week:week.map(row=>row.length?null:[]),validFrom:"2026-12-11",
      validTo:"2027-01-10",source,notes:["Allastilat sulkeutuvat 30 minuuttia ennen hallin sulkemista. Perjantait ovat tilausuintia varten. Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu."]},
  ];
  const dates = [["2026-12-23","2026-12-26",[]],["2026-12-27","2026-12-30",null],
    ["2026-12-31","2027-01-01",[]],["2027-01-02","2027-01-05",null],["2027-01-06","2027-01-06",spans([840,1050])]];
  const exceptions = dates.flatMap(([from,to,row])=>hours.map(({kind,label})=>({
    kind,label,from,to,...(row===null||kind==="entry"&&row.length?{unconfirmed:true}:{intervals:row}),
  })));
  const section = {hours,exceptions,holidays:[],sources:{hours:source}};
  const replacement = {hours:hours.map(h=>({...h,validTo:"2027-01-31",source:{...source,checkedAt:"2026-12-31T12:00:00Z"}})),exceptions};
  const now = new Date("2026-12-31T12:00:00Z");
  assert.equal(jokihelmiPool.ownsPrevious(section,replacement,now),true);
  const changed=structuredClone(section);
  changed.hours[0].validTo="2027-01-09";
  assert.equal(jokihelmiPool.ownsPrevious(changed,replacement,now),false);
  changed.hours[0].validTo="2027-01-10";
  changed.exceptions[8].intervals[0].end=1080;
  assert.equal(jokihelmiPool.ownsPrevious(changed,replacement,now),false);
});
test("Jokihelmi exact live holiday, source/identity/facts and linked municipal photos",{skip:process.env.JOKIHELMI_LIVE!=="1"},async t=>{
  const base="https://voltura.se/swim/data/fi/";
  const p=await (await fetch(base+"current.v1.json")).json();
  assert.match(p.release,/^\d{8}T\d{9}Z$/u);
  const immutable=await fetch(base+"releases/"+p.release+"/catalog.v1.json");
  assert.equal(immutable.status,200);
  assert.match(immutable.headers.get("cache-control"),/immutable/u);
  const actual=await immutable.json();
  const html=await jokihelmiPool.fetch({fetchImpl:fetch});
  const nativeAccordion=await fetch(jokihelmiAccordionUrl,{redirect:"error",signal:AbortSignal.timeout(12000)});
  assert.equal(nativeAccordion.status,200);
  const bytes=new Uint8Array(await nativeAccordion.arrayBuffer());
  t.diagnostic("Immutable FI "+p.release+" and exact municipal HTML");
  const collector=(d,now,body,dependency="approved")=>refreshNordicCatalogue(d,{now,report(){},fetchImpl:async url=>{
    if(url===jokihelmiAccordionUrl){
      if(dependency==="missing")return new Response("",{status:404});
      if(dependency==="redirect")return new Response(null,{status:302,headers:{location:jokihelmiAccordionUrl+"&alternate=1"}});
      const headers=new Headers({"content-type":"application/javascript"});
      if(dependency==="refresh")headers.set("refresh","0; url=/other.js");
      return Object.defineProperty(new Response(dependency==="modified"?"void 0;":bytes,{headers}),"url",{value:url});
    }
    if(url!==jokihelmiUrl||body===undefined)return new Response("",{status:404});
    if(typeof body==="object")return new Response("",{status:302,headers:{location:body.location}});
    const headers=new Headers({"content-type":"text/html"});
    if(dependency==="page-policy")headers.set("content-security-policy","script-src 'none'");
    if(dependency==="page-refresh")headers.set("refresh","0; url=/other-pool");
    return Object.defineProperty(new Response(body,{headers}),"url",{value:url});
  }});
  const noSource=await collector(actual,at);
  const first=await collector(actual,at,html);
  assert.deepEqual(first.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(noSource.facilities[i])).map(f=>f.id),[jokihelmiId]);
  const single=d=>({...d,cardThumbnails:undefined,facilities:d.facilities.filter(f=>f.id===jokihelmiId)});
  const steady=await collector(single(first),next,html);
  const before=s(noSource), now=s(steady);
  for(const key of ["photos","pools","booking","location","address","website","notices","closure"])
    assert.deepEqual(now[key],before[key],key);
  assert.equal(now.sources.hours.checkedAt,next.toISOString());
  for(const date of ["2026-12-14","2026-12-16"])assert.deepEqual(w(now,date),spans([840,1170]));
  for(const date of ["2026-12-15","2026-12-17"])assert.deepEqual(w(now,date),spans([390,570],[840,1170]));
  assert.deepEqual(w(now,"2026-12-18"),[]);
  assert.deepEqual(w(now,"2026-12-19"),spans([840,1050]));
  for(const date of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
    assert.deepEqual(w(now,date),[]);
    assert.deepEqual(w(now,date,"entry"),[]);
  }
  for(const date of ["2026-12-27","2026-12-28","2026-12-29","2026-12-30","2027-01-02","2027-01-03","2027-01-04","2027-01-05","2027-01-11"])
    assert.equal(w(now,date),null);
  assert.deepEqual(w(now,"2027-01-06"),spans([840,1050]));
  assert.equal(w(now,"2027-01-06","entry"),null);
  assert.equal(now.hours[0].facilityOnly,true);
  assert.deepEqual(now.hours[0].notes,[]);
  assert.match(now.hours[1].notes.join(" "),/Viimeistä sisäänpääsyaikaa|viimeistä sisäänpääsyaikaa/u);
  const feature=steady.facilities.find(f=>f.id===jokihelmiId);
  for (const [date,intervals] of [["2026-12-15",spans([390,570],[840,1170])],["2027-01-06",spans([840,1050])]]) {
    assert.deepEqual(statusTimetables(feature,[now],next,true,date),
      [{scope:"Yleisuinti",needsScope:true,windows:intervals,access:"unconfirmed",checkedAt:next.toISOString(),stale:false}]);
    assert.deepEqual(plannedSwimWindows(now,now.hours[0],next,{date,minute:850,duration:20}),[]);
  }
  for(const date of ["2026-12-18","2026-12-24","2026-12-27"])
    assert.deepEqual(statusTimetables(feature,[now],next,true,date),[]);
  assert.equal(now.hours[0].poolLength,undefined);
  assert.deepEqual(plannedSwimWindows(now,now.hours[0],at,{date:"2027-01-06",minute:850,duration:20}),[]);
  assert.match(now.admission[0].prices[0],/5,00/u);
  assert.match(now.admission[0].prices[1],/arkisin klo 14–16: 4,00/u);
  assert.ok(now.amenities.babysim.available&&now.amenities.classes.available&&now.amenities.gym.available);
  assert.match(now.visit.notes.join(" "),/ennakkoon/u);
  assert.match(now.visit.notes.join(" "),/Vapaita ratoja ei taata/u);
  assert.match(now.visit.notes.join(" "),/32 °C.+30 °C/u);
  const photos=now.visit.links.filter(item=>item.title.startsWith("Kunnan kuva:"));
  assert.equal(photos.length,2);
  const imgHashes=await Promise.all(photos.map(async item=>{
    assert.ok(html.includes(item.url));
    const r=await fetch(item.url,{redirect:"error",signal:AbortSignal.timeout(12000)});
    assert.equal(r.status,200);
    assert.equal(r.url,item.url);
    assert.match(r.headers.get("content-type"),/^image\/jpeg\b/iu);
    return createHash("sha256").update(Buffer.from(await r.arrayBuffer())).digest("hex");
  }));
  assert.equal(new Set(imgHashes).size,2);
  const $=load(html,{sourceCodeLocationInfo:true});
  const main=$("main").get(0).sourceCodeLocation.endTag.endOffset;
  const footer=$("footer#colophon").get(0).sourceCodeLocation.startTag.endOffset;
  const article=$("main article").get(0).sourceCodeLocation.endTag.startOffset;
  const header=$("header .header-top").get(0).sourceCodeLocation.startTag.endOffset;
  const a=$("main article a").first().get(0).sourceCodeLocation.attrs.href;
  const alert='<aside role="alert"><h3>6. tammikuuta</h3><p>Suljettu koko päivän.</p></aside>';
  const changePanel=(id,change)=>{
    const panel=$("#"+id).get(0).sourceCodeLocation;
    const old=html.slice(panel.startOffset,panel.endOffset), changed=change(old);
    assert.notEqual(changed,old,id);
    return html.slice(0,panel.startOffset)+changed+html.slice(panel.endOffset);
  };
  const cases=[
    html.replace('id="accordion-aukioloajat"','id="accordion-aukioloajat" onclick="event.stopPropagation()"'),
    html.replace('class="accordion-item"','class="accordion-item" onclick="event.stopPropagation()"'),
    html.replace('class="accordion"','class="accordion" onclick="event.stopImmediatePropagation()"'),
    html.replace(/<main\b/u,'<main onpointerdown="event.preventDefault()"'),
    html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,""),
    html.replace('id="scripts-js"','id="scripts-js" type="application/json"'),
    html.replace("</body>",'<script src="'+jokihelmiAccordionUrl+'"></script></body>'),
    html.replace("</head>",'<meta http-equiv="Content-Security-Policy" content="script-src none"></head>'),
    changePanel("aukioloajat",old=>old.replace("20:00","21:00")),
    changePanel("aikuiset",old=>old.replace("5,00","6,00")),
    changePanel("aukioloajat",old=>old.replace("hidden",'hidden style="display:none!important"')),
    html.replace('aria-controls="aukioloajat"','aria-controls="kuntosali"'),
    html.replace("</head>",'<meta http-equiv="refresh" content="0;url=/suljettu"></head>'),
    html.replace("</head>","<style>main.site-main{display:none!important}</style></head>"),
    html.replace(/<body\b/u,"<body hidden"),html.replace(/<html\b/u,"<html inert"),
    html.slice(0,main)+alert+html.slice(main),html.slice(0,footer)+alert+html.slice(footer),html.slice(0,header)+alert+html.slice(header),
    html.slice(0,header)+'<aside aria-live="polite"><h3>6. tammikuuta</h3><p>Uimahalli suljettu.</p></aside>'+html.slice(header),
    html.slice(0,article)+'<figure aria-label="Uimahalli suljettu 6. tammikuuta" style="background-image:url(/media/jokihelmi-closure.png);width:400px;height:300px"></figure>'+html.slice(article),
    html.slice(0,a.startOffset)+'href="/new-swim-booking"'+html.slice(a.endOffset),
    {location:jokihelmiUrl+"?refresh=1"},
  ];
  for (const [i,caseBody] of cases.entries())
    assert.deepEqual(s(await collector(single(first),next,caseBody)),s(first),"mutation "+i);
  for(const dependency of ["missing","redirect","refresh","modified","page-policy","page-refresh"]){
    assert.deepEqual(s(await collector(single(first),next,html,dependency)),s(first),dependency);
  }
  const hidden=html.slice(0,footer)+"<div hidden>"+alert+"</div>"+html.slice(footer);
  assert.equal(s(await collector(single(first),next,hidden)).sources.hours.checkedAt,next.toISOString());
  const independent=single(structuredClone(first)), changed=s(independent);
  changed.exceptions.push({from:"2027-01-06",to:"2027-01-06",kind:"swim",intervals:[]});
  assert.deepEqual(s(await collector(independent,next,html)),changed);
  const remap=single(structuredClone(first)), altered=s(remap);
  altered.pools[1].length=9;
  const revised=s(await collector(remap,next,html));
  assert.deepEqual(revised.pools,altered.pools);
  assert.deepEqual(revised.photos,altered.photos);
  assert.ok(!revised.visit.notes.some(n=>n.includes("LIPAS-lämpötila")||n.includes("hierontapisteet")));
  const independentFacts=single(structuredClone(first)), prior=s(independentFacts);
  prior.sources.visit={url:"https://www.padasjoki.fi/",checkedAt:"2026-12-11T12:30:00Z"};
  prior.visit.notes.push("Erikseen tarkistettu käyntiohje.");
  prior.admission.push({...prior.admission[0],scope:"Oma ryhmä",prices:["12 €"]});
  const result=s(await collector(independentFacts,next,html));
  assert.deepEqual(result.visit,prior.visit);
  assert.deepEqual(result.admission,prior.admission);
  const wrong=single(structuredClone(actual)), moved=s(wrong);
  moved.location=[62,25];
  assert.deepEqual(s(await collector(wrong,next,html)),moved);
});
