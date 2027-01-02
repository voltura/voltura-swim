import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyStrynInventory138 as apply,strynInventory138 as r} from "../scripts/norwegian-stryn-inventory138.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {norwegianRegistryUrl,norwegianRegistryPins,registeredPoolProjection} from "../scripts/norwegian-registered-pools.mjs";
const origin=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:origin,section:origin.sections[0]},at="2027-01-02T07:30:00Z";
const main={name:"Treningsbasseng",kind:"lap",length:25},child={name:"Barnebasseng",kind:"leisure"};
function fixture(){const f=structuredClone(origin),s=f.sections[0];s.pools=[structuredClone(main)];s.sources.poolMeasurements={url:norwegianRegistryUrl,checkedAt:"2027-01-01T20:16:34.579Z"};return {f,s};}
test("Stryn exact public child basin and standalone hot tub absence preserve original main receipt",()=>{
 const {f,s}=fixture(),before=structuredClone(s);
 assert.equal(apply("no",f,s,entry,at),true);assert.deepEqual(s.pools,[main,child]);assert.equal(s.amenities.hotTub.available,false);
 assert.deepEqual({...s,pools:before.pools,amenities:before.amenities,visit:before.visit},before);assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);assert.ok(s.visit.links.some(l=>l.url===r.independent.url));assert.equal(apply("no",f,s,entry,at),false);
 for(const variant of ["wrong site","other measured","other receipt","early","expired"]){const {f,s}=fixture();let t=at;if(variant==="wrong site")s.location=[0,0];if(variant==="other measured")s.pools.push({name:"Other",length:5});if(variant==="other receipt")s.sources.poolMeasurements.url=r.website;if(variant==="early")t="2027-01-02T03:00:00Z";if(variant==="expired")t="2027-07-01T00:00:00Z";const before=structuredClone(s);assert.equal(apply("no",f,s,entry,t),false,variant);assert.deepEqual(s,before);}
 const independent=fixture();independent.s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};const old=structuredClone(independent.s.amenities.hotTub);
 assert.equal(apply("no",independent.f,independent.s,entry,at),true);assert.deepEqual(independent.s.amenities.hotTub,old);assert.deepEqual(independent.s.pools,[main,child]);
});
test("whole catalogue static projection and later native registry proof never remove child or stamp any child measurement",()=>{
 const c=structuredClone(seed),f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0];
 applyReviewedSections(c,seed,at,()=>{});validateMarketCatalogue("no",c,true);
 assert.deepEqual(s.pools,[main,child]);assert.equal(s.amenities.hotTub.available,false);
 const [id,name,municipality,owner,coordinates]=norwegianRegistryPins[1];
 const text=["Anleggsnummer",id,"Kommune",municipality,"Anleggskategori","Svømme- og stupeanlegg","Anleggstype","Trenings-/konkurransebasseng (inne)","Eier",owner,"Drifter",owner,"Mål","Lengde: 25 m","Bredde: 12 m","Tilskudd","Kartkoordinater",coordinates,"Status","Eksisterende"].join("\n");
 const data=new TextEncoder().encode(JSON.stringify([registeredPoolProjection(norwegianRegistryPins[1],name,text)]));
 const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===norwegianRegistryUrl);assert.ok(page);
 const before=structuredClone(s),later="2027-01-02T08:30:00Z";
 applyNordicReviewedArticle(page,s,data,later);
 assert.deepEqual(s.pools,[main,child]);assert.equal(s.sources.poolMeasurements.checkedAt,later);
 assert.deepEqual({...s,sources:{...s.sources,poolMeasurements:before.sources.poolMeasurements}},before);
 validateMarketCatalogue("no",c,true);
});
