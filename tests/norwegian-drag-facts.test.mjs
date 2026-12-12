import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { checkDragFacts, dragId as id, dragUrl as url } from "../scripts/norwegian-drag-facts.mjs";

const html=await readFile(new URL("./fixtures/drag-visitor-facts.html",import.meta.url),"utf8");
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T08:18:00Z");
const next=new Date("2026-12-11T08:19:00Z");
const seed=()=>{const x=structuredClone(catalogue);x.facilities=x.facilities.filter(f=>f.id===id);delete x.cardThumbnails;applyReviewedPhotos(x.facilities);return x;};
const section=x=>x.facilities[0].sections[0];
const replay=(x,body=html,now=at,status=200)=>refreshNordicCatalogue(x,{now,report(){},fetchImpl:async input=>{
  assert.equal(String(input),url);
  return new Response(body,{status,headers:{"content-type":"text/html"}});
}});
const append=markup=>html.replace(/<\/main>/u,markup+"</main>");

test("Drag publishes physical 25m, public start and school holiday note only; link to official exterior",async()=>{
  const base=seed(), old=section(base);
  old.hours=[{kind:"swim",label:"Prior data",source:{url,checkedAt:at.toISOString()},notes:[],week:Array(7).fill(null)}];
  old.visit.notes=["Behold tidligere veiledning."];
  const result=await replay(base), s=section(result);
  assert.deepEqual(s.pools,[{name:"Svømmebasseng",length:25}]);
  assert.deepEqual(s.sources.poolMeasurements,{url,checkedAt:at.toISOString()});
  assert.deepEqual(s.sources.visit,{url,checkedAt:at.toISOString()});
  assert.ok(s.visit.notes.includes("Behold tidligere veiledning."));
  const notes=s.visit.notes.join(" ");
  assert.match(notes,/folkebad for alle torsdag fra kl\. 20:00.*Sluttid og siste innslipp er ikke oppgitt/u);
  assert.match(notes,/stengt i alle skoleferier/u);
  assert.doesNotMatch(notes,/Innhavet|100 kr|50 kr|lørdag|12,5/u);
  assert.ok(s.visit.links.some(x=>x.url.endsWith("/2025-08-07-vedlikehold-av-drag-svommebasseng")));
  for(const key of ["hours","exceptions","holidays","amenities","admission","photos","booking","contact","closure","notices","schedules"]) assert.deepEqual(s[key],old[key]);
  assert.deepEqual(s.sources.hours,old.sources.hours);
  assert.deepEqual(await replay(result,html,next),result);
});

test("Drag fails closed on moved, duplicated, hidden or contrary scope and preserves prior facts",async()=>{
  const good=await replay(seed());
  const changes=[
    html.replace("Drag svømmehall</h2>","Innhavet svømmebasseng</h2>"),
    html.replace("25 m langt","12,5 m langt"),
    html.replace("Torsdager","Fredager"),
    html.replace("kl. 20:00: Folkebad","kl. 20:30: Folkebad"),
    append("<section><h2>Drag svømmehall</h2></section>"),
    append("<section><h3>Drag svømmehall 17. desember</h3><div><p>Folkebadet er avlyst.</p></div></section>"),
    append("<section><h3>Drag svømmebasseng</h3><p>Bassenget er nå 12,5 meter.</p></section>"),
    append("<p>Folkebadet på Drag er nå kun for medlemmer.</p>"),
    append("<p>Drag svømmehall holder åpent i juleferien.</p>"),
    html.replace(/(<li\b[^>]*>)(kl\. 20:00: Folkebad)/u,(_,start,text)=>start.replace("<li","<li hidden")+text),
  ];
  for (const [index,body] of changes.entries()) {
    assert.notEqual(body,html);
    assert.throws(()=>checkDragFacts(body),/Drag .* changed/u,"mutation " + index);
    assert.deepEqual(await replay(good,body,next),good);
  }
  const benign=append("<section><h3>Innhavet svømmebasseng</h3><p>Folkebadet er avlyst.</p></section><aside hidden><h3>Drag svømmehall</h3><p>Folkebadet er avlyst.</p></aside>");
  assert.equal(section(await replay(seed(),benign,next)).sources.visit.checkedAt,next.toISOString());
  assert.deepEqual(await replay(good,"missing",next,404),good);
});

test("wrong exact destination and stale/other evidence remain untouched",async()=>{
  for(const change of [f=>f.municipalityCode="1806", f=>f.sections[0].address="Innhavet", f=>f.sections[0].website=url+"/"]) {
    const wrong=seed();change(wrong.facilities[0]);
    assert.deepEqual(await refreshNordicCatalogue(wrong,{now:at,report(){},fetchImpl:async()=>assert.fail("wrong venue must not fetch")}),wrong);
  }
  const x=seed(), s=section(x), proof={url,checkedAt:next.toISOString()};
  s.pools=[{name:"Independently reviewed pool",length:24}];
  s.sources.visit=proof;
  s.visit={notes:["Nyere veiledning."],links:[]};
  assert.deepEqual(await replay(x),x);
});
