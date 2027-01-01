import assert from "node:assert/strict";
import test from "node:test";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {matchesFinnishVisitorReview,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
const now="2027-01-01T02:45:00Z";
for(const id of ["fi-kylpyla-scandic-laajavuori","fi-kamp-spa","fi-konneveden-terapia-allas","fi-keravan-uimahalli","fi-kihnion-terapia-allas","fi-saaren-uimahalli","fi-mynamaen-uimahalli"]){
  test(id+": exact prior pool geometry gains only measured depth and retains independent temperatures",()=>{
    const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.geometryPrior);
    const section={id,name:review.name,website:review.website,environment:review.environment,address:review.address,reservationOnly:review.reservationOnly,
      amenities:{sauna:{available:true}},hours:[{kind:"swim"}],exceptions:[],
      pools:entry.geometryPrior.map(p=>({...p,temperature:[29,29],temperatureSource:{url:review.website,checkedAt:"2026-12-12T09:45:00.000Z"}})),
      sources:{poolMeasurements:structuredClone(entry.geometryPriorSource)},admission:[{title:"Independent ticket"}],notices:[],visit:{notes:["Independent scope"],links:[]}};
    const facility={id,municipalityCode:review.code,sections:[section]};const before=structuredClone(section);
    assert(matchesFinnishVisitorReview(review,facility,section));
    assert(!matchesFinnishVisitorReview(review,facility,{...section,reservationOnly:!review.reservationOnly}));
    assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T02:00:00Z"));assert.deepEqual(section,before);
    const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);assert(page);assert.deepEqual(page.keys,["dimensions"]);
    assert.throws(()=>applyFinnishVisitorPage(page,section,"<title>Different edition</title>",now));assert.deepEqual(section,before);
    const synthetic="<title>Exact spa geometry</title><article>Independent dimensions.</article>";
    const proof={...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}};
    applyFinnishVisitorPage(proof,section,synthetic,now);
    if(id==="fi-kamp-spa"){
      assert.equal(section.pools[0].depthMaximum,1.2);assert.equal(section.pools[0].depth,undefined);assert.equal(section.pools[0].length,10);
    }else if(id==="fi-konneveden-terapia-allas"){
      assert.equal(section.pools[0].length,6);assert.equal(section.pools[0].width,3.5);
      assert.equal(section.pools[0].depth,undefined);assert.equal(section.pools[0].depthMaximum,undefined);
    }else if(id==="fi-keravan-uimahalli"){
      assert.deepEqual(section.pools.map(p=>p.depth),[[2,2],undefined,[1.2,1.2],[0.9,0.9],[0.3,0.3],[1.1,1.1]]);
      assert.equal(section.pools[0].length,25);
    }else if(id==="fi-kihnion-terapia-allas"){
      assert.equal(section.pools[0].length,10);assert.deepEqual(section.pools[0].depth,[1,1.5]);
      assert.equal(section.pools[0].width,undefined);
    }else if(id==="fi-saaren-uimahalli"){
      assert.equal(section.pools[0].length,12.5);assert.deepEqual(section.pools[0].depth,[0.95,1.55]);assert.equal(section.pools[0].width,6);
    }else if(id==="fi-mynamaen-uimahalli"){
      assert.equal(section.pools[0].length,17);assert.deepEqual(section.pools[0].depth,[0.8,1.8]);assert.equal(section.pools[0].width,8);
    }else{
      assert.deepEqual(section.pools.map(p=>p.depth),[[1.4,1.4],[0.32,0.32],[0.8,1.3],[1.3,1.3],[1.5,1.5]]);
      assert(section.pools.every(p=>p.length===undefined));
    }
    assert.equal(section.poolCount,undefined);
    assert.deepEqual(section.pools.map(p=>p.temperatureSource),before.pools.map(p=>p.temperatureSource));
    assert.deepEqual(section.admission,before.admission);assert.deepEqual(section.hours,before.hours);assert.deepEqual(section.amenities,before.amenities);
    assert.deepEqual(section.sources.poolMeasurements,{url:entry.url,checkedAt:now});
    applyFinnishVisitorPage(proof,section,synthetic,"2027-01-01T02:46:00Z");assert.equal(section.sources.poolMeasurements.checkedAt,"2027-01-01T02:46:00Z");
    section.pools=structuredClone(before.pools);section.sources=structuredClone(before.sources);assert.deepEqual(section,before);
    section.pools[0].width=7;const preserved=structuredClone(section);applyFinnishVisitorPage(proof,section,synthetic,now);assert.deepEqual(section,preserved);
    section.pools=structuredClone(before.pools);section.pools.push({name:"Independent additional basin",kind:"leisure"});const additional=structuredClone(section);
    applyFinnishVisitorPage(proof,section,synthetic,now);assert.deepEqual(section,additional);
  });
}

for(const [id,lanes] of [["fi-haapaveden-uimahalli",4],["fi-someron-uimahalli-loiske",6]])test(id+": city directory proves lanes only on the exact main pool",()=>{
  const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.geometry);
  const section={id,name:review.name,website:review.website,environment:review.environment,address:review.address,
    amenities:{},hours:[],exceptions:[],pools:[
      {name:"Pääallas",kind:"lap",length:25,temperature:27,temperatureSource:{url:"https://api.lipas.fi/v1/sports-places/505796",checkedAt:"2026-12-07"}},
      {name:"Allas 2",length:8},{name:"Allas 3",length:7}],sources:{},visit:{notes:[],links:[]}};
  const facility={id,municipalityCode:review.code,sections:[section]},before=structuredClone(section);
  const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);assert.deepEqual(page.keys,["dimensions"]);
  const synthetic="<title>Haapaveden uimahalli</title><article>Independent lane count.</article>";
  const proof={...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}};
  applyFinnishVisitorPage(proof,section,synthetic,now);
  assert.equal(section.pools[0].lanes,lanes);assert.deepEqual(section.pools[0].lanesSource,{url:entry.url,checkedAt:now});
  assert.equal(section.sources.poolMeasurements,undefined);assert.equal(section.pools[0].depth,undefined);
  assert.deepEqual(section.pools.slice(1),before.pools.slice(1));assert.deepEqual(section.pools[0].temperatureSource,before.pools[0].temperatureSource);
  const own={...structuredClone(before),pools:[{...before.pools[0],lanes:lanes+1,lanesSource:{url:"https://example.test/technical",checkedAt:now}},...before.pools.slice(1)]};
  const ownBefore=structuredClone(own);applyFinnishVisitorPage(proof,own,synthetic,now);assert.deepEqual(own,ownBefore);
  const mismatch={...structuredClone(before),pools:[{...before.pools[0],length:50},...before.pools.slice(1)]};
  const mismatchBefore=structuredClone(mismatch);applyFinnishVisitorPage(proof,mismatch,synthetic,now);assert.deepEqual(mismatch,mismatchBefore);
});
