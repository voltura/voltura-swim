import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import { nordicTicketReviews,recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { nordicVisitorReviews,recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { readRoedbyTariffDocument,roedbyTariffUrl,roedbyTariffIndex } from "../scripts/danish-roedby-tariff-source.mjs";
const checkedAt="2026-12-31T10:45:00Z";
const entry=id=>{
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
  return {f,s,rule:nordicTicketReviews.get(id).find(r=>r.checkedAt.startsWith("2026-12-31T10:37:")||r.checkedAt.startsWith("2026-12-31T10:38:45"))};
};
test("Six public prices retain age/payment/scope and no independent ticket is replaced",()=>{
  for(const id of ["dk-loekken-idraetscenter","dk-haslev-svoemmehal","dk-maribo-svoemmehal","dk-stoevring-svoemmehal","dk-tarm-svoemmehal","dk-roedby-svoemmehal"]){
    const {f,s,rule}=entry(id);assert.ok(rule,id);
    const planned=nordicReviewedArticles("dk",f,checkedAt,true);assert.ok(planned.some(p=>p.rules.includes(rule)),id);
    const notes=structuredClone(s.visit.notes);delete s.admission;
    const source={url:rule.url,checkedAt};
    assert.equal(recordNordicTicket(s,rule,source,true),true,id);
    assert.deepEqual(s.visit.notes,notes,id);
    if(id==="dk-maribo-svoemmehal"||id==="dk-stoevring-svoemmehal"){
      assert.ok(s.admission[0].scope.includes("senest offentliggjorte"));
      assert.ok(s.admission[0].terms.some(t=>/2024|2022/.test(t)));
    }
    if(id==="dk-roedby-svoemmehal"){
      assert.equal(typeof planned.find(p=>p.url===roedbyTariffUrl).readDocument,"function");
      const visitor=nordicVisitorReviews.get(id).find(r=>r.url===roedbyTariffUrl);
      assert.equal(recordNordicVisitorFacts(s,visitor,source,true),true);
      assert.equal(s.amenities.sauna.available,true);
      assert.deepEqual(s.visit.notes,notes);
    }
    s.admission[0].prices=["Independent corrected tariff"];
    assert.equal(recordNordicTicket(s,rule,source,true),false,id);
  }
});
test("Rødby PDF refresh requires a current visible exact public tariff link",async()=>{
  const link=`<a href="${roedbyTariffUrl}">Se og/eller download komplet PDF-dokument med åbningstider og prisliste.</a>`;
  const body=`<html><head><title>Åbningstider - opening hours</title></head><body><main><h1>Åbningstider - opening hours</h1><div class="com-content-article__body"><h5>${link}</h5></div></main></body></html>`;
  for(const wrong of [body.replace(roedbyTariffUrl,"https://example.test/different.pdf"),body.replace("<h5>","<h5 hidden>"),body.replace(link,""),body.replace("<h1>","<h1>Other venue: ")]){
    const requests=[];
    await assert.rejects(readRoedbyTariffDocument(roedbyTariffUrl,async u=>{
      requests.push(String(u));const response=new Response(wrong,{headers:{"content-type":"text/html"}});
      Object.defineProperty(response,"url",{value:String(u)});return response;
    }),/link changed/);
    assert.deepEqual(requests,[roedbyTariffIndex]);
  }
});
test("Vojens explicit drop-in activity, not just diaper rule, supports baby swimming without overwriting newer unrelated note",()=>{
  const {s}=entry("dk-vojens-svoemmehal"),r=nordicVisitorReviews.get(s.id).find(r=>r.checkedAt==="2026-12-31T10:42:24.165Z");
  s.visit.notes=[r.previousVisitNote];s.visit.links=[];
  s.sources.visit={url:r.url,checkedAt:"2026-12-30T13:46:54.154Z"};
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt},true),true);
  assert.equal(s.amenities.babysim.available,true);
  assert.match(s.visit.notes[0],/uden tilmelding.*65 kr.*ferieændringer/);
  assert.ok(s.visit.links.some(l=>l.title.includes("Babysvømning")));
  s.visit.notes=["Independent current visitor instruction"];
  recordNordicVisitorFacts(s,r,{url:r.url,checkedAt},true);
  assert.deepEqual(s.visit.notes,["Independent current visitor instruction"]);
});
