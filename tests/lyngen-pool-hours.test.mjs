import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyLyngenEdition, identifyLyngenVenue, lyngenHoursUrl, lyngenRulesUrl } from "../scripts/lyngen-pool-hours.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
registerHooks({resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier+".ts" : specifier,context);
}});
const {statusTimetables}=await import("../src/status-timetable.ts");
const ids=["no-eidebakken-svommehall","no-lenangen-svommehall"];
const get=(c,i)=>c.facilities.find(f=>f.id===ids[i]);
const base="https://voltura.se/swim/data/no/";
const firstAt=new Date("2026-12-11T12:09:00Z");
const nextAt=new Date("2026-12-11T12:14:00Z");

test("Lyngen school exteriors appear in the right pool galleries and on cards",async()=>{
  const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  const facilities=seed.facilities.filter(f=>ids.includes(f.id));
  applyReviewedPhotos(facilities);
  const cards=facilityThumbnails(facilities);
  for(const [i,id] of ids.entries()) {
    const cover=cards.get(id);
    assert.equal(cover.publisher,"Lyngen kommune");
    assert.ok(cover.url.endsWith((i===0?"Eidebakken":"Lenangen")+"%20skole.jpg"));
    assert.equal(gallery(get(seed,i))[0].url,cover.url);
  }
});

test("Lyngen exact record requires current period, same venue, unchanged old or owned programmes",async()=>{
  const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  for(const [i,id] of ids.entries()) {
    const f=seed.facilities.find(f=>f.id===id),s=f.sections[0];
    assert.equal(identifyLyngenVenue("no",f,s,firstAt.toISOString()),i);
    assert.equal(identifyLyngenVenue("dk",f,s,firstAt.toISOString()),undefined);
    assert.equal(identifyLyngenVenue("no",f,s,"2026-12-20T23:10:00Z"),undefined);
    const changed=structuredClone(f);
    changed.sections[0].exceptions.push({from:"2026-12-14",to:"2026-12-14",intervals:[]});
    assert.equal(identifyLyngenVenue("no",changed,changed.sections[0],firstAt.toISOString()),undefined);
    changed.sections[0].exceptions=[];
    changed.sections[0].address="Videregående";
    assert.equal(identifyLyngenVenue("no",changed,changed.sections[0],firstAt.toISOString()),undefined);
  }
});

test("Lyngen renews only its exact 2026 prices at twelve hours with matching venue evidence",async()=>{
  const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  const at=firstAt.toISOString(), due=new Date(+firstAt+12*60*60_000).toISOString();
  for(const [i,id] of ids.entries()) {
    const facility=get(seed,i), section=facility.sections[0];
    assert.equal(identifyLyngenVenue("no",facility,section,at),i);
    applyLyngenEdition(i,[true,true],section,at);
    const original=structuredClone(section.admission);
    assert.equal(original[0].url,lyngenHoursUrl);
    assert.match(original[0].title,/2026/u);
    assert.match(original[0].prices[0],/70 NOK/u);
    applyLyngenEdition(i,[true,true],section,new Date(Date.parse(due)-1).toISOString());
    assert.deepEqual(section.admission,original);
    const evidence=[true,true];
    evidence[i]=false;
    assert.throws(()=>applyLyngenEdition(i,evidence,section,due),/timetable/u);
    assert.deepEqual(section.admission,original);
    for(const mutate of [
      a=>a[0].url=lyngenRulesUrl, a=>a[0].prices[0]="80 NOK", a=>a[0].terms=[],
      a=>a[0].title="Bassengpriser 2027", a=>a.push(structuredClone(a[0])),
      a=>a[0].checkedAt="2026-12-19T10:00:00Z",
    ]) {
      const altered=structuredClone(section);
      mutate(altered.admission);
      const before=structuredClone(altered.admission);
      applyLyngenEdition(i,[true,true],altered,due);
      assert.deepEqual(altered.admission,before,id);
    }
    assert.equal(identifyLyngenVenue("no",{...facility,operator:"Other"},section,due),undefined);
    assert.equal(identifyLyngenVenue("no",facility,section,"2026-12-20T23:00:00Z"),undefined);
    applyLyngenEdition(i,[true,true],section,due);
    assert.deepEqual(section.admission,[{...original[0],checkedAt:due}]);
  }
});

test("Lyngen real shared transport, exact programme audiences, scoped alerts and hidden main",
  {skip:process.env.LYNGEN_LIVE!=="1"},async t=>{
    const p=await fetch(base+"current.v1.json").then(r=>r.json());
    const live=await fetch(base+"releases/"+p.release+"/catalog.v1.json").then(r=>r.json());
    t.diagnostic(p.release);
    applyReviewedPhotos(live.facilities);
    live.facilities=live.facilities.filter(f=>ids.includes(f.id)||f.id==="no-sola-strand-spa");
    const full=new Map(await Promise.all([lyngenHoursUrl,lyngenRulesUrl].map(async url=>{
      const r=await fetch(url);
      assert.equal(r.status,200);assert.equal(r.url,url);
      return [url,await r.text()];
    })));
    const run=async (input,when,mutate,capture=false,changedUrl=lyngenHoursUrl,httpRefresh=false)=>{
      const requests=[];
      const output=await refreshNordicCatalogue(input,{now:when,report:()=>{},fetchImpl:async(url,options)=>{
        requests.push(String(url));
        if(capture)return fetch(url,options);
        const html=full.get(String(url));
        assert.ok(html);
        const text=mutate&&url===changedUrl?mutate(html):html;
        if(mutate&&url===changedUrl)assert.notEqual(text,html);
        const headers=new Headers({"content-type":"text/html"});
        if(httpRefresh&&url===changedUrl)headers.set("refresh","0; url=/nye-apningstider");
        return Object.defineProperty(new Response(text,{headers}),"url",{value:String(url)});
      }});
      if(when===firstAt||when===nextAt)assert.deepEqual(requests.sort(),[lyngenHoursUrl,lyngenRulesUrl].sort());
      return output;
    };
    const first=await run(live,firstAt,null,true);
    const input=JSON.parse(JSON.stringify(first));
    const steady=await run(input,nextAt,null,true);
    for(const i of [0,1]){
      const f=get(first,i),s=f.sections[0];
      assert.equal(s.sources.hours.checkedAt,firstAt.toISOString());
      assert.equal(get(steady,i).sections[0].sources.hours.checkedAt,nextAt.toISOString());
      assert.deepEqual(s.photos,get(live,i).sections[0].photos);
      assert.deepEqual(s.pools,[]);
      assert.equal(s.amenities.sauna.available,null);
      assert.match(s.admission[0].terms[0],/16-åringer/u);
      assert.ok(s.visit.notes.some(note=>note.includes("maks tre")));
      const swim=s.hours[0], entry=s.hours.at(-1),date="2026-12-14";
      assert.deepEqual(hoursFor(s,swim,date),[{start:1020,end:i===0?1260:1140}]);
      assert.equal(hoursFor(s,entry,date),null);
      assert.equal(hoursFor(s,swim,"2026-12-21"),null);
      assert.deepEqual(plannedSwimWindows(s,swim,firstAt,{date,minute:1100,duration:30}),[]);
      assert.equal(statusTimetables(f,[s],firstAt,true,date)[0].scope,swim.label);
      assert.equal(statusTimetables(f,[s],firstAt,true,date)[0].access,"unconfirmed");
    }
    const l=get(first,1).sections[0];
    assert.equal(l.hours[0].label,"Familiesvømming");
    assert.equal(l.hours[1].label,"Voksensvømming");
    assert.equal(hoursFor(l,l.hours[1],"2026-12-14")[0].restricted,true);
    const alert=title=>html=>html.replace(/<\/main>/iu,`<aside role="alert"><h3>${title}</h3><p>Stengt mandag 14. desember.</p></aside></main>`);
    const scopeOnly=await run(input,nextAt,alert("Lenangen svømmehall – 14. desember"));
    assert.deepEqual(get(scopeOnly,1),get(input,1));
    assert.deepEqual(get(scopeOnly,0),get(steady,0));
    const localTable=await run(input,nextAt,html=>html.replace("17:00-21:00","18:00-21:00"));
    assert.deepEqual(get(localTable,0),get(input,0));
    assert.deepEqual(get(localTable,1),get(steady,1));
    const shared=await run(input,nextAt,alert("Begge svømmehallene"));
    for(const url of [lyngenHoursUrl,lyngenRulesUrl]){
      const forwarded=await run(input,nextAt,null,false,url,true);
      assert.deepEqual(forwarded.facilities,input.facilities,url);
    }
    const hidden=await run(input,nextAt,html=>html.replace(/<main\b/iu,"<main hidden"));
    for(const output of [shared,hidden])for(const i of [0,1])assert.deepEqual(get(output,i),get(input,i));
    const invalidAuthority=[
      html=>html.replace(/<body\b/iu,"<body hidden"),
      html=>html.replace(/<html\b/iu,"<html inert"),
      html=>html.replace(/<\/head>/iu,'<meta http-equiv="refresh" content="0; URL=/tjenester/kultur-og-fritid/"></head>'),
      html=>html.replace(/<\/head>/iu,'<style>main {display:none!important}</style></head>'),
      html=>html.replace(/<\/head>/iu,'<link rel="stylesheet" href="/ny-beredskap.css"></head>'),
    ];
    for(const url of [lyngenHoursUrl,lyngenRulesUrl])for(const mutate of invalidAuthority){
      const changed=await run(input,nextAt,mutate,false,url);
      assert.deepEqual(changed.facilities,input.facilities);
    }
    const beforeMain=html=>html.replace(/<main\b/iu,'<aside role="alert"><h3>14. desember</h3><p>Begge svømmehallene er stengt.</p></aside><main');
    const external=await run(input,nextAt,beforeMain);
    assert.deepEqual(external.facilities,input.facilities);
    const expired=await run(input,new Date("2026-12-20T23:15:00Z"));
    assert.deepEqual(expired.facilities,input.facilities);
    const untouched=c=>c.facilities.find(f=>f.id==="no-sola-strand-spa");
    assert.ok(untouched(live),"current immutable provides the unrelated control venue");
    assert.deepEqual(untouched(steady),untouched(live));
  });
