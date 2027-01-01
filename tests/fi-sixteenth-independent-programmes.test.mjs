import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";
import { refreshNordicSwimOrganisers, swimOrganiserPages } from "../scripts/swim-organisers.mjs";

const at = "2027-01-01T06:40:00Z";
const getFacility = id=>structuredClone(seed.facilities.find(f=>f.id===id));
const assertPreserved=(s,before)=>{
  for(const key of ["pools","admission","hours","schedules","notices","exceptions"])assert.deepEqual(s[key],before[key]);
};

test("Kaihu's exact 2027 sauna-yoga classes have their own dated scope, not altered public sauna hours",()=>{
  const f=getFacility("fi-saunaravintola-kaihu-mikkeli"),s=f.sections[0],before=structuredClone(s);
  applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
  assert.equal(s.amenities.classes.available,true);
  assert.equal(s.amenities.classes.validTo,"2027-05-29");
  assert.match(s.amenities.classes.guidance,/30\.1\., 27\.2\., 27\.3\., 24\.4\. ja 29\.5\.2027/);
  assertPreserved(s,before);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("classes")&&p.url.includes("saunajooga-kaihulla")));
  assert.ok(!finnishVisitorPages("fi",f,"2027-05-30T06:40:00Z",true).some(p=>p.url.includes("saunajooga-kaihulla")));
  const wrong=getFacility(f.id);wrong.sections[0].address="Wrong street";
  applyFinnishVisitorFacts({market:"fi",facilities:[wrong]},at);
  assert.notEqual(wrong.sections[0].amenities.classes?.available,true);
});

test("Lehtimäki paid nonmember group does not restore public swimming or overwrite admission",()=>{
  const f=getFacility("fi-lehtimaen-opiston-uimahalli"),s=f.sections[0];
  // The actual reviewed production section allows separately arranged visits only.
  s.reservationOnly=true;
  applyFinnishVisitorFacts({market:"fi",facilities:[f]},"2027-01-01T06:24:00Z");
  const before=structuredClone(s);
  applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
  assert.equal(s.amenities.classes.available,true);
  assert.equal(s.amenities.classes.validTo,"2027-04-06");
  assert.match(s.amenities.classes.guidance,/ei-jäsenille 8 €/);
  assert.equal(s.reservationOnly,true);
  assertPreserved(s,before);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("classes")&&p.url.includes("hengitysyhdistys.fi/jarviseutu")));
  assert.ok(!finnishVisitorPages("fi",f,"2027-04-07T06:40:00Z",true).some(p=>p.url.includes("hengitysyhdistys.fi/jarviseutu")));
  const wrong=getFacility(f.id);wrong.sections[0].reservationOnly=false;
  applyFinnishVisitorFacts({market:"fi",facilities:[wrong]},at);
  assert.notEqual(wrong.sections[0].amenities.classes?.available,true);
});

test("Lainesauna future unconfirmed programme remains unknown",()=>{
 const f=getFacility("fi-lainesauna"),s=f.sections[0],prior=structuredClone(s.amenities.classes);
 s.sources.address={url:"https://www.lainesauna.fi/yleinen-sauna/",checkedAt:"2026-12-30T04:24:10.590Z"};
 applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
 assert.deepEqual(s.amenities.classes,prior);
 assert.ok(!finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("classes")&&p.url.includes("lainesauna.johku.com")));
});

test("Harjavalta's course confirms sauna for participants; shared source preserves baby-swim proof and separate admission",async()=>{
  const f=getFacility("fi-harjavallan-uimahalli"),s=f.sections[0],before=structuredClone(s);
  const candidate={market:"fi",facilities:[f]},reviewedSeed=structuredClone(candidate);
  const args={candidate,reviewedSeed,canStartSource:()=>false,sharedDownload:()=>assert.fail("unexpected request"),report:()=>{}};
  await refreshNordicSwimOrganisers({...args,checkedAt:at});
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.sauna.validTo,"2027-03-13");
  assert.equal(s.amenities.babysim.available,true);
  assert.equal(s.amenities.sauna.source.url,s.amenities.babysim.source.url);
  assert.match(s.amenities.sauna.guidance,/all[a-z]+ajan jälkeen/);
  assertPreserved(s,before);
  assert.ok(swimOrganiserPages(f,s,at).some(p=>p.url===s.amenities.sauna.source.url));
  await refreshNordicSwimOrganisers({...args,checkedAt:"2027-03-14T06:40:00Z"});
  assert.deepEqual(s.amenities.sauna,{available:null});
});

test("Rautalampi adopted season dates supplement but never replace exact daily programme",()=>{
  const f=getFacility("fi-rautalammin-uimahalli"),s=f.sections[0];
  s.website="https://api.lipas.fi/v1/sports-places/508202";
  const before=structuredClone(s);
  applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
  const notice=s.notices.find(n=>n.url.includes("rautalampi.cloudnc.fi"));
  assert.equal(notice.from,"2027-05-15");
  assert.equal(notice.to,"2027-08-31");
  assert.match(notice.text,/14\.5\.2027.*1\.9\.2027–12\.5\.2028/);
  for(const key of ["pools","admission","hours","schedules","closure","exceptions"])assert.deepEqual(s[key],before[key]);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("visitor")&&p.url===notice.url));
});
