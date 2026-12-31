import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { danishAdmissionPage,applyDanishAdmissionPage } from "../scripts/danish-admission-pages.mjs";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import facilities from "./fixtures/danish-ticket-current-2026-12-31/facilities.json" with {type:"json"};
const fixtures=f=>read(new URL("./fixtures/danish-ticket-current-2026-12-31/"+f+".html",import.meta.url),"utf8");
const now="2026-12-31T23:15:00Z",before="2026-12-31T22:59:00Z";
test("Dragør's adopted 2027 municipal tariff activates only at new year",async()=>{
  const f=structuredClone(facilities.find(f=>f.id==="dk-dragoer-svoemmehal")),s=f.sections[0];
  const pdf="https://www.dragoer.dk/media/rzlj22se/dragoer-kommune-takstblad-2027-1.pdf",digest="39481162f8a020a5240b1f56dbb0aa4d0f02f3cfb399ee5d7f9609f62c36bb4c";
  assert.equal(danishAdmissionPage("dk",f,before,true),undefined);
  const page=danishAdmissionPage("dk",f,now,false);
  assert.equal(page.url,pdf);
  assert.throws(()=>applyDanishAdmissionPage(page,s,"wrong",now),/Changed Danish ticket/u);
  applyDanishAdmissionPage(page,s,digest,now);
  assert.deepEqual(s.admission[0].prices,["Voksen 50 DKK.","Barn og pensionist 30 DKK.","Familie 2 voksne og 2 børn 110 DKK."]);
  assert.equal(danishAdmissionPage("dk",f,"2027-01-01T04:15:00Z",false),undefined);
  assert.ok(danishAdmissionPage("dk",f,"2027-01-01T11:15:00Z",false));
  let calls=0;
  await assert.rejects(page.readDocument(pdf,async url=>{
    calls++;
    const response=new Response(fixtures("dragor").replace("takstblad-2027-1.pdf","different.pdf"),{headers:{"content-type":"text/html"}});
    Object.defineProperty(response,"url",{value:url});
    return response;
  }),/municipal tariff page changed/u);
  assert.equal(calls,1);
});
test("Gammelbro's 2027 tariff proves prices without asserting dates or availability",()=>{
  const f=structuredClone(facilities.find(f=>f.id==="dk-gammelbro-camping-badeland")),s=f.sections[0],p=nordicReviewedArticles("dk",f,now,true).find(p=>p.url==="https://gammelbro.dk/praktisk/prisliste/");
  assert.ok(p);
  assert.ok(!nordicReviewedArticles("dk",f,before,true).some(a=>a.url===p.url));
  assert.throws(()=>applyNordicReviewedArticle(p,s,fixtures("gammelbro").replace("Badeland udefra /pers 60 DKK","Badeland udefra /pers 90 DKK"),now),/changed|review/u);
  const hours=structuredClone(s.hours);
  applyNordicReviewedArticle(p,s,fixtures("gammelbro"),now);
  assert.deepEqual(s.admission[0].prices,["Gæster udefra 60 DKK pr. person.","Campinggæster 25 DKK pr. person.","Morgensvømning 15 DKK pr. person; specialkort kræves."]);
  assert.deepEqual(s.hours,hours);
});

test("Herfølge publishes the named club's 2027 tariff only during its edition", async () => {
  const seed=JSON.parse(read(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  const f=structuredClone(seed.facilities.find(f=>f.id==="dk-herfoelge-svoemmehal")),s=f.sections[0];
  const { danishTicketReviews }=await import("../scripts/danish-ticket-reviews.mjs");
  const { nordicPageFingerprint }=await import("../scripts/nordic-page-fingerprint.mjs");
  const rule=danishTicketReviews.find(r=>r.sectionId===s.id);
  delete s.admission;
  assert.ok(!nordicReviewedArticles("dk",f,before,true).some(a=>a.rules.includes(rule)));
  const p=nordicReviewedArticles("dk",f,now,true).find(p=>p.rules.includes(rule));
  assert.ok(p);
  assert.ok(!nordicReviewedArticles("dk",f,"2027-12-31T23:00:00Z",true).some(a=>a.rules.includes(rule)));
  const html='<title>Køge Svømmeklub</title><main><h1>Offentlig svømning i Herfølge Svømmehal</h1>'+rule.proofs.map(x=>'<p>'+x+'</p>').join("")+'</main>';
  const page={...p,rules:[{...rule,digest:nordicPageFingerprint(html,rule.url).digest}]};
  const prior=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("55,-","99,-"),now));
  assert.deepEqual(s,prior);
  applyNordicReviewedArticle(page,s,html,now);
  assert.deepEqual(s.admission[0].prices,["Voksen 18–64 år 55 kr.","Barn 0–17 år 42 kr.","Pensionist fra 65 år 42 kr."]);
  assert.deepEqual(s.hours,prior.hours);
});
