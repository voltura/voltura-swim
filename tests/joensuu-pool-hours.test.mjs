import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "cheerio";
import { joensuuPageProof, joensuuPools } from "../scripts/joensuu-pool-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const [rantakyla,vesikko]=joensuuPools;
const at=new Date("2026-12-11T12:06:00Z"), next=new Date("2026-12-11T12:36:00Z");
const get=(catalogue,spec)=>catalogue.facilities.find(f=>f.id===spec.id).sections[0];

test("Joensuu is wired once per exact venue, fails closed outside its reviewed edition",()=>{
  for(const item of joensuuPools){
    assert.equal(finnishPools.filter(x=>x.id===item.id).length,1);
    assert.throws(()=>item.parse("",{url:item.url,checkedAt:"2027-02-01T08:00:00Z"},item.id),/edition/u);
    // Edition runs through 2027-01-31: that date reaches identity proof.
    assert.throws(()=>item.parse("",{url:item.url,checkedAt:"2027-01-31T08:00:00Z"},item.id),/identity/u);
    assert.throws(()=>item.parse("",{url:item.url,checkedAt:at.toISOString()},item.id),/identity/u);
  }
});

test("Joensuu genuine raw sources migrate both old rows on the actual Finnish immutable",{skip:process.env.SWIM_JOENSUU_LIVE!=="1"},async t=>{
  const prefix="https://voltura.se/swim/data/fi/";
  const response=await fetch(prefix+"current.v1.json",{signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200);
  const pointer=await response.json();
  const actual=await(await fetch(prefix+"releases/"+pointer.release+"/catalog.v1.json",{signal:AbortSignal.timeout(15000)})).json();
  const sources=new Map(await Promise.all(joensuuPools.map(async item=>{
    const r=await fetch(item.url,{signal:AbortSignal.timeout(15000)});
    assert.equal(r.status,200);assert.equal(r.url,item.url);return [item.url,await r.text()];
  })));
  t.diagnostic("Immutable FI "+pointer.release+"; "+sources.size+" official raw pages");
  const run=(snapshot,now,rows)=>refreshNordicCatalogue(snapshot,{now,report(){},download:async u=>rows.get(u),fetchImpl:async url=>{
    const text=rows.get(url);
    return text===undefined?new Response("",{status:404}):new Response(text,{headers:{"content-type":"text/html"}});
  }});
  const baseline=await run(actual,at,new Map()), after=await run(actual,at,sources);
  assert.ok(isCatalogue(after));
  assert.deepEqual(after.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id).sort(),[rantakyla.id,vesikko.id].sort());
  const r=get(after,rantakyla),v=get(after,vesikko);
  const phase=(s,date)=>s.hours.map(row=>hoursFor(s,row,date)),span=(start,end)=>[{start,end}];
  for(const [item,record] of [[rantakyla,r],[vesikko,v]]){
    const old=get(baseline,item);
    assert.equal(record.sources.hours.checkedAt,at.toISOString());
    for(const k of ["photos","website","pools","booking","location","address","closure","notices"])assert.deepEqual(record[k],old[k],k);
    assert.deepEqual(record.hours[1].week,old.hours[1].week);
    assert.deepEqual(record.hours[0].week,Array(7).fill(null));
    assert.deepEqual(record.exceptions.filter(e=>e.kind==="swim"),old.exceptions.filter(e=>e.kind==="swim"));
    assert.deepEqual(plannedSwimWindows(record,record.hours[1],at,{date:"2026-12-15",minute:790,duration:20}),[]);
    assert.match(record.admission[0].prices[0],/arkiaamuna/u);
    assert.match(record.admission[0].prices[1],/viikonloppuna/u);
    assert.match(record.admission[0].terms[1],/sarjalippua, ei kertalippua/u);
  }
  assert.deepEqual(phase(r,"2026-12-23"),[[],[]]);
  assert.deepEqual(phase(r,"2027-01-05"),[null,span(390,1060)]);
  assert.deepEqual(phase(r,"2027-01-06"),[[],[]]);
  assert.deepEqual(phase(v,"2026-12-12"),[[],[]]);
  assert.deepEqual(phase(v,"2026-12-23"),[null,span(390,880)]);
  for(const d of [24,25,26]) assert.deepEqual(phase(v,"2026-12-"+d),[[],[]]);
  assert.deepEqual(phase(v,"2026-12-31"),[null,span(720,880)]);
  assert.deepEqual(phase(v,"2027-01-06"),[null,null]);
  assert.ok(r.visit.notes.some(x=>x.includes("luiskaa")),r.visit.notes);
  assert.ok(!r.visit.notes.some(x=>x.includes("tasohissi")),r.visit.notes);
  assert.ok(v.visit.notes.some(x=>x.includes("tasohissi")&&x.includes("avustavat")));

  for(const item of joensuuPools){
    const sibling=item===vesikko?rantakyla:vesikko, original=sources.get(item.url);
    const heading=load(original)("main h1").text().trim();
    const raw=load(original,{sourceCodeLocationInfo:true});
    const {startOffset:mainStart,endTag:loc}=raw("main").get(0).sourceCodeLocation;
    const footer=raw("footer.site-footer").get(0).sourceCodeLocation.startTag.endOffset;
    const chrome=raw("footer.site-footer > div.container > div.flex").get(0).sourceCodeLocation.startTag.endOffset;
    const alert='<aside role="alert"><h3>23. joulukuuta</h3><div>Uimahalli on suljettu teknisen vian vuoksi.</div></aside>';
    const afterMain=text=>original.slice(0,loc.endOffset)+text+original.slice(loc.endOffset);
    assert.equal(joensuuPageProof(item.url,afterMain('<div aria-hidden="true">'+alert+'</div>'),heading),joensuuPageProof(item.url,original,heading));
    const insert=(at,fragment)=>original.slice(0,at)+fragment+original.slice(at);
    const hiddenOld=original.slice(0,mainStart)+'<div hidden>'+original.slice(mainStart,loc.endOffset)+'</div>'+alert+original.slice(loc.endOffset);
    assert.equal(joensuuPageProof(item.url,insert(chrome,"<span>Kaupungin yhteystiedot ja palaute</span>"),heading),joensuuPageProof(item.url,original,heading));
    for(const html of [undefined,afterMain(alert),original.replace("</main>",alert+"</main>"),hiddenOld,insert(footer,alert)]){
      const input=new Map(sources).set(item.url,html);
      const replay=await run(after,next,input);
      assert.deepEqual(get(replay,item),get(after,item));
      assert.equal(get(replay,sibling).sources.hours.checkedAt,next.toISOString());
    }
  }
  const contrary=structuredClone(after), rec=get(contrary,vesikko);
  rec.exceptions.find(row=>row.kind==="swim"&&row.from==="2026-12-23").intervals=[];
  const retained=await run(contrary,next,sources);
  assert.deepEqual(get(retained,vesikko),rec);
  assert.equal(get(retained,rantakyla).sources.hours.checkedAt,next.toISOString());

  const external=structuredClone(after), ext=get(external,vesikko);
  ext.admission=[{...ext.admission[0],checkedAt:"2026-12-11T12:20:00Z",prices:["Independent"]}];
  const independent=await run(external,next,sources);
  assert.deepEqual(get(independent,vesikko).admission,ext.admission);
  assert.equal(get(independent,vesikko).sources.hours.checkedAt,next.toISOString());
  const moved=structuredClone(after), movedSection=get(moved,vesikko);
  movedSection.location=[62.8,29.3];
  assert.deepEqual(get(await run(moved,next,sources),vesikko),movedSection);

  const remap=structuredClone(after), rep=get(remap,vesikko);
  rep.pools[0].length=12;
  rep.visit.notes.push("Independent note");
  const reconciled=get(await run(remap,next,sources),vesikko);
  assert.ok(!reconciled.visit.notes.some(x=>x.includes("tasohissi")));
  assert.ok(reconciled.visit.notes.includes("Independent note"));
  assert.deepEqual(reconciled.photos,rep.photos);
  assert.equal(reconciled.sources.hours.checkedAt,next.toISOString());
});

test("Rantakylä admission widening migrates only the exact previous offer",()=>{
  const section=admission=>({visit:{notes:[],links:[]},sources:{hours:{url:rantakyla.url,checkedAt:at.toISOString()}},
    amenities:{},pools:[],admission});
  const narrow={url:rantakyla.url,checkedAt:at.toISOString(),title:"Uinnin kertaliput",scope:"Yleisöuinti",
    prices:["Aikuisten kertalippu arkiaamuna klo 6.30–14, 5,50 €","Aikuisten kertalippu iltaisin ja viikonloppuna 6,20 €",
      "5–15-vuotiaan kertalippu arkiaamuna klo 6.30–14, 2,00 €; iltaisin ja viikonloppuna 2,20 €"],
    terms:["Aamuhinta ei koske viikonloppua.","Viiden euron korttipantti koskee sarjalippua, ei kertalippua."]};
  const migrated=rantakyla.visitor(section([narrow]),{url:rantakyla.url,checkedAt:next.toISOString()}).fields.admission;
  assert.equal(migrated[0].prices.length,4);
  const independent={...narrow,prices:["Independent"]};
  assert.equal(rantakyla.visitor(section([independent]),{url:rantakyla.url,checkedAt:next.toISOString()}).fields.admission,undefined);
});

test("Joensuu coordinator seed (validTo 2027-01-31) is owned; mutations stay frozen",()=>{
  const catalogue=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
  const now=new Date("2026-12-12T10:00:00Z");
  for(const item of joensuuPools){
    const section=catalogue.facilities.find(f=>f.id===item.id).sections[0];
    assert.ok(section.hours.every(row=>row.validTo==="2027-01-31"),item.id);
    const parsed={hours:[{source:{url:item.url,checkedAt:now.toISOString()}}],exceptions:[]};
    assert.equal(item.ownsPrevious(section,parsed,now),true,item.id);
    const capped=structuredClone(section);
    capped.hours.forEach(row=>row.validTo="2027-02-28");
    assert.equal(item.ownsPrevious(capped,parsed,now),false,item.id);
    const noted=structuredClone(section);
    noted.hours[1].notes=["Independent note."];
    assert.equal(item.ownsPrevious(noted,parsed,now),false,item.id);
    const excepted=structuredClone(section);
    excepted.exceptions.push({from:"2027-01-15",to:"2027-01-15",kind:"swim",intervals:[]});
    assert.equal(item.ownsPrevious(excepted,parsed,now),false,item.id);
    const restamped=structuredClone(section);
    restamped.sources.hours.checkedAt="2026-12-12T09:00:00.000Z";
    assert.equal(item.ownsPrevious(restamped,parsed,now),false,item.id);
  }
});
