import assert from "node:assert/strict";
import {test} from "node:test";
import {collectSanktJorgenPoolWater,verifySanktJorgenYearRoundPools,verifySanktJorgenPoolNominalWater} from "../scripts/swedish-sankt-jorgen-pool-water.mjs";
const site="https://www.sanktjorgenpark.se/paket/day-bliss",source="https://www.sanktjorgenpark.se/spa",inventory="https://www.sanktjorgenpark.se/spa/pool-club",ice="https://www.sanktjorgenpark.se/en/spa",now="2027-01-01T10:00:00Z",later="2027-01-10T10:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
  [inventory]:page(inventory,"Göteborgs njutigaste Pool Club | Sankt Jörgen Park","Pool Club",'<p>Här väntar en upplevelsepool inomhus, en varm källa under bar himmel, loungeytor och sköna vilobäddar</p><p>Sommartid öppnar vi upp ytterligare en utomhuspool.</p><p>En resortkänsla året runt</p>'),
  [source]:page(source,"Spahotell i Göteborg – Vinnare 2026 | Sankt Jörgen Park","Spa &amp; Pool Club",'<p>På Pool Club njuter du av inomhus- och utomhuspooler som levererar sommarkänsla året om. 33 grader i vattnet, isbitar i drinken.</p>'),
};
const create=()=>({id:"sankt-jorgen-park-spa",name:"Sankt Jörgen Park Spa & Pool Club",operator:"Sankt Jörgen Park",municipalityCode:"1480",sections:[{id:"sankt-jorgen-park-spa",name:"Sankt Jörgen Park Spa & Pool Club",website:site,address:"Knipplekullen 10",environment:"mixed",pools:[{name:"Uppvärmd inomhuspool",kind:"leisure"},{name:"Varm utomhuskälla",kind:"leisure"},{name:"Utomhuspool (sommartid)",kind:"leisure"},{name:"Isvak i ritualspaet",kind:"leisure",temperature:[14,14],temperatureSource:{url:ice,checkedAt:now}}],visit:{notes:["Annan uppgift"],links:[{title:"Pooler",url:inventory}]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("operating year-round indoor pool and outdoor warm spring separate from third summer pool and ritual spa",()=>{
  assert.equal(verifySanktJorgenYearRoundPools(pages[inventory]),true);
  assert.equal(verifySanktJorgenPoolNominalWater(pages[source]),33);
  assert.equal(verifySanktJorgenYearRoundPools(pages[inventory].replace("ytterligare en utomhuspool","samtliga pooler")),false);
  assert.equal(verifySanktJorgenYearRoundPools(pages[inventory].replace("<p>Här väntar","<p hidden>Här väntar")),false);
  assert.equal(verifySanktJorgenPoolNominalWater(pages[source].replace("året om","på sommaren")),undefined);
  assert.equal(verifySanktJorgenPoolNominalWater(pages[source].replace("33 grader","35 grader")),undefined);
});
test("nominal 33 applies only to first two pools, preserves ice and summer measurement absence",async()=>{
  const f=create(),r=await collectSanktJorgenPoolWater(f,undefined,now,read,trySource),s=r.sections[0];
  assert.deepEqual(s.pools.slice(0,2).map(p=>p.temperature),[[33,33],[33,33]]);
  assert.ok(s.pools.slice(0,2).every(p=>p.temperatureSource.url===source));
  assert.deepEqual(s.pools.slice(2),f.sections[0].pools.slice(2));
  assert.match(s.visit.notes[1],/annonserad temperatur, inte en aktuell mätning/);
  assert.equal(s.visit.links.filter(l=>l.url===inventory).length,1);
});
test("independent temperature source, wrong site and failures never inflate year-round or summer temperatures",async()=>{
  const f=create(),r=await collectSanktJorgenPoolWater(f,undefined,now,read,trySource);
  const old=create();old.sections[0].pools[0].temperature=[32,32];old.sections[0].pools[0].temperatureSource={url:"https://example.org/",checkedAt:now};
  const kept=await collectSanktJorgenPoolWater(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].pools[0],old.sections[0].pools[0]);
  assert.deepEqual(kept.sections[0].pools[1].temperature,[33,33]);
  assert.deepEqual(kept.sections[0].visit.notes,f.sections[0].visit.notes);
  const changed=await collectSanktJorgenPoolWater(r,r.sections[0],later,async u=>u===inventory?pages[u].replace("ytterligare en utomhuspool","samtliga pooler"):pages[u],trySource);
  assert.equal(changed.sections[0].pools[0].temperature,undefined);
  assert.equal(changed.sections[0].pools[1].temperature,undefined);
  assert.deepEqual(changed.sections[0].pools[3],f.sections[0].pools[3]);
  const wrong=await collectSanktJorgenPoolWater({...f,municipalityCode:"0000"},undefined,now,read,trySource);
  assert.equal(wrong.sections[0].pools[0].temperature,undefined);
});
