import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
import {applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyNordicReviewedArticle,nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";

const id="dk-lemvig-idraets-kulturcenter",at="2026-12-31T19:07:00.000Z";
const prefix="https://lemvig-idraets-og-kulturcenter.dk/newlook/proc_info.asp?side=";
const target=()=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Lemvig exact operator ticket and warm-water evidence document only their own fields",()=>{
  const f=target(),s=f.sections[0],prior=structuredClone(s);
  const routes=nordicReviewedArticles("dk",f,at,true).filter(p=>p.url.startsWith(prefix));
  assert.deepEqual(routes.map(p=>[p.url,p.keys]),[[prefix+"3",["temperature"]],[prefix+"5",["admission"]]]);
  assert.equal(applyNordicTicketReview("dk",f,s,{facility:f,section:s},at),true);
  assert.equal(applyNordicPoolReview("dk",f,s,{facility:f,section:s},at),true);
  assert.deepEqual(s.admission[0].prices.slice(0,3),["Voksen 50 kr.","Barn 40 kr.","Pensionist 40 kr."]);
  assert.equal(s.admission[0].url,prefix+"5");
  assert.deepEqual(s.pools[1].temperature,[34,34]);
  assert.equal(s.pools[1].temperatureSource.url,prefix+"3");
  assert.deepEqual(s.pools[0],prior.pools[0]);assert.deepEqual(s.pools[2],prior.pools[2]);
  for(const field of ["hours","exceptions","sources","amenities","visit"])assert.deepEqual(s[field],prior[field]);
  for(const route of routes){
    const original=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(route,s,"<html><head><title>Changed article</title></head><body><main>Unrelated price</main></body></html>",at));
    assert.deepEqual(s,original);
  }
});
test("Lemvig review refuses another venue and independent current facts",()=>{
  const f=target(),s=f.sections[0];f.name+=" (other place)";
  assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.url.startsWith(prefix)));
  assert.equal(applyNordicTicketReview("dk",f,s,{facility:f,section:s},at),false);
  assert.equal(applyNordicPoolReview("dk",f,s,{facility:f,section:s},at),false);
  const own=target(),p=own.sections[0];
  p.admission=[{url:"https://example.org/independent",checkedAt:at,title:"Independent",scope:"Different ticket",prices:["100 kr."],terms:[]}];
  p.pools[1].temperature=[33,33];
  const before=structuredClone(p);
  assert.equal(applyNordicTicketReview("dk",own,p,{facility:own,section:p},at),false);
  assert.equal(applyNordicPoolReview("dk",own,p,{facility:own,section:p},at),false);
  assert.deepEqual(p,before);
});
