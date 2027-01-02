import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyAskoyTerapibad130} from "../scripts/norwegian-askoy-terapibad130.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-askoy-terapibad",at="2027-01-02T03:30:00Z";
const row=seed.facilities.find(f=>f.id===id);
const reviewed={facility:row,section:row.sections[0]};
function run(f,date=at,entry=reviewed){
 return applyAskoyTerapibad130("no",f,f.sections[0],entry,date);
}
test("exact newly added therapy bath: fixed tower unavailable, infant course dates only",()=>{
 const f=structuredClone(row),s=f.sections[0],prior=structuredClone(s);
 assert.equal(run(f),true);
 assert.equal(s.amenities.divingTower.available,false);
 assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
 assert.equal(s.amenities.babysim.available,null);
 assert.match(s.visit.notes.join(" "),/én time fra man kommer i bassenget/u);assert.match(s.visit.notes.join(" "),/fylt 12 år og svømmedyktig/u);
 assert.equal(s.schedules[0].validFrom,"2027-01-06");
 assert.equal(s.schedules[0].validTo,"2027-02-24");
 assert.equal(run(f),false);
 assert.deepEqual(s.pools,prior.pools);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.hours,prior.hours);
 for(const key of Object.keys(prior.amenities).filter(x=>x!=="divingTower"))assert.deepEqual(s.amenities[key],prior.amenities[key]);
 assert.equal(run(f,"2027-01-05T22:59:59Z"),false);
 assert.equal(run(f,"2027-01-05T23:00:00Z"),true);
 assert.equal(s.amenities.babysim.available,true);assert.equal(s.amenities.babysim.validTo,"2027-02-24");
 validateMarketCatalogue("no",{...seed,cardThumbnails:undefined,facilities:[f]});
});
test("no cross-site/changed construction, independent contrary source, future expiry",()=>{
 const f=structuredClone(row);f.sections[0].address="Other";assert.equal(run(f),false);
 const g=structuredClone(row);g.sections[0].pools[0].width=8;assert.equal(run(g),false);
 const h=structuredClone(row);h.sections[0].amenities.divingTower={available:true,source:{url:h.sections[0].website,checkedAt:at}};
 assert.equal(run(h),true);assert.equal(h.sections[0].amenities.divingTower.available,true);
 const j=structuredClone(row);assert.equal(run(j,"2027-07-01T00:00:00Z"),false);assert.equal(j.sections[0].amenities.divingTower.available,null);
 const k=structuredClone(row);assert.equal(run(k,"2027-02-25T00:00:00Z"),true);assert.equal(k.sections[0].amenities.babysim.available,null);
});
test("real reviewed catalogue overlay reaches existing published and new seed rows",()=>{
 const current=structuredClone(seed),before=structuredClone(current.facilities.find(f=>f.id===id));
 applyReviewedSections(current,seed,at,()=>{});
 const found=current.facilities.find(f=>f.id===id);assert.equal(found.sections[0].amenities.divingTower.available,false);
 assert.deepEqual(found.sections[0].pools,before.sections[0].pools);assert.deepEqual(found.sections[0].admission,before.sections[0].admission);
 validateMarketCatalogue("no",current,true);
});
