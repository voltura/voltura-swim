import assert from "node:assert/strict";
import {test} from "node:test";
import {collectPublicVisitorGuidance,verifyPublicVisitorGuidance,publicVisitorGuidanceRoute} from "../scripts/swedish-public-visitor-guidance.mjs";
const url="https://lund.se/nyheter/aktuella-beslut/2026-10-06-kultur--och-fritidsnamnden---aktuella-beslut-i-oktober-2026",site="https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad";
const paragraph="Kultur- och fritidsnämnden biföll lundaförslaget om ändrad åldersgräns på friluftsbaden. Från 2027 får simkunniga barn nu bada utan vuxet sällskap från det år de fyller 12 år, i stället för från den dag de fyller 12 år. Regeln har testats under sommaren utan rapporterade säkerhetsproblem och ska nu gälla permanent. På Högevallsbadet gäller fortsatt gränsen från den dag de fyller 12 år, eftersom anläggningens olika attraktioner ställer högre krav på säkerhet.";
const html='<html><head><link rel="canonical" href="'+url+'"></head><body><main><h1>Kultur- och fritidsnämnden – aktuella beslut i oktober 2026</h1><h2>Lundaförslag om ändrad åldersgräns på friluftsbaden</h2><p>'+paragraph+'</p></main></body></html>';
const targets=[["dalbybadet","Dalbybadet","Lögarevägen 10–12"],["genarpsbadet","Genarpsbadet","August Wallins väg 18"],["kallbybadet","Källbybadet","Badarevägen"],["sandbybadet","Sandbybadet","Hällestadsvägen 16"],["veberodsbadet","Veberödsbadet","Näckrosvägen"]];
const now="2027-01-01T14:00:00Z",source={url:"https://lund.se/annan-besoksregel",checkedAt:"2026-12-31T12:00:00Z"};
const build=([id,name,address])=>({id,name,operator:"Lunds kommun",municipalityCode:"1281",sections:[{id,name,address,website:site,environment:"outdoor",sources:{visit:source},visit:{notes:["Annan befintlig besöksuppgift."],links:[{url:source.url,title:"Annan källa"}]},admission:[{prices:["Barn 20 kr"],url:site}],closure:{text:"Stängt för säsongen."}}]});
test("adopted 2027 outdoor-only safety decision, exact five sites, preserves admission/status and independent source",async()=>{
 for(const a of targets){const f=build(a),s=f.sections[0];assert.equal(publicVisitorGuidanceRoute(f,s),url);assert.equal(verifyPublicVisitorGuidance(s.id,html),true);
  const out=await collectPublicVisitorGuidance(f,s,now,async u=>{assert.equal(u,url);return html},async(_u,fn)=>fn()),n=out.sections[0];
  assert.equal(n.visit.notes.length,2);assert.match(n.visit.notes[1],/kalenderår de fyller 12 år/);assert.match(n.visit.notes[1],/gäller inte Högevallsbadet/);assert.equal(n.visit.links[1].url,url);
  assert.deepEqual(n.sources.visit,source);assert.deepEqual(n.admission,s.admission);assert.deepEqual(n.closure,s.closure);
  assert.deepEqual(await collectPublicVisitorGuidance(f,s,"2026-12-31T23:59:59Z",()=>{throw Error("Before effective date");},async(_,fn)=>fn()),f);
  assert.equal(publicVisitorGuidanceRoute({...f,municipalityCode:"0000"},s),undefined);
  assert.equal(publicVisitorGuidanceRoute(f,{...s,environment:"indoor"}),undefined);
 }
 const h=build(["hogevall","Högevallsbadet","Högevallsgatan 3"]);assert.equal(publicVisitorGuidanceRoute(h,h.sections[0]),undefined);
});
test("reject proposal, changed date, non-permanent rule, hidden paragraph, missing explicit indoor exclusion",()=>{
 for(const text of [html.replace("biföll","föreslog"),html.replace("Från 2027","Från 2028"),html.replace("gälla permanent","gälla i sommar"),html.replace("<p>","<p hidden>"),html.replace("På Högevallsbadet gäller fortsatt","På Högevallsbadet ändras också")]){
  assert.throws(()=>verifyPublicVisitorGuidance("dalbybadet",text),/Changed reviewed visitor text/);
 }
});