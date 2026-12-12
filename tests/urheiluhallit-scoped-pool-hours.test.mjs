import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { scopedUrheiluhallitPools as adapters } from "../scripts/urheiluhallit-scoped-pool-hours.mjs";
import { urheiluhallitPools } from "../scripts/urheiluhallit-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, hoursInPeriod, plannedSwimWindows } from "../src/availability.ts";

const [silt,vuo]=adapters;
const tariff="https://www.urheiluhallit.fi/hinnasto/uinti/";
const firstTime=new Date("2026-12-11T12:05:00Z");
const nextTime=new Date("2026-12-11T12:15:00Z");
const hall=e=>e.url.replace("/aukioloajat/","/hallit/");
const section=(d,e)=>d.facilities.find(f=>f.id===e.id).sections[0];
const ranges=(...x)=>x.map(([start,end])=>({start,end}));
const windows=(s,date,kind="swim")=>hoursFor(s,s.hours.find(h=>h.kind===kind&&hoursInPeriod(h,date))??s.hours.find(h=>h.kind===kind),date);
test("keeps all five earlier Urheiluhallit parsers and adds only two scoped descriptors",()=>{
  assert.equal(urheiluhallitPools.length,7);
  assert.equal(new Set(urheiluhallitPools.map(p=>p.id)).size,7);
  assert.equal(urheiluhallitPools.filter(p=>p.parse.name==="parseUrheiluhallitPool").length,5);
  for(const [entry,after] of [[silt,"2027-02-01"],[vuo,"2027-02-20"]]) assert.throws(()=>entry.parse("",{url:entry.url,checkedAt:after+"T00:00:00Z"},entry.id),/edition/u);
});

test("current immutable FI, five authorities, scoped dates, independent sources and photos",{skip:process.env.URHEILUHALLIT_TWO_LIVE!=="1"},async t=>{
  const canonical="https://voltura.se/swim/data/fi/";
  const pi=await (await fetch(canonical+"current.v1.json")).json();
  const original=await (await fetch(canonical+"releases/"+pi.release+"/catalog.v1.json")).json();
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
  assert.match(a.visit.notes.join(" "),/18 vuotta täyttäneiden tapahtuma/u);
  assert.deepEqual(windows(a,"2026-12-12"),ranges([720,1110]));
  for(const date of ["2026-12-21","2026-12-28","2027-01-04"]) assert.deepEqual(windows(a,date),ranges([390,510],[780,1230]));
  assert.deepEqual(windows(a,"2026-12-23"),ranges([390,1230]));
  assert.deepEqual(windows(a,"2026-12-26"),ranges([780,1110])); // swim hall 13-19, not gym 20.30
  assert.deepEqual(windows(a,"2026-12-31"),ranges([390,990]));
  assert.deepEqual(windows(a,"2027-01-06"),ranges([780,1230]));
  assert.deepEqual(windows(a,"2027-01-07"),ranges([390,510],[750,1230]));
  assert.deepEqual(windows(a,"2027-01-11"),ranges([780,1230]));
  assert.deepEqual(windows(a,"2027-01-12"),ranges([390,510],[780,1230]));
  assert.match(b.admission[0].prices[0],/6,50/u);
  assert.deepEqual(windows(b,"2026-12-19"),ranges([600,1230]));
  assert.deepEqual(windows(b,"2026-12-26"),ranges([480,1230]));
  assert.deepEqual(windows(b,"2026-12-27"),ranges([480,1230]));
  assert.deepEqual(windows(b,"2027-01-06"),ranges([600,1230]));
  assert.deepEqual(windows(b,"2027-01-24"),ranges([600,1230]));
  assert.deepEqual(windows(b,"2027-01-25"),ranges([375,1230]));
  assert.deepEqual(windows(b,"2027-01-30"),ranges([480,1230]));
  assert.equal(windows(b,"2027-02-20"),null);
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
