import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { fauskebadetId as id, fauskebadetUrl as url, parseFauskebadetFacts } from "../scripts/norwegian-fauskebadet-facts.mjs";

const html = await readFile(new URL("./fixtures/fauskebadet-visitor-facts.html",import.meta.url),"utf8");
const catalogue = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at = new Date("2026-12-11T08:18:00Z");
const next = new Date("2026-12-11T08:19:00Z");
const seed = ()=>{const x=structuredClone(catalogue); x.facilities=x.facilities.filter(f=>f.id===id); delete x.cardThumbnails; return x;};
const section=x=>x.facilities[0].sections[0];
const replay=(x,body=html,now=at,status=200)=>refreshNordicCatalogue(x,{now,report(){},fetchImpl:async input=>{
  assert.equal(String(input),url);
  return new Response(body,{status,headers:{"content-type":"text/html"}});
}});

test("Fauske adds measured pool and precise visitor facts with an external image viewer link only",async()=>{
  const base=seed(), old=section(base);
  old.hours=[{kind:"swim",label:"Prior data",source:{url,checkedAt:at.toISOString()},notes:[],week:Array(7).fill(null)}];
  old.visit={notes:["Behold besøksteksten."],links:[]};
  const got=await replay(base), s=section(got);
  assert.deepEqual(s.pools,[{name:"25 m basseng",length:25,kind:"lap"},{name:"Terapibasseng"},{name:"Plaskebasseng",kind:"leisure"}]);
  for (const key of ["sauna","hotTub","cafe","accessible"]) assert.deepEqual(s.amenities[key],{available:true,source:{url,checkedAt:at.toISOString()}});
  assert.deepEqual(s.sources.poolMeasurements,{url,checkedAt:at.toISOString()});
  assert.deepEqual(s.sources.visit,{url,checkedAt:at.toISOString()});
  assert.ok(s.visit.notes.includes("Behold besøksteksten."));
  assert.match(s.visit.notes.join(" "),/to tilrettelagte garderober.*ikke om noen av bassengene har heis eller rampe/u);
  assert.match(s.visit.notes.join(" "),/prisliste for 2026: voksen 150 kr/u);
  assert.equal(s.visit.links.filter(x=>x.url==="https://www.visitfauske.no/fauskebadet").length,1);
  for (const field of ["hours","exceptions","holidays","admission","photos","booking","contact","closure","notices"]) assert.deepEqual(s[field],old[field]);
  assert.deepEqual(s.sources.hours,old.sources.hours);
  assert.deepEqual(await replay(got,html,next),got);
});

test("wrong facility prose, hidden evidence, wrong identity, and 404 do not displace last good",async()=>{
  const initial=await replay(seed());
  const scope=html.replace("Fauskebadet har 25","Sulitjelma Bad har 25");
  const hidden=html.replace(/(<p\b[^>]*>)([^<]*Badet har i tillegg)/u,(full,start,rest)=>start.replace("<p","<p hidden")+rest);
  assert.notEqual(hidden,html);
  for(const body of [scope,hidden]) {
    assert.throws(()=>parseFauskebadetFacts(body),/facts or scope changed/u);
    assert.deepEqual(await replay(initial,body,next),initial);
  }
  assert.deepEqual(await replay(initial,"missing",next,404),initial);
  for(const change of [f=>f.municipalityCode="1806", f=>f.sections[0].website=url+"/"]) {
    const wrong=seed(); change(wrong.facilities[0]);
    const got=await refreshNordicCatalogue(wrong,{now:at,report(){},fetchImpl:async()=>assert.fail("wrong venue must not fetch")});
    assert.deepEqual(got,wrong);
  }
});

test("newer or conflicting other evidence is preserved, and 2027 tariff is not guessed",async()=>{
  const body=html.replace("Pris 2026","Pris 2027");
  assert.notEqual(body,html);
  assert.equal(parseFauskebadetFacts(body).reviewedTariff,false);
  const x=seed(), s=section(x), proof={url,checkedAt:next.toISOString()};
  s.pools=[{name:"Previously reviewed pool",length:24}];
  s.amenities.accessible={available:false,source:proof};
  s.sources.visit=proof;
  s.visit={notes:["Nyere veiledning."],links:[]};
  const after=section(await replay(x,body));
  assert.deepEqual(after.pools,s.pools);
  assert.deepEqual(after.amenities.accessible,s.amenities.accessible);
  assert.deepEqual(after.visit,s.visit);
  assert.ok(!section(await replay(seed(),body)).visit.notes.some(note=>note.includes("prisliste for 2026")));
});

test("venue-specific visible corrections cannot publish obsolete facts; Sulitjelma, hours and hidden boxes do not interfere",async()=>{
  const changed=markup=>{
    const result=html.replace(/<\/main>/u,markup+"</main>");
    assert.notEqual(result,html);
    return result;
  };
  const removals="<section><h2>Fauskebadet</h2><p>De to tilrettelagte garderobene er permanent fjernet.</p></section>";
  const fare="<section><h2>Fauskebadet – rettelse til prislisten</h2><div><p>Fra 15. desember 2026 koster voksenbilletten 180 kr.</p></div></section>";
  const older=await replay(seed());
  for(const markup of [removals,fare,
    "<section><h2>Fauskebadet</h2><p>Barnebilletten koster nå 70 kr.</p></section>",
    "<section><h2>Fauskebadet</h2><p>Badstuene og kafeen er permanent stengt.</p></section>",
    "<section><h2>Fauskebadet</h2><p>Det lange bassenget er nå 20 meter.</p></section>",
    "<p>De to tilrettelagte garderobene er permanent fjernet.</p>",
    "<section><h2>Fauskebadet 15. desember</h2><p>Voksenbillett koster 180 kr.</p></section>"]) {
    const body=changed(markup);
    assert.throws(()=>parseFauskebadetFacts(body),/competing visible venue facts/u);
    assert.deepEqual(await replay(older,body,next),older);
    assert.deepEqual(await replay(seed(),body,next),seed());
  }
  for(const markup of [
    "<section><h2>Sulitjelma Bad – rettelse til prislisten</h2><p>De to tilrettelagte garderobene er permanent fjernet.</p><p>Voksenbillett koster 180 kr.</p></section>",
    "<section><h2>Fauskebadet – endrede åpningstider</h2><p>Bassenget er stengt hele dagen 15. desember.</p></section>",
    removals.replace("<section>","<section hidden>"),fare.replace("<section>","<section aria-hidden=true>"),
  ]) {
    const got=await replay(seed(),changed(markup),next);
    assert.equal(section(got).sources.visit.checkedAt,next.toISOString(),markup);
  }
});
