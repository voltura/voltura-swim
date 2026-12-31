import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {readNordicVisitorDocument} from "../scripts/nordic-visitor-document.mjs";

const id="no-meloy-fritidsbad",url="https://prod02.elementscloud.no/publikum/Documents/ShowDocument/664997ac-e46b-4cde-91b1-016234f11594/885/3635";
const before="2026-12-31T22:59:59Z",at="2026-12-31T23:00:00Z";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
const plan=(f,when)=>nordicReviewedArticles("no",f,when,true).find(p=>p.url===url&&p.keys.includes("admission"));
test("Meløy’s approved 2027 annex only renews exact prior admission, not 2026 infant or private hire rates",()=>{
  const f=get(),s=f.sections[0],old=structuredClone(s);
  assert.equal(plan(f,before),undefined);
  assert.equal(plan(f,"2027-12-31T23:00:00Z"),undefined);
  const p=plan(f,at);assert.ok(p?.readDocument);assert.equal(p.rules.length,1);
  const rule=p.rules[0];assert.equal(rule.pdfPage,4);
  assert.equal(recordNordicTicket(s,rule,{url,checkedAt:before},true),false);
  assert.equal(recordNordicTicket(s,rule,{url,checkedAt:at}),false);
  assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("changed"),at),/changed/);
  assert.deepEqual(s,old);
  const wrong=get();wrong.sections[0].address="Other";assert.equal(plan(wrong,at),undefined);
  const independent=structuredClone(s);independent.admission[0].prices=["Independent"];
  assert.equal(recordNordicTicket(independent,rule,{url,checkedAt:at},true),false);
  assert.ok(recordNordicTicket(s,rule,{url,checkedAt:at},true));
  assert.deepEqual(s.admission[0].prices.slice(0,4),["Voksen 98 kr","Pensjonist, student og elev i videregående skole 80 kr","Barn 3–16 år 45 kr","Familie 2+2 195 kr; tillegg for flere enn to barn 35 kr per barn"]);
  assert.ok(s.admission[0].terms.some(t=>t.includes("under 3 år er ikke oppgitt")));
  for(const k of ["hours","exceptions","pools","amenities","visit"])assert.deepEqual(s[k],old[k],k);
});
test("Live municipal Meløy annex contains the exact approved swimming fee rows",{skip:process.env.NO_MELOY_2027_LIVE!=="1"},async()=>{
  const f=get(),s=f.sections[0],p=plan(f,at),r=p.rules[0],bytes=await readNordicVisitorDocument(url,fetch);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),r.digest);
  const {text}=await extractText(bytes.slice(),{mergePages:false}),body=text[r.pdfPage-1].replace(/\s+/gu," ").trim();
  for(const proof of r.proofs)assert.ok(body.includes(proof),proof);
  applyNordicReviewedArticle(p,s,bytes,at);assert.equal(s.admission[0].prices[0],"Voksen 98 kr");
});
