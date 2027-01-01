import test from "node:test";
import assert from "node:assert/strict";
import { collectUppsalaLiftNotice, verifyUppsalaLiftListing, verifyUppsalaLiftArticle } from "../scripts/swedish-uppsala-lift-notice.mjs";
const id="uppsala-simarena",name="Uppsala simarena",owner="https://www.uppsala.se/kultur-idrott-fritid/plats/simhallar-och-badhus/uppsala-simarena/";
const url=owner+"arkiv-till-aktuellt/aktuelltposter/begransad-tillgang-till-bassanglyft-i-multibassangen/",title="Begränsad tillgång till bassänglyft i multibassängen";
const lead="Lyftplanet som används för att hjälpa personer i rullstol ner i bassängen fungerar inte just nu. Även lyften med sele har driftproblem. Endast mobila lyften fungerar.";
const page=(u,t,content)=>`<html><head><title>${t} - Uppsala kommun</title><meta property="og:url" content="${u}"></head><body><main><h1>${t}</h1>${content}</main></body></html>`;
const card=`<article><div><div><a href="${url}">${title}</a></div></div><p>${lead}</p><time datetime="2026-12-21">21 december 2026</time></article>`;
const listing=page(owner,name,"<h2>Aktuellt</h2>"+card);
const article=page(url,title,`<time datetime="2026-12-21 07:42">Publicerad</time><p>${lead}</p><p>För närvarande är den mobila lyften det enda alternativet för att ta sig ner i bassängen med hjälp av lyft.</p><p>Vi har felanmält och hoppas att båda lyftarna kan åtgärdas så snart som möjligt.</p><time datetime="2026-12-21">Senast uppdaterad</time>`);
const s={id,name,website:owner,environment:"indoor",address:"Edith Södergrans gata 12",amenities:{accessible:{available:true}},pools:[{name:"Multibassängen",length:18,width:12.5}],visit:{notes:["Multibassängen har även lyftbord och taklyft."],links:[]},notices:[{from:"2026-12-24",to:"2026-12-24",url:owner,text:"Annan information"}]};
const f={id,name,operator:"Uppsala kommun",municipalityCode:"0380",sections:[s]},stamp="2027-01-01T14:00:00Z",today="2027-01-01",attempt=async(_,fn)=>fn();
const fetch=async u=>u===owner?listing:u===url?article:assert.fail("Unexpected source");
test("current exact listing and dated article, not generic or hidden mention",()=>{
  assert.equal(verifyUppsalaLiftListing(listing),true);assert.equal(verifyUppsalaLiftArticle(article),true);
  assert.equal(verifyUppsalaLiftListing(page(owner,name,"<h2>Aktuellt</h2>")),false);
  assert.equal(verifyUppsalaLiftListing(listing.replace("<article>","<article hidden>")),false);
  assert.equal(verifyUppsalaLiftListing(listing.replace("2026-12-21","2027-12-21")),false);
  assert.equal(verifyUppsalaLiftArticle(article.replace(lead,"Lyftplanet är reparerat.")),false);
  assert.equal(verifyUppsalaLiftArticle(article.replace(url,owner)),undefined);
});
test("date-scoped temporary notice only, permanent accessibility and all other facts preserved",async()=>{
  const result=await collectUppsalaLiftNotice(f,s,stamp,today,fetch,attempt),a=result.sections[0];
  assert.equal(a.notices.length,2);const n=a.notices[1];assert.equal(n.from,"2026-12-21");assert.equal(n.to,undefined);assert.equal(n.closed,undefined);assert.match(n.text,/Endast den mobila liften/);assert.match(n.text,/reparationsdatum är inte bekräftat/);
  const {notices,...rest}=a,{notices:oldNotices,...oldRest}=s;assert.deepEqual(rest,oldRest);assert.deepEqual(notices[0],oldNotices[0]);
  const wrong={...f,sections:[{...s,address:"Annan adress"}]};assert.equal(await collectUppsalaLiftNotice(wrong,s,stamp,today,()=>assert.fail("wrong identity"),attempt),wrong);
});
test("outage retains explicitly dated notice, confirmed removed or corrected source retires only owned notice",async()=>{
  const first=await collectUppsalaLiftNotice(f,s,stamp,today,fetch,attempt),prior=first.sections[0];
  const carried=await collectUppsalaLiftNotice(f,prior,stamp,today,async()=>{throw Error("transport")},attempt);assert.deepEqual(carried.sections[0].notices,prior.notices);
  const removed=await collectUppsalaLiftNotice(first,prior,stamp,today,async u=>u===owner?page(owner,name,"<h2>Aktuellt</h2>"):assert.fail("removed listing"),attempt);assert.deepEqual(removed.sections[0].notices,s.notices);
  const corrected=await collectUppsalaLiftNotice(first,prior,stamp,today,async u=>u===owner?listing:article.replace(lead,"Lyftplanet är reparerat."),attempt);assert.deepEqual(corrected.sections[0].notices,s.notices);
});
