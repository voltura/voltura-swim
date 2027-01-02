import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyGarnesLocation} from "../scripts/norwegian-reviewed-location.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const get=()=>structuredClone(seed.facilities.find(f=>f.id==="no-garnes")),entry=f=>({facility:f,section:f.sections[0]});
const at="2027-01-02T03:01:00Z",point=[60.44588940081247,5.465044591283907];
const proof={url:"https://ws.geonorge.no/adresser/v1/sok?sok=Garnesst%C3%B8len%2063&kommunenummer=4601&treffPerSide=10",checkedAt:"2027-01-02T02:57:38.179Z"};
const note="Kartnålen viser den offisielle besøksadressen Garnesstølen 63 ved Garnes ungdomsskule, ikke en kontrollmålt inngang til svømmehallen.";
test("Garnes corrects only the stale civic address point, keeping the venue and all other data",()=>{
 const f=get(),s=f.sections[0],r=entry(get());
 assert.equal(applyGarnesLocation(f,s,r,"2027-01-02T02:57:38.178Z"),false);
 for(const edit of [x=>x.operator="Other",x=>x.sections[0].address="Other",x=>x.sections[0].location=[60.441113,5.461128],x=>x.sections[0].sources.location=proof]){
   const other=get();edit(other);assert.equal(applyGarnesLocation(other,other.sections[0],r,at),false);
 }
 const expected=get();expected.sections[0].location=point;expected.sections[0].sources.location=proof;expected.sections[0].visit.notes.push(note);
 assert.equal(applyGarnesLocation(f,s,r,at),true);assert.deepEqual(f,expected);assert.equal(applyGarnesLocation(f,s,r,at),false);
});
test("Reviewed publisher retains exact Garnes location correction with original bathing data",()=>{
 const candidate={...seed,facilities:[get()]},reference={...seed,facilities:[get()]};
 assert.ok(applyReviewedSections(candidate,reference,at));
 const s=candidate.facilities[0].sections[0];assert.deepEqual(s.location,point);assert.deepEqual(s.sources.location,proof);assert.ok(s.visit.notes.includes(note));
 const full=structuredClone(seed);full.facilities=full.facilities.map(f=>f.id==="no-garnes"?candidate.facilities[0]:f);validateMarketCatalogue("no",full,true);
});
