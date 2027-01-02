import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const expected = [["brahogsbadet","divingTower",false],["brahogsbadet","hotTub",false],["brahogsbadet","cafe",true],["arena-oskarshamn-simhall","divingTower",false]];
const url = "https://brahogsbadet.staffanstorp.se/om-brahogsbadet/inomhusbadet/";
const fixture = '<head><title>Inomhusbadet - Bråhögsbadet</title><link rel="canonical" href="'+url+'"></head><main><h1>Inomhusbadet</h1><h2>Fakta om inomhusbadet</h2><div><div class="c-accordion"><div class="c-accordion__section" id="row"><a class="c-accordion__button" aria-controls="panel" aria-expanded="false" js-expand-button href="#row">Simhall och äventyrsbassäng</a><div class="c-accordion__content" id="panel" aria-hidden="true"><p>Shallow pool</p><p style="display:none">Hidden bogus tower</p></div></div></div></div><p hidden>Hidden unrelated content</p></main>';
test("Only unique visible button discloses Bråhögsbadet indoor inventory",()=>{
 const a=swedishAmenityArticle(fixture,url);
 assert.ok(a.text.includes("Shallow pool"));assert.ok(!a.text.includes("Hidden bogus tower"));assert.ok(!a.text.includes("Hidden unrelated content"));
 for(const bad of [fixture.replace('id="panel"','id="wrong"'),fixture.replace('href="#row"','href="#other"'),fixture.replace('aria-expanded="false"','aria-expanded="true"'),fixture.replace('id="panel"','id="panel" hidden'),fixture.replace('<a class=','<a hidden class='),fixture.replace('<p hidden>Hidden unrelated content','<p id="panel" hidden>Hidden unrelated content'),fixture.replace('Fakta om inomhusbadet','Facts elsewhere')])assert.throws(()=>swedishAmenityArticle(bad,url),/Unverified Bråhögsbadet indoor pool inventory/);
});
for (const [id,key,available] of expected) test("Exact documented "+id+":"+key, async () => {
 const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key===key);
 assert.ok(r);assert.equal(r.available,available);
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:["Current independent note."],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool",environment:"outdoor"};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn(),now="2027-01-02T13:30:00Z";
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[key].available,available);assert.equal(s.amenities[key].validTo,"2027-06-30");
 delete s.amenities[key];assert.deepEqual(f,prior);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-07-01T13:30:00Z","2027-07-01");assert.deepEqual(f,prior);
 const independent={available:!available,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
});
