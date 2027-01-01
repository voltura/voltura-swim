import test from "node:test";
import assert from "node:assert/strict";
import {agerskovSupplierFingerprint,agerskovSupplierUrl,agerskovSupplierProof,agerskovSupplierDigest} from "../scripts/danish-agerskov-supplier.mjs";
import {jesperhusGeometryFingerprint,jesperhusGeometryReview} from "../scripts/danish-jesperhus-geometry.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const h=`<html><head><title>Swimming Facilities | AQUA-TEKNIK A/S</title></head><body><main><h1>Swimming Facilities</h1><div class="backRef">Further references</div></main><div class="refPop"><div class="refPopWrap"><h3>Jesperhus Feriepark</h3><p>Projektering, levering og installation af komplette vandbehandlingsanlæg for 2 eksisterende bassiner i forbindelse med energioptimering.</p><ul><li>Bassin 1 25 m Bassin</li><li>Bassin 2 Børnebassin</li></ul><h3>Agerskov Ungdomsskole</h3><p>${agerskovSupplierProof}</p><h3>Other project</h3><p>Handicaplift i andet bassin.</p></div></div></body></html>`;
const at="2027-01-01T11:18:00Z";
test("same cached raw contractor page yields distinct exact public project projections, prior geometry unchanged",()=>{
  assert.equal(agerskovSupplierFingerprint(h,agerskovSupplierUrl).digest,agerskovSupplierDigest);
  assert.equal(jesperhusGeometryFingerprint(h,agerskovSupplierUrl).digest,jesperhusGeometryReview.digest);
  for(const changed of [h.replace("Further references","Unknown control"),h.replace("<div class=\"backRef\">","<div class=\"backRef\" hidden>"),h.replace("<p>"+agerskovSupplierProof,"<p style=\"display:none\">"+agerskovSupplierProof),h.replace("Agerskov Ungdomsskole","Other school"),h.replace(agerskovSupplierProof,"Levering af almindelige trin."),h.replace("<h3>Other project",`<h3>Agerskov Ungdomsskole</h3><p>${agerskovSupplierProof}</p><h3>Other project`)]){
    assert.throws(()=>agerskovSupplierFingerprint(changed,agerskovSupplierUrl),/Changed/);
  }
  assert.throws(()=>agerskovSupplierFingerprint(h,agerskovSupplierUrl+"other"),/Wrong/);
});
test("Agerskov source-specific dispatch preserves scope without claiming water lift or independent access",()=>{
  const rule=nordicVisitorReviews.get("dk-agerskov-ungdomsskoles-svoemmehal").find(r=>r.agerskovSupplier);
  const id=rule.sectionId,[name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:["Current notice"],links:[]},amenities:{accessible:{available:null},classes:{available:null}},hours:[],exceptions:[],pools:[],admission:[]};
  const f={id,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  assert.equal(page.readDocument,undefined);
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,h.replace(agerskovSupplierProof,"Other source"),at),/Changed/);
  assert.deepEqual(s,before);
  applyNordicReviewedArticle(page,s,h,at);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/konkrete bassin er ikke angivet/u);
  assert.match(s.amenities.accessible.guidance,/ikke en kørestolslift/u);
  assert.equal(s.amenities.classes.available,null);
  assert.deepEqual(s.visit.notes,["Current notice"]);
  assert.deepEqual(s.hours,[]);
  assert.equal(nordicReviewedArticles("dk",{...f,name:"Other facility"},at,true).some(p=>p.url===rule.url),false);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},true));
});
