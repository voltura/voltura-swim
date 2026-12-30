import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { readFileSync } from "node:fs";
import { scopedUrheiluhallitPools as adapters, urheiluhallitScopedProgramme } from "../scripts/urheiluhallit-scoped-pool-hours.mjs";
import { urheiluhallitPools } from "../scripts/urheiluhallit-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, hoursInPeriod, plannedSwimWindows } from "../src/availability.ts";

const [silt,vuo]=adapters;
const tariff="https://www.urheiluhallit.fi/hinnasto/uinti/";
const hall=e=>e.url.replace("/aukioloajat/","/hallit/");
const section=(d,e)=>d.facilities.find(f=>f.id===e.id).sections[0];
const ranges=(...x)=>x.map(([start,end])=>({start,end}));
const windows=(s,date,kind="swim")=>hoursFor(s,s.hours.find(h=>h.kind===kind&&hoursInPeriod(h,date))??s.hours.find(h=>h.kind===kind),date);
test("keeps all five earlier Urheiluhallit parsers and adds only two scoped descriptors",()=>{
  assert.equal(urheiluhallitPools.length,7);
  assert.equal(new Set(urheiluhallitPools.map(p=>p.id)).size,7);
  assert.equal(urheiluhallitPools.filter(p=>p.parse.name==="parseUrheiluhallitPool").length,5);
  for(const [entry,after] of [[silt,"2027-02-01"],[vuo,"2027-03-30"]]) assert.throws(()=>entry.parse("",{url:entry.url,checkedAt:after+"T00:00:00Z"},entry.id),/edition/u);
});

test("current immutable FI, five authorities, scoped dates, independent sources and photos",{skip:process.env.URHEILUHALLIT_TWO_LIVE!=="1"},async t=>{
  const canonical="https://voltura.se/swim/data/fi/";
  const pi=await (await fetch(canonical+"current.v1.json")).json();
  const original=await (await fetch(canonical+"releases/"+pi.release+"/catalog.v1.json")).json();
  // The downloaded snapshot can already contain proof newer than the original fixture clock.
  const firstTime=new Date(Math.max(Date.parse("2026-12-30T06:00:00Z"),
    ...adapters.map(e=>Date.parse(section(original,e).sources.hours.checkedAt)||0))+1000);
  const nextTime=new Date(firstTime.getTime()+60000);
  const urls=[...adapters.flatMap(e=>[e.url,hall(e)]),tariff];
  const pages=new Map(await Promise.all(urls.map(async url=>{
    const r=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:"error"});
    assert.equal(r.status,200);assert.equal(r.url,url);
    return [url,await r.text()];
  })));
  t.diagnostic("Immutable FI "+pi.release+"; "+pages.size+" operator pages");
  const opts=(now,data)=>({now,report(){},download:async u=>data.get(u),fetchImpl:async url=>{
    const page=data.get(url);
    return new Response(page??"",{status:page===undefined?404:200,headers:{"content-type":"text/html"}});
  }});
  const run=(snapshot,now,data=pages)=>refreshNordicCatalogue(snapshot,opts(now,data));
  const baseline=await run(original,firstTime,new Map());
  const first=await run(original,firstTime);
  const a=section(first,silt),b=section(first,vuo);
  assert.deepEqual(first.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id).sort(),adapters.map(e=>e.id).sort());
  const steady=await run(first,nextTime);
  for(const e of adapters){
    const row=section(steady,e), prev=section(baseline,e);
    for(const k of ["pools","booking","photos","amenities","notices","closure","location","address","website"]) assert.deepEqual(row[k],prev[k],k);
    assert.equal(row.sources.hours.checkedAt,nextTime.toISOString());
    assert.ok(row.hours.filter(h=>h.kind==="swim").every(h=>h.facilityOnly && !h.poolLength));
    assert.deepEqual(plannedSwimWindows(row,row.hours[0],nextTime,{date:"2026-12-13",minute:800,duration:20}),[]);
    assert.ok(row.visit.links.some(l=>l.url===tariff));
  }
  assert.match(a.admission[0].prices[0],/6,00/u);
  assert.match(a.visit.notes.join(" "),/allashissi on toistaiseksi pois käytöstä/u);
  assert.doesNotMatch(a.visit.notes.join(" "),/12\.12\.2026 kuutamouinti/u);
  assert.deepEqual(windows(a,"2026-12-12"),ranges([720,1110]));
  for(const date of ["2026-12-21","2026-12-28","2027-01-04"]) assert.deepEqual(windows(a,date),ranges([390,510],[780,1230]));
  assert.deepEqual(windows(a,"2026-12-23"),ranges([390,1230]));
  assert.deepEqual(windows(a,"2026-12-26"),ranges([780,1230])); // hall 13-21, swim ends 30 min before close
  assert.deepEqual(windows(a,"2026-12-31"),ranges([390,990]));
  assert.deepEqual(windows(a,"2027-01-06"),ranges([780,1230]));
  assert.deepEqual(windows(a,"2027-01-07"),ranges([390,510],[750,1230]));
  assert.deepEqual(windows(a,"2027-01-05"),ranges([390,690],[780,1230]));
  assert.deepEqual(windows(a,"2027-01-11"),ranges([780,1230]));
  assert.deepEqual(windows(a,"2027-01-12"),ranges([390,510],[780,1230]));
  assert.equal(windows(a,"2027-02-01"),null);
  assert.match(b.admission[0].prices[0],/6,50/u);
  assert.deepEqual(windows(b,"2026-12-19"),ranges([600,1230]));
  assert.deepEqual(windows(b,"2026-12-26"),ranges([480,1230]));
  assert.deepEqual(windows(b,"2026-12-27"),ranges([480,1230]));
  assert.deepEqual(windows(b,"2027-01-06"),ranges([600,1230]));
  assert.deepEqual(windows(b,"2027-01-24"),ranges([600,1230]));
  assert.deepEqual(windows(b,"2027-01-25"),ranges([375,1230]));
  assert.deepEqual(windows(b,"2027-01-30"),ranges([480,1230]));
  assert.deepEqual(windows(b,"2027-02-20"),ranges([480,1230]));
  assert.deepEqual(windows(b,"2026-12-23"),ranges([375,1230])); // confirmed normal Wednesday
  assert.deepEqual(windows(b,"2027-03-26"),[]);
  for(const day of ["2027-03-27","2027-03-28","2027-03-29"]) assert.deepEqual(windows(b,day),ranges([480,1230]),day);
  assert.equal(windows(b,"2027-03-30"),null);
  for(const s of [a,b]) for(const day of ["2026-12-24","2026-12-25","2027-01-01"]) {
    assert.deepEqual(windows(s,day),[]);
    assert.deepEqual(windows(s,day,"entry"),[]);
  }
  assert.equal(windows(b,"2026-12-26","entry"),null);
  for (const [e,peer,editor] of [[silt,vuo,4506],[vuo,silt,4531]]) {
    const proof=pages.get(e.url), $=load(proof,{sourceCodeLocationInfo:true});
    const wrapper=$(".elementor-"+editor).get(0).sourceCodeLocation;
    const footer=$("footer.elementor-location-footer").get(0).sourceCodeLocation.startTag.endOffset;
    const chrome=$("footer > .elementor-element-6a3b4eb").get(0).sourceCodeLocation.startTag.endOffset;
    assert.ok(wrapper.endTag);
    const alert='<p role="alert">26.12. uimahalli on suljettu.</p>';
    const edge=wrapper.endTag.endOffset;
    const insideFooter=body=>proof.slice(0,footer)+body+proof.slice(footer);
    const dangers=[
      proof.slice(0,edge)+alert+proof.slice(edge),
      proof.slice(0,wrapper.startOffset)+'<div hidden>'+proof.slice(wrapper.startOffset,edge)+'</div>'+alert+proof.slice(edge),
      proof.replace(/<body\b/u,'<body aria-hidden="true"'),
      insideFooter(alert),
      insideFooter('<section role="alert"><h3>26 joulukuuta</h3><p>Suljettu koko päivän.</p></section>'),
      insideFooter('<section role="alert"><h3>26 joulukuuta</h3><p>Uimahallin ovet avataan vasta kello 15.00.</p></section>'),
      insideFooter("26.12. hallit suljetaan aiemmin."),
      insideFooter('<div><strong>26.12.</strong> Uimahalli on suljettu.</div>'),
    ];
    for (const danger of dangers) {
      const changed=await run(first,nextTime,new Map(pages).set(e.url,danger));
      assert.deepEqual(section(changed,e),section(first,e));
      assert.equal(section(changed,peer).sources.hours.checkedAt,nextTime.toISOString());
    }
    const unrelated=insideFooter('<div hidden>'+alert+'</div>');
    const chromeOnly=proof.slice(0,chrome)+"<p>Toimisto on suljettu.</p>"+proof.slice(chrome);
    assert.equal(section(await run(first,nextTime,new Map(pages).set(e.url,chromeOnly)),e).sources.hours.checkedAt,nextTime.toISOString());
    assert.equal(section(await run(first,nextTime,new Map(pages).set(e.url,unrelated)),e).sources.hours.checkedAt,nextTime.toISOString());
  }
  for(const e of adapters) {
    const independent=structuredClone(first), raw=section(independent,e);
    raw.exceptions.push({from:"2026-12-28",to:"2026-12-28",kind:"swim",intervals:[]});
    assert.deepEqual(section(await run(independent,nextTime),e),raw);
    const older=structuredClone(original), preserved=section(older,e);
    preserved.visit.notes.push("Itsenäisesti tarkistettu käyntiohje.");
    preserved.sources.visit={url:hall(e),checkedAt:"2026-12-10T12:00:00Z"};
    preserved.admission=[{url:hall(e),checkedAt:"2026-12-10T12:00:00Z",title:"Ryhmä",scope:"Opastettu käynti",prices:["8 €"],terms:[]}];
    const after=section(await run(older,nextTime),e);
    for (const k of ["visit","admission","photos"]) assert.deepEqual(after[k],preserved[k]);
    assert.deepEqual(after.sources.visit,preserved.sources.visit);
    const remapped=structuredClone(original), moved=section(remapped,e);
    moved.location=[61,25];
    assert.deepEqual(section(await run(remapped,nextTime),e),moved);
    assert.deepEqual(section(await run(first,nextTime,new Map(pages).set(hall(e),"")),e),section(first,e));
  }
});

test("exact coordinator seed is owned; migration loses no Easter/23.12/validity/notes",()=>{
  const catalogue=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
  const now=new Date("2026-12-12T10:00:00Z");
  for(const entry of adapters){
    const seed=section(catalogue,entry);
    const parsed=urheiluhallitScopedProgramme(entry.id,{url:entry.url,checkedAt:now.toISOString()});
    assert.equal(entry.ownsPrevious(seed,parsed,now),true,entry.id+" seed");
    // Current collector output re-owns itself (steady-state refresh).
    const stamp="2026-12-12T09:00:00.000Z";
    const current={...seed,holidays:[],exceptions:parsed.exceptions,
      hours:parsed.hours.map(h=>({...h,source:{url:entry.url,checkedAt:stamp}})),
      sources:{...seed.sources,hours:{url:entry.url,checkedAt:stamp}}};
    delete current.sources.hoursSupplement;
    assert.equal(entry.ownsPrevious(current,parsed,now),true,entry.id+" current");
    // Mutations of the seed stay frozen fail-closed.
    const mutations=[
      s=>{s.hours.at(-1).validTo="2027-04-30";},
      s=>{s.hours[0].notes=["Independent note."];},
      s=>{s.hours[0].label="Yleisuinti";},
      s=>{s.exceptions.push({from:"2027-01-15",to:"2027-01-15",kind:"swim",intervals:[]});},
      s=>{s.sources.hours.checkedAt="2026-12-12T09:00:00.000Z";},
    ];
    for(const mutate of mutations){
      const changed=structuredClone(seed); mutate(changed);
      assert.equal(entry.ownsPrevious(changed,parsed,now),false,entry.id+" mutation");
    }
    // No seed swim fact is lost: every seed exception date is covered by
    // the collector output with the same intervals/unconfirmed state, and
    // validity reaches at least the seed's last validTo.
    const swim=parsed.exceptions.filter(e=>e.kind==="swim");
    for(const row of seed.exceptions){
      for(let day=row.from;day<=row.to;day=new Date(Date.parse(day)+864e5).toISOString().slice(0,10)){
        const got=swim.find(e=>e.from<=day&&day<=e.to);
        assert.ok(got,entry.id+" missing "+day);
        assert.equal(Boolean(got.unconfirmed),Boolean(row.unconfirmed),entry.id+" "+day);
        if(!row.unconfirmed) assert.deepEqual(got.intervals,row.intervals,entry.id+" "+day);
      }
    }
    assert.ok(parsed.hours.filter(h=>h.kind==="swim").at(-1).validTo>=seed.hours.at(-1).validTo,entry.id+" validity");
    assert.deepEqual(parsed.hours.filter(h=>h.kind==="swim").map(h=>h.label),
      seed.hours.map(h=>h.label),entry.id+" labels");
  }
  // Siltamäki: correct 7.1 row in migration output; no swim programme
  // after 10.1 (only gym hours are published from 11.1), that range
  // unconfirmed exactly as in the seed.
  const siltSeed=section(catalogue,silt);
  const siltParsed=urheiluhallitScopedProgramme(silt.id,{url:silt.url,checkedAt:now.toISOString()});
  assert.deepEqual(siltParsed.exceptions.filter(e=>e.from==="2027-01-07"&&e.kind==="swim"),
    [{from:"2027-01-07",to:"2027-01-07",kind:"swim",intervals:ranges([390,510],[750,1230])}]);
  assert.equal(siltParsed.hours.filter(h=>h.kind==="swim").at(-1).validTo,"2027-01-10");
  assert.deepEqual(siltParsed.exceptions.filter(e=>e.kind==="swim"&&e.from>="2027-01-11"),
    [{from:"2027-01-11",to:"2027-01-31",kind:"swim",unconfirmed:true}]);
  assert.match(siltParsed.hours.filter(h=>h.kind==="swim").at(-1).notes.join(" "),/ei ole erikseen julkaistu/u);
  const wrongFix=structuredClone(siltSeed);
  wrongFix.exceptions.find(e=>e.from==="2027-01-07").intervals=ranges([390,660],[750,1230]);
  assert.equal(silt.ownsPrevious(wrongFix,siltParsed,now),false,"siltamaki wrong 7.1 row");
  // Vuosaari: 23.12 confirmed normal Wednesday and Easter preserved.
  const vuoParsed=urheiluhallitScopedProgramme(vuo.id,{url:vuo.url,checkedAt:now.toISOString()});
  const vuoSection={...section(catalogue,vuo),hours:vuoParsed.hours,exceptions:vuoParsed.exceptions};
  assert.deepEqual(windows(vuoSection,"2026-12-23"),ranges([375,1230]));
  assert.deepEqual(windows(vuoSection,"2027-03-26"),[]);
  for(const day of ["2027-03-27","2027-03-28","2027-03-29"])
    assert.deepEqual(windows(vuoSection,day),ranges([480,1230]),day);
  assert.equal(windows(vuoSection,"2027-03-30"),null);
  assert.match(vuoParsed.hours.filter(h=>h.kind==="swim")[0].notes.join(" "),/joulusaunaa 24\.12\.2026/u);
  // Previous collector output (plain label, Vuosaari to 19.2, no
  // 23.12/Easter rows, Siltamäki copied 11.–31.1 programme, labelled
  // swim exceptions) is still owned, and Christmas closures apply
  // under the new programme labels.
  for(const entry of adapters){
    const seed=section(catalogue,entry);
    const parsed=urheiluhallitScopedProgramme(entry.id,{url:entry.url,checkedAt:now.toISOString()});
    const stamp="2026-12-11T12:05:00.000Z";
    const previous={...seed,holidays:[],
      hours:parsed.hours.map(h=>({...h,source:{url:entry.url,checkedAt:stamp},
        ...(h.kind==="swim"?{label:"Yleisuinti",notes:[h.notes[0]],
          ...(entry===vuo&&h.validFrom==="2027-01-25"?{validTo:"2027-02-19"}:{})}:{})})),
      exceptions:parsed.exceptions.filter(e=>e.from!=="2026-12-23"&&e.from<(entry===silt?"2027-01-11":"2027-03-26"))
        .map(e=>e.kind==="swim"?{...e,label:"Yleisuinti"}:e),
      sources:{...seed.sources,hours:{url:entry.url,checkedAt:stamp}}};
    if(entry===silt) previous.hours.push(
      {...previous.hours[0],validFrom:"2027-01-11",validTo:"2027-01-31"},
      {...previous.hours[1],validFrom:"2027-01-11",validTo:"2027-01-31"});
    delete previous.sources.hoursSupplement;
    assert.equal(entry.ownsPrevious(previous,parsed,now),true,entry.id+" previous collector");
    const migrated={...seed,hours:parsed.hours,exceptions:parsed.exceptions};
    for(const day of ["2026-12-24","2026-12-25","2027-01-01"])
      assert.deepEqual(windows(migrated,day),[],entry.id+" closed "+day);
  }
  const siltMigrated={...siltSeed,hours:siltParsed.hours,exceptions:siltParsed.exceptions};
  assert.deepEqual(windows(siltMigrated,"2027-01-07"),ranges([390,510],[750,1230]));
  assert.equal(windows(siltMigrated,"2027-01-15"),null);
});

test("labelled 48fabc70 programmes migrate once without accepting a changed week",()=>{
  const prior=JSON.parse(readFileSync(new URL("./fi14-previous.json",import.meta.url),"utf8"));
  for (const [i,entry] of adapters.entries()) {
    const source=prior[i].hours[0].source;
    const parsed=urheiluhallitScopedProgramme(entry.id,source);
    const previous={...prior[i],holidays:[],sources:{hours:source}};
    const now=new Date("2026-12-14T06:00:00Z");
    assert.equal(entry.ownsPrevious(previous,parsed,now),true,entry.id);
    previous.hours[0].week[0][0].start++;
    assert.equal(entry.ownsPrevious(previous,parsed,now),false);
  }
});

test("Vuosaari plain-label swim and admission both expired on 19 February",()=>{
  const source={url:vuo.url,checkedAt:"2026-12-12T11:16:43.582Z"};
  const parsed=urheiluhallitScopedProgramme(vuo.id,source);
  const old={sources:{hours:source},holidays:[],
    hours:parsed.hours.map((h,i)=>({...h,...(i>=2?{validTo:"2027-02-19"}:{}),
      ...(h.kind==="swim"?{label:"Yleisuinti",notes:h.notes.slice(0,1)}:{})})),
    exceptions:parsed.exceptions.filter(e=>e.from>"2026-12-23"&&e.from<"2027-03-26")
      .map(e=>e.kind==="swim"?{...e,label:"Yleisuinti"}:e)};
  const now=new Date("2026-12-14T06:00:00Z");
  assert.equal(vuo.ownsPrevious(old,parsed,now),true);
  old.hours[3].validTo="2027-02-20";
  assert.equal(vuo.ownsPrevious(old,parsed,now),false);
});
