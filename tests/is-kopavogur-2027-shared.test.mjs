import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { kopavogurTicketUrl, kopavogurTicketFingerprint } from "../scripts/kopavogur-ticket-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venues=snapshot.facilities.filter(f=>["is-salalaug","is-sundlaug-kopavogs"].includes(f.id));
const date="2027-01-01T00:00:00.000Z";
const path=new URL(kopavogurTicketUrl).pathname;
const card=(slug,name,address,label)=>'<div><h2>'+name+'</h2><p>'+address+'</p><span>Opið08:00–12:00</span><div><a href="'+path+'/'+slug+'">'+label+'</a></div></div>';
const visible='<title>Sundlaugar - Kópavogsbær</title><link rel="canonical" href="'+kopavogurTicketUrl+'"><main><h1>Sundlaugar</h1><section>'+
card("kopavogslaug","Kópavogslaug","Borgarholtsbraut 17, 200 Kópavogur","Nánar um Kópavogslaug")+card("salalaug","Salalaug - vetraropnun","Versalir 3, 201 Kópavogur","Nánar um Salalaug")+
'</section><section><h2>Gjaldskrá sundlauga í Kópavogi</h2><div class="ygwzya_sectionContentMain"><div class="ygwzya_sectionContentHeaderIntro">Gildir frá 1. júlí 2026</div><div class="_3WoRJW_richText"><p>Gjaldskráin tekur gildi 1. janúar 2027.</p><p>Börn yngri en 18 ára, öryrkjar og 67 ára og eldri fá frítt í sund.</p><table><tr><td>Stakt gjald</td><td>1.360 kr.</td></tr></table></div></div></section></main>';
const sharedPage=(f,at=date)=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===kopavogurTicketUrl);
test("Shared tariff scopes both public pools, ignores changing card clocks and requires the explicit 2027 tariff",()=>{
  const hash=kopavogurTicketFingerprint(visible).digest;
  assert.equal(kopavogurTicketFingerprint(visible.replaceAll("Opið08:00–12:00","Lokað")).digest,hash);
  assert.equal(kopavogurTicketFingerprint(visible.replace("Gildir frá 1. júlí 2026","Gildir frá 1. janúar 2027")).digest,hash);
  assert.notEqual(kopavogurTicketFingerprint(visible.replace("1.360 kr.","1.380 kr.")).digest,hash);
  for(const drift of [
    visible.replace("Borgarholtsbraut 17","Borgarholtsbraut 19"),
    visible.replace("1. janúar 2027","1. janúar 2028"),
    visible.replace('<div class="_3WoRJW_richText">','<div class="_3WoRJW_richText" hidden>'),
    visible.replace("Gildir frá 1. júlí 2026","Gildir frá 1. júní 2027")
  ])assert.throws(()=>kopavogurTicketFingerprint(drift),/Changed/);
  for(const f of venues){
    assert.equal(sharedPage(f,"2026-12-31T23:59:59Z"),undefined);
    assert.ok(sharedPage(f).keys.includes("admission"));
    const wrong=structuredClone(f);wrong.sections[0].address="Other venue";
    assert.equal(sharedPage(wrong),undefined);
  }
});
test("Both January municipal fares survive the live clock changes",{skip:process.env.IS_KOPAVOGUR_LIVE!=="1"},async()=>{
  const html=await fetchNordicSource(kopavogurTicketUrl);
  for(const f of venues){
    const section=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(sharedPage(f),section,html,date);
    assert.deepEqual(section.admission[0].prices,["Almennt gjald 1.360 kr.","Börn yngri en 18 ára, öryrkjar og fólk 67 ára og eldra fá frítt."]);
    assert.equal(section.admission[0].url,kopavogurTicketUrl);
  }
});
