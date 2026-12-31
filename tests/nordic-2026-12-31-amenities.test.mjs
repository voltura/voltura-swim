import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { applyNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { danishFederationPoolReviews } from "../scripts/danish-federation-pool-reviews.mjs";
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2026-12-31T01:05:00Z";
const seed=market=>JSON.parse(readFileSync(new URL("../public/pilots/"+market+"/catalog.v1.json",import.meta.url),"utf8"));
const current=(m,id)=>seed(m).facilities.find(f=>f.id===id);
const fixture=name=>readFileSync(new URL("./fixtures/"+name+".html",import.meta.url),"utf8");

test("Austevollbadet official course programme proves baby swimming, aquafitness and sauna without altering access",()=>{
  const f=current("no","no-austevollbadet"), before=structuredClone(f.sections[0]), s=f.sections[0];
  const url="https://www.austevollbadet.no/kurs-aktivitetar";
  const page=nordicReviewedArticles("no",f,time,true).find(p=>p.url===url);
  assert.ok(page);
  assert.equal(applyNordicVisitorReview("no",f,s,{facility:structuredClone(f),section:before},time),true);
  for(const key of ["babysim","classes","sauna"]){assert.equal(s.amenities[key].available,true);assert.equal(s.amenities[key].source.url,url);}
  assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.pools,before.pools);
  assert.equal(s.reservationOnly,before.reservationOnly);
  assert.ok(s.visit.links.some(l=>l.url===url));
  const html=fixture("austevoll-courses-2026-12-31");
  applyNordicReviewedArticle(page,s,html,time);
  assert.equal(s.amenities.babysim.source.checkedAt,time);
  const retained=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("Baby 1 (3-8 mnd.)","Baby 1 avlyst"),time));
  assert.deepEqual(s,retained);
});
test("Frederiksværk official basin inventory preserves independent lane evidence and scopes the lift to warm water",()=>{
  const f=current("dk","dk-frederiksvaerk-svoemmehal"),s=f.sections[0];
  s.visit.notes=["Til en børnefødselsdag skal mindst tre voksne over 18 år holde øje med børnene. Er børnene under 10 år, skal der være en voksen ved hvert bassin."];
  s.sources.visit={url:"https://svoemmehal.halsnaes.dk/aabningstider-og-priser",checkedAt:"2026-12-30T22:46:35.426Z"};
  const before=structuredClone(s);
  const url="https://svoemmehal.halsnaes.dk/om-svoemmehallen";
  const page=nordicReviewedArticles("dk",f,time,true).find(p=>p.url===url);
  assert.ok(page);
  applyNordicVisitorReview("dk",f,s,{facility:structuredClone(f),section:before},time);
  assert.deepEqual(s.pools.map(p=>p.name),["25 m bassin","Undervisningsbassin","Varmtvandsbassin","Babybassin"]);
  assert.deepEqual(s.pools[0].lanesSource,before.pools[0].lanesSource);
  assert.deepEqual(s.pools[0].temperature,[26.5,26.5]);
  assert.deepEqual(s.pools[2].temperature,[35,35]);assert.deepEqual(s.pools[3].temperature,[35,35]);
  assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
  assert.equal(s.amenities.accessible.available,true);
  assert.ok(s.visit.links.some(l=>l.title.includes("handicaplift i varmtvandsbassinet")&&l.url===url));
  assert.deepEqual(s.visit.notes,before.visit.notes);assert.deepEqual(s.hours,before.hours);
  const html=fixture("frederiksvaerk-facilities-2026-12-31");
  applyNordicReviewedArticle(page,s,html,time);
  assert.equal(s.amenities.accessible.source.checkedAt,time);
  const retained=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("handicaplift","trappe"),time));
  assert.deepEqual(s,retained);
});

test("Nordlysbadet proves tower access rules and five basin temperatures independently",()=>{
  const f=current("no","no-nordlysbadet"),s=f.sections[0],before=structuredClone(s);
  const t="2026-12-31T01:12:00Z";
  const pages=nordicReviewedArticles("no",f,t,true);
  applyNordicVisitorReview("no",f,s,{facility:structuredClone(f),section:before},t);
  assert.equal(s.amenities.divingTower.available,true);
  assert.equal(s.amenities.divingTower.source.url,"https://www.nordlysbadet.no/sikkerhet/");
  assert.deepEqual(s.pools.map(p=>p.name),[...before.pools.map(p=>p.name),"Strømningskanal","Iskulp i velværeavdeling","Utendørs stamp"]);
  assert.deepEqual(s.pools.slice(0,3),before.pools.slice(0,3));
  assert.deepEqual(s.pools.slice(3).map(p=>p.temperature),[[30,30],[34,34],[38,38],[30,30],[14,16],[38,38]]);
  assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
  assert.deepEqual(s.hours,before.hours);
  for(const [suffix,fixtureName,changed] of [["om-oss/","nordlys-om-2026-12-31","Plaskebasseng"],["sikkerhet/","nordlys-safe-2026-12-31","stupetårn"]]){
    const page=pages.find(p=>p.url.endsWith(suffix)),html=fixture(fixtureName);
    assert.ok(page);
    applyNordicReviewedArticle(page,s,html,t);
    const retained=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace(changed,"endret"),t));
    assert.deepEqual(s,retained);
  }
  assert.equal(s.amenities.divingTower.source.checkedAt,t);
  assert.equal(s.pools[3].temperatureSource.checkedAt,t);
});

test("Lágafellslaug co-located gym is separate from the swim ticket and Varmárlaug",()=>{
  const f=current("is","is-lagafellslaug"),s=f.sections[0],before=structuredClone(s);
  const t="2026-12-31T01:17:00Z",url="https://mos.is/mannlif/ithrottir-og-utivist/ithrottamidstodvar/";
  const p=nordicReviewedArticles("is",f,t,true).find(p=>p.url===url);
  assert.ok(p);
  applyNordicVisitorReview("is",f,s,{facility:structuredClone(f),section:before},t);
  assert.deepEqual(s.amenities.gym,{available:true,source:{url,checkedAt:"2026-12-31T01:16:00.000Z"}});
  assert.deepEqual(s.admission,before.admission);
  assert.deepEqual(s.hours,before.hours);
  assert.ok(s.visit.links.some(l=>l.url===url&&l.title.includes("sérstakur rekstraraðili")));
  const sibling=current("is","is-varmarlaug"),other=sibling.sections[0],old=structuredClone(other);
  applyNordicVisitorReview("is",sibling,other,{facility:structuredClone(sibling),section:old},t);
  assert.deepEqual(other.amenities.gym,old.amenities.gym);
  assert.equal(nordicReviewedArticles("is",sibling,t,true).some(p=>p.url===url),false);
  const h=fixture("mos-sport-centres-2026-12-31");
  applyNordicReviewedArticle(p,s,h,t);
  assert.equal(s.amenities.gym.source.checkedAt,t);
  const retained=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(p,s,h.replace("Wor\u00adld Class","Annað fyrirtæki"),t));
  assert.deepEqual(s,retained);
});

test("Nibe federation popup proves 25 metres and six physical lanes, not timed availability",()=>{
  const f=current("dk","dk-nibe-svoemmebad"),s=f.sections[0],before=structuredClone(s);
  const t="2026-12-31T02:14:00Z",url="https://svomning.dk/haller/haller_info.php?id=196";
  const page=nordicReviewedArticles("dk",f,t,true).find(p=>p.url===url);
  assert.ok(page);
  assert.equal(applyNordicVisitorReview("dk",f,s,{facility:structuredClone(f),section:before},t),true);
  assert.deepEqual(s.pools,[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:{url,checkedAt:"2026-12-31T02:13:00.000Z"}}]);
  assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.amenities,before.amenities);
  assert.deepEqual(s.sources.hours,before.sources.hours);
  const html=fixture("nibe-federation-2026-12-31");
  applyNordicReviewedArticle(page,s,html,t);
  assert.deepEqual(s.sources.poolMeasurements,{url,checkedAt:t});
  assert.equal(s.pools[0].lanesSource.checkedAt,t);
  const retained=structuredClone(s);
  for(const changed of [html.replace("6 baner","5 baner"),html.replace("25 m","50 m"),html.replace("Skovbrynet 33","Skovbrynet 35"),html.replace("6 baner","<span hidden>6 baner</span>")]){
    assert.throws(()=>applyNordicReviewedArticle(page,s,changed,t));
    assert.deepEqual(s,retained);
  }
  const different=structuredClone(f);different.sections[0].address="Skovbrynet 35, 9240 Nibe";
  assert.equal(nordicReviewedArticles("dk",different,t,true).some(p=>p.url===url),false);
});

test("seven additional federation records provide physical lane counts, separate from venue hours",()=>{
  const t="2026-12-31T02:16:00Z";
  for(const rule of danishFederationPoolReviews.filter(r=>!["dk-nibe-svoemmebad","dk-aeroe-svoemmehal","dk-solbjerg-svoemmehal"].includes(r.sectionId))){
    const f=current("dk",rule.sectionId),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("dk",f,t,true).find(p=>p.url===rule.url);
    assert.ok(page,rule.sectionId);
    applyNordicVisitorReview("dk",f,s,{facility:structuredClone(f),section:before},t);
    assert.deepEqual(s.pools,[{name:"25 m bassin",kind:"lap",length:25,lanes:rule.pools[0].lanes,lanesSource:{url:rule.url,checkedAt:rule.checkedAt}}]);
    for(const key of ["hours","exceptions","holidays","admission"])assert.deepEqual(s[key],before[key],rule.sectionId);
    const html=fixture("danish-federation-"+new URL(rule.url).searchParams.get("id")+"-2026-12-31");
    applyNordicReviewedArticle(page,s,html,t);
    assert.deepEqual(s.sources.poolMeasurements,{url:rule.url,checkedAt:t});
    const retained=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("Offentlig åbning: Ja","Offentlig åbning: Nej"),t));
    assert.deepEqual(s,retained);
    const conflicting=structuredClone(before);
    conflicting.pools=[{name:"25 m bassin",kind:"lap",length:25,lanes:8}];
    const other=structuredClone(f);other.sections[0]=conflicting;
    applyNordicVisitorReview("dk",other,conflicting,{facility:structuredClone(other),section:structuredClone(conflicting)},t);
    assert.equal(conflicting.pools[0].lanes,8);
  }
});

test("Ærø and Solbjerg physical dimensions do not overwrite current public access",()=>{
  const t="2026-12-31T02:20:00Z";
  for(const id of ["dk-aeroe-svoemmehal","dk-solbjerg-svoemmehal"]){
    const rule=danishFederationPoolReviews.find(r=>r.sectionId===id);
    const f=current("dk",id),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("dk",f,t,true).find(p=>p.url===rule.url);
    assert.ok(page);
    assert.equal(applyNordicPoolReview("dk",f,s,{facility:structuredClone(f),section:before},t),true);
    assert.deepEqual(s.pools,[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:{url:rule.url,checkedAt:rule.checkedAt}}]);
    for(const key of ["hours","exceptions","holidays","admission","address","reservationOnly"]) assert.deepEqual(s[key],before[key]);
    const html=fixture("danish-federation-"+new URL(rule.url).searchParams.get("id")+"-2026-12-31");
    assert.ok(html.includes("Offentlig åbning: Nej"));
    applyNordicReviewedArticle(page,s,html,t);
    assert.equal(s.pools[0].lanesSource.checkedAt,t);
    const retained=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("25 m","50 m"),t));
    assert.deepEqual(s,retained);
    const different=structuredClone(f);different.sections[0].address="Other street";
    assert.equal(nordicReviewedArticles("dk",different,t,true).some(p=>p.url===rule.url),false);
  }
});

test("Sandersvig seasonal leisure basin depth and hot tub do not create lap lengths or opening hours",()=>{
  const f=current("dk","dk-tropeland-ved-sandersvig-camping"),s=f.sections[0],before=structuredClone(s);
  const t="2026-12-31T02:20:00Z",url=s.website;
  const page=nordicReviewedArticles("dk",f,t,true).find(p=>p.url===url&&p.rules.some(r=>r.pools));
  assert.ok(page);
  applyNordicVisitorReview("dk",f,s,{facility:structuredClone(f),section:before},t);
  assert.deepEqual(s.pools,[{name:"Stort bassin",kind:"leisure",depth:[0,1.5]},{name:"Boblebad",kind:"leisure"}]);
  for(const key of ["hours","exceptions","holidays","admission","reservationOnly"])assert.deepEqual(s[key],before[key]);
  const html=fixture("sandersvig-pools-2026-12-31");
  applyNordicReviewedArticle(page,s,html,t);
  assert.deepEqual(s.sources.poolMeasurements,{url,checkedAt:t});
  const retained=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("0 til 1,5 meter","0 til 1,0 meter"),t));
  assert.deepEqual(s,retained);
});

test("Hornsyld operator lists three pool temperatures without replacing federation measurements",()=>{
  const f=current("dk","dk-hornsyld-idraetscenter"),s=f.sections[0],before=structuredClone(s);
  const t="2026-12-31T02:36:00Z",url=s.website;
  const page=nordicReviewedArticles("dk",f,t,true).find(p=>p.url===url&&p.rules.some(r=>r.pools));
  assert.ok(page);
  assert.equal(applyNordicPoolReview("dk",f,s,{facility:structuredClone(f),section:before},t),true);
  assert.deepEqual(s.pools.map(p=>[p.name,p.temperature]),[["25 m bassin",[27.5,27.5]],["Mellembassin",[31,31]],["Babybassin",[33,33]]]);
  assert.deepEqual(s.pools[0].lanesSource,before.pools[0].lanesSource);
  assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
  assert.deepEqual(s.hours,before.hours);
  const html=fixture("hornsyld-pools-dec31");
  applyNordicReviewedArticle(page,s,html,t);
  assert.equal(s.pools[2].temperatureSource.checkedAt,t);
  const retained=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("33<sup>0</sup>","34<sup>0</sup>"),t));
  assert.deepEqual(s,retained);
});
