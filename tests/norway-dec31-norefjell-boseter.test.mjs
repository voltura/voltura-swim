import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { norwegianTariffRoute } from "../scripts/norwegian-reviewed-admission.mjs";
import { reviewedBoseterSection,isNorefjellBathPair,refreshNorefjellBoseter,verifyBoseterPages,boseterId } from "../scripts/norwegian-norefjell-boseter.mjs";
import { withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
const id="no-norefjell-velvaere-spa";
test("Bøseter is a separately priced pool section, never a second hotel or a change to the spa",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed),f=old.facilities.find(f=>f.id===id);
  f.sections.pop();
  // Retain the immutable historical identity check without treating the
  // specifically reviewed later public venues as a Bøseter regression.
  assert.equal(marketInventoryDigest({...old,facilities:withoutLaterNorwegianAdditions(old.facilities)}),
    "19d289598a6d30aa1af5a5f6b01f5bf32aa3cfe34658d76d7c7dbec5eaad0c79");
  const prior=structuredClone(f.sections[0]),total=old.facilities.length;
  assert.equal(addReviewedVenues(old,seed),true);
  assert.equal(old.facilities.length,total);
  assert.deepEqual(f.sections[0],prior);
  assert.deepEqual(f.sections[1],reviewedBoseterSection());
  assert.equal(isNorefjellBathPair(f),true);
  assert.equal(f.sections[1].reservationOnly,undefined);
  assert.deepEqual(f.sections[1].admission[0].prices,["Voksne 150 kr","Barn 75 kr","Håndkle 25 kr"]);
  assert.deepEqual(f.sections[1].pools,[{name:"Svømmebasseng",length:12.5,depth:[1.4,1.4]}]);
  assert.equal(f.sections[1].amenities.hotTub.available,true);
  assert.equal(f.sections[1].amenities.gym.available,true);
  assert.equal(f.sections[1].amenities.sauna.available,true);
  assert.equal(addReviewedVenues(old,seed),false);
  assert.equal(marketInventoryDigest(old),marketInventoryDigest(seed));
  const before=structuredClone(f);before.sections.pop();
  const after=new Date("2027-01-15T12:00:00Z");
  assert.deepEqual(norwegianTariffRoute(f,after),norwegianTariffRoute(before,after));
  const wrong=structuredClone(seed);wrong.facilities.find(f=>f.id===id).sections[1].address="Other street";
  const fresh=structuredClone(seed);fresh.facilities.find(f=>f.id===id).sections.pop();
  assert.equal(addReviewedVenues(fresh,wrong),false);
});
test("Bøseter refresh is scoped, bounded, and fails closed before touching either section",async()=>{
  const candidate=structuredClone(seed),facility=candidate.facilities.find(f=>f.id===id);
  const prior=structuredClone(facility),routes=[],logs=[];
  const args={candidate,reviewedSeed:seed,checkedAt:"2027-01-02T00:00:00Z",plan:(...r)=>routes.push(r),canStartSource:()=>true,sharedDownload:async()=>"<title>Unexpected</title><body>Changed</body>",report:x=>logs.push(x)};
  assert.equal(await refreshNorefjellBoseter(args),false);
  assert.deepEqual(routes.map(x=>x[0]),[boseterId,boseterId,boseterId]);
  assert.equal(await refreshNorefjellBoseter({...args,plan:undefined}),false);
  assert.equal(logs.length,1);
  assert.deepEqual(facility,prior);
  assert.throws(()=>verifyBoseterPages("<title>wrong</title><body>wrong</body>","<title>wrong</title><body>wrong</body>"),/evidence changed/);
  const future=[];
  await refreshNorefjellBoseter({...args,checkedAt:"2027-02-01T00:00:00Z",plan:(...r)=>future.push(r)});
  assert.deepEqual(future,[]);
  facility.sections[1].hours[0].week[0]=[];
  const changed=[];
  await refreshNorefjellBoseter({...args,plan:(...r)=>changed.push(r)});
  assert.deepEqual(changed,[]);
});
