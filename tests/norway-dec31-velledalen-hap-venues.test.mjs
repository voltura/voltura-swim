import { withoutUllensvangAdditions, ullensvangAdditionIds, postUllensvangAdditionIds } from "./helpers/norwegian-replay.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {extractText} from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {marketInventoryDigest,validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const ids=["no-velledalen-symjehall","no-hap-i-havet"],at="2026-12-31T15:22:16Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Velledalen and Håp i Havet are distinct reviewed venues; public restarts not invented",()=>{
 validateMarketCatalogue("no",seed,true);const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>!ids.includes(f.id)&&f.id!=="no-volla-svommehall");old.facilities=withoutUllensvangAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"10cd7b2665cc3fefe83908c05aca12c0e46870cdac2ec97b52ab6b7cc3199f50");const before=structuredClone(old.facilities);assert.equal(addReviewedVenues(old,seed),true);assert.deepEqual(old.facilities.slice(0,before.length),before);assert.equal(old.facilities.length,before.length+2+1+ullensvangAdditionIds.length+postUllensvangAdditionIds.length);assert.equal(addReviewedVenues(old,seed),false);
 const [v,h]=ids.map(get),sv=v.sections[0],sh=h.sections[0];assert.equal(v.municipalityCode,"1528");assert.equal(h.municipalityCode,"1508");assert.equal(sv.address,"Vallavegen 243, 6220 Straumgjerde");assert.equal(sh.address,"Finnøyvegen 209, 6296 Harøy");assert.deepEqual(sv.location,[62.291492947374394,6.646217695234489]);assert.deepEqual(sh.location,[62.803540308602784,6.509805126977635]);
 for(const s of [sv,sh]){assert.deepEqual(s.hours,[]);assert.equal(s.sources.hours.checkedAt,"");assert.equal(s.admission,undefined);assert.equal(s.reservationOnly,undefined);}
 assert.equal(sv.amenities.babysim.available,true);assert.match(sv.visit.notes[0],/oppstart i 2027 er ikkje oppgitt/u);assert.match(sv.visit.notes[2],/2018/u);
 assert.equal(sh.amenities.gym.available,true);assert.equal(sh.amenities.cafe.available,true);assert.equal(sh.amenities.hotTub.available,null);assert.deepEqual(sh.pools,[{name:"Svømmebasseng",kind:"leisure",length:12.5,width:8.5},{name:"Barnebasseng",kind:"leisure"}]);assert.match(sh.visit.notes[1],/medlemmer og hotellgjester/u);assert.match(sh.visit.notes[1],/Stadfest adgangstida/u);
 const page=nordicReviewedArticles("no",h,at,true).find(p=>p.keys.includes("admission"));assert.ok(page.readDocument);assert.equal(recordNordicTicket(sh,page.rules[0],{url:page.url,checkedAt:at},true),true);assert.match(sh.admission[0].prices[0],/135 kr/u);assert.equal(recordNordicTicket(sh,page.rules[0],{url:page.url,checkedAt:"2026-12-31T23:00:00Z"},true),false);assert.ok(!nordicReviewedArticles("no",h,"2026-12-31T23:00:00Z",true).some(p=>p.keys.includes("admission")));
 const wrong=get(h.id);wrong.sections[0].address="Finnøyvegen 207";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.keys.includes("admission")));
});
test("Håp i Havet official 2026 PDF actually contains the dated day tickets",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const h=get(ids[1]),s=h.sections[0],page=nordicReviewedArticles("no",h,at,true).find(p=>p.keys.includes("admission")),bytes=await page.readDocument(page.url,fetch),{text}=await extractText(bytes.slice(),{mergePages:false});assert.ok(text[0].replace(/\s+/gu," ").includes(page.rules[0].proofs[0]));applyNordicReviewedArticle(page,s,bytes,at);assert.equal(s.admission[0].scope,"Enkeltbillett · 2026");
});
