import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {collectJan1ApprovedMunicipalAdmission,cachedJan1ApprovedMunicipalAdmission,isJan1ApprovedMunicipalOwner} from "../scripts/jan1-approved-municipal-admission.mjs";
const id="arvika-simhall", rs=rules[id].slice(1), pdf=rs[0].url.split("#")[0], index="https://www.arvika.se/kommunochpolitik/planerochstyrandedokument/forfattningssamling/taxor.532.html", digest="f29025d3bd431b2b21258006054075f1a8079bf474b97b2d3b4b082dc417ac18";
const link='<a href="'+pdf+'">Taxor och avgifter 2027 pdf, 1.1 MB, öppnas i nytt fönster.</a>';
async function read(url,format) {if(format==="bytes"){assert.equal(url,pdf);return digest;}assert.equal(url,index);return link;}
test("Arvika adopted 2027 exact current catalogue, distinct ticket/card/course scope, old operator row preserved",async()=>{
 assert.equal(rules[id][0].title,"Priser och badentré");assert.equal(rs.length,3);
 const a=await Promise.all(rs.map(r=>collectJan1ApprovedMunicipalAdmission(r,read,"2027-01-02",x=>x)));
 assert.deepEqual(a[0].prices,["Vuxna (>20 år enligt taxan) – 80 kr","Pensionär – 60 kr","Barn och ungdom 0–19 år – 40 kr","Grupp: 1 vuxen och högst 3 barn under 20 år – 120 kr","Grupp: 2 vuxna och högst 3 barn under 20 år – 180 kr"]);
 assert.deepEqual(a[1].prices,["Månadskort – 250 kr","Halvårskort vuxna (>20 år enligt taxan) – 1 200 kr","Halvårskort pensionär – 900 kr","Halvårskort ungdom 10–19 år – 600 kr","Halvårskort barn under 10 år – 300 kr","Helårskort vuxna (>20 år enligt taxan) – 1 800 kr","Helårskort pensionär – 1 400 kr","Helårskort ungdom 10–19 år – 900 kr","Helårskort barn under 10 år – 450 kr"]);
 assert.deepEqual(a[2].prices,["Simskola – 950 kr","Simskola, intensiv – 500 kr","Plask & lek (4–5 år) – 950 kr","Babysim (0–2 år) – 1 250 kr"]);
 assert.match(a[0].terms[0],/exakt 20 års Ålder/i);assert.match(a[2].terms[0],/inte ordinär badentré/);
 for(let i=0;i<rs.length;i++){const r=rs[i],prior={title:r.title,url:r.url,scope:r.heading,checkedAt:"2027-01-02T03:57:17.377Z",...a[i]};
  assert.ok(isJan1ApprovedMunicipalOwner(id,id,r));assert.ok(!isJan1ApprovedMunicipalOwner("other",id,r));
  assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,prior,"2027-01-03T02:57:17.376Z","2027-01-03"),prior);
  assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,prior,"2027-01-03T02:57:17.377Z","2027-01-03"),undefined);
  assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,{...prior,prices:[...a[i].prices,"extra"]},"2027-01-02T04:00:00Z","2027-01-02"),undefined);
  await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,async(url,format)=>format==="bytes"?digest:link+link,"2027-01-02",x=>x),/withdrawn/);
  await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,async(url,format)=>format==="bytes"?"changed":link,"2027-01-02",x=>x),/changed/);
  assert.deepEqual(await collectJan1ApprovedMunicipalAdmission(r,async()=>assert.fail("out-of-period fetch"),"2028-01-01",x=>x),{prices:[],terms:[]});
 }
});
