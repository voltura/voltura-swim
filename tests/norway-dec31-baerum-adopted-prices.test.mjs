import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {readNordicVisitorDocument} from "../scripts/nordic-visitor-document.mjs";

const ids=["no-baerum-idrettspark-svommehall","no-nadderudhallen"];
const url="https://www.baerum.kommune.no/globalassets/om-barum-kommune/organisasjon/styrende-dokumenter/handlingsprogram/vedlegg---priser-og-gebyrsatser-for-kommunale-tjenester-2027-2030.pdf";
const decision="https://www.baerum.kommune.no/globalassets/styringsdokumenter/bop-2027-2030/til-protokoll-kommunestyret-pr.-02.12.26.pdf";
const before="2026-12-31T22:59:59Z",at="2026-12-31T23:00:00Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
const plan=(f,when)=>nordicReviewedArticles("no",f,when,true).find(p=>p.url===url&&p.keys.includes("admission"));
test("Bærum and Nadderud adopt separate named January tariffs without overriding independent offers or opening hours",()=>{
  for(const [i,id] of ids.entries()){
    const f=get(id),s=f.sections[0],old=structuredClone(s);
    assert.equal(plan(f,before),undefined);
    assert.equal(plan(f,"2027-12-31T23:00:00Z"),undefined);
    const p=plan(f,at);assert.ok(p?.readDocument);assert.equal(p.rules.length,1);
    const rule=p.rules[0];assert.equal(rule.pdfPage,7+i);
    assert.equal(recordNordicTicket(s,rule,{url,checkedAt:before},true),false);
    assert.equal(recordNordicTicket(s,rule,{url,checkedAt:at}),false);
    assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("changed"),at),/changed/);
    assert.deepEqual(s,old);
    const wrong=get(id);wrong.sections[0].address="Other";assert.equal(plan(wrong,at),undefined);
    const independent=structuredClone(s);independent.admission[0].prices=["Independent"];
    assert.equal(recordNordicTicket(independent,rule,{url,checkedAt:at},true),false);
    assert.deepEqual(independent.admission[0].prices,["Independent"]);
    assert.equal(recordNordicTicket(s,rule,{url,checkedAt:at},true),true);
    assert.deepEqual(s.admission[0].prices.slice(0,4),i?["Voksen 151 kr","Student/honnør 111 kr","Barn 74 kr","Familie (2+2, 2+1 eller 1+3) 357 kr"]:["Voksen 142 kr","Student/honnør 104 kr","Barn 72 kr","Familie (2+2, 2+1 eller 1+3) 336 kr"]);
    for(const k of ["hours","exceptions","pools","amenities","visit"]) assert.deepEqual(s[k],old[k],k);
  }
});
test("Live municipal 2027 rates and approved decision are the exact archived editions",{skip:process.env.NO_BAERUM_2027_LIVE!=="1"},async()=>{
  const [tariff,protocol]=await Promise.all([readNordicVisitorDocument(url,fetch),readNordicVisitorDocument(decision,fetch)]);
  const hash=v=>createHash("sha256").update(v).digest("hex");
  assert.equal(hash(protocol),"34e112c417867ff0d3fea4b7f532dfea64290b603f8198c24da0d32d930db4f7");
  const {text}=await extractText(tariff.slice(),{mergePages:false});
  for(const id of ids){
    const f=get(id),s=f.sections[0],page=plan(f,at),rule=page.rules[0];
    assert.equal(hash(tariff),rule.digest);
    const body=text[rule.pdfPage-1].replace(/\s+/gu," ").trim();
    for(const proof of rule.proofs)assert.ok(body.includes(proof),proof);
    applyNordicReviewedArticle(page,s,tariff,at);
    assert.equal(s.admission[0].url,url);
  }
});
