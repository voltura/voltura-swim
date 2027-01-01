import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";

const at = "2027-01-01T08:14:00Z";
const get = id=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply = (f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);

test("Kupittaa city-confirmed facility has no sauna; no inferred future renovation",()=>{
  const id="fi-kupittaan-uimala",url="https://www.turku.fi/kupittaan-maauimala/kupittaan-maauimalan-altaat-tilat-ja-palvelut";
  const f=get(id),s=f.sections[0],before=structuredClone(s);
  apply(f);
  assert.equal(s.amenities.sauna.available,false);
  assert.equal(s.amenities.sauna.source.url,url);
  assert.match(s.amenities.sauna.guidance,/27.11.2024/);
  assert.match(s.amenities.sauna.guidance,/1.1.2027/);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.sectionId===id&&p.keys.includes("sauna")&&p.url===url));
  for (const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  const wrong=get(id);wrong.sections[0].address="Wrong road";apply(wrong);
  assert.notEqual(wrong.sections[0].amenities.sauna?.source?.url,url);
  const old=get(id);apply(old,"2027-01-01T08:12:00Z");
  assert.notEqual(old.sections[0].amenities.sauna?.source?.url,url);
  const revised=get(id);revised.sections[0].amenities.sauna={available:true,source:{url:"https://www.turku.fi/kupittaan-maauimala",checkedAt:"2027-01-01T08:14:00Z"}};apply(revised);
  assert.equal(revised.sections[0].amenities.sauna.available,true);
});

test("Katariina source restores only the undated indoor demolition advance notice",()=>{
  const id="fi-kotkan-uimala-katariina",url="https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/";
  const f=get(id),indoor=f.sections.find(s=>s.id===id),outdoor=f.sections.find(s=>s.id!==id);
  indoor.notices=[];
  const outside=structuredClone(outdoor.notices),before=structuredClone(indoor);
  apply(f);
  assert.equal(indoor.notices.length,1);
  assert.match(indoor.notices[0].text,/syyskuussa 2027/);
  assert.match(indoor.notices[0].text,/Tarkempi aikataulu/);
  assert.equal(indoor.notices[0].url,url);
  assert.equal(indoor.notices[0].ongoing,true);
  assert.equal(indoor.notices[0].to,undefined);
  assert.deepEqual(outdoor.notices,outside);
  for (const key of ["hours","schedules","closure","exceptions"]) assert.deepEqual(indoor[key],before[key]);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.sectionId===id&&p.keys.includes("visitor")&&p.url===url));
  apply(f);
  assert.equal(indoor.notices.length,1);
});

test("Teuva municipal programme and regional visitor directory confirm actual pool café",()=>{
  const id="fi-teuvan-uimahalli",url="https://teuva.fi/ohjatut-vesijumpat-ja-juoksut-syksy-2026/";
  // The actual collection restores the exact LIPAS venue URL (the seed
  // has an independent municipality URL). Match the live identity.
  const fromCollection=()=>{const f=get(id);f.sections[0].website="https://api.lipas.fi/v1/sports-places/505981";return f;};
  const f=fromCollection(),s=f.sections[0],before=structuredClone(s);
  apply(f,"2027-01-01T08:16:00Z");
  assert.equal(s.amenities.cafe.available,true);
  assert.equal(s.amenities.cafe.source.url,url);
  assert.match(s.amenities.cafe.guidance,/Tarkista kahvion aukiolo/);
  assert.ok(finnishVisitorPages("fi",f,"2027-01-01T08:16:00Z",true).some(p=>p.sectionId===id&&p.keys.includes("cafe")&&p.url===url));
  for (const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  const wrong=fromCollection();wrong.sections[0].address="Wrong road";apply(wrong,"2027-01-01T08:16:00Z");
  assert.notEqual(wrong.sections[0].amenities.cafe?.source?.url,url);
  const old=fromCollection();apply(old);
  assert.notEqual(old.sections[0].amenities.cafe?.source?.url,url);
  const unrelated=fromCollection();unrelated.sections[0].website="https://api.lipas.fi/v1/sports-places/505982";apply(unrelated,"2027-01-01T08:16:00Z");
  assert.notEqual(unrelated.sections[0].amenities.cafe?.source?.url,url);
});

test("Kuortane Uintikeskus private training gym is not falsely public",()=>{
  const id="fi-kuortaneen-uintikeskus-oy",url="https://www.kuortane.com/liikuntatilat.html",time="2027-01-01T08:20:00Z";
  const f=get(id),s=f.sections[0],before=structuredClone(s);
  apply(f,time);
  assert.equal(s.amenities.gym.available,false);
  assert.equal(s.amenities.gym.source.url,url);
  assert.match(s.amenities.gym.guidance,/rajattu valmennuskeskuksen käyttöön/);
  assert.match(s.amenities.gym.guidance,/erillisessä Kuortanehallissa/);
  assert.ok(finnishVisitorPages("fi",f,time,true).some(p=>p.sectionId===id&&p.keys.includes("gym")&&p.url===url));
  for (const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  const wrong=get(id);wrong.sections[0].address="Wrong road";apply(wrong,time);
  assert.notEqual(wrong.sections[0].amenities.gym?.source?.url,url);
  const old=get(id);apply(old);
  assert.notEqual(old.sections[0].amenities.gym?.source?.url,url);
});

test("Loiske warning is limited to the separate closed hotel, never the municipal pool",()=>{
  const id="fi-loiske-ahtari",url="https://www.ahtari.fi/index.php/ajankohtaista/1381-aehtaerin-kaupungin-ja-hotelli-mesikaemmenen-konkurssipesaen-tiedote",time="2027-01-01T08:23:00Z";
  const f=get(id),s=f.sections[0],before=structuredClone(s);
  apply(f,time);
  const notice=s.notices.find(n=>n.url===url);
  assert.match(notice.text,/Hotelli Mesikämmen on suljettu/);
  assert.match(notice.text,/Loiske on erillinen kaupungin uimahalli/);
  assert.ok(finnishVisitorPages("fi",f,time,true).some(p=>p.sectionId===id&&p.keys.includes("visitor")&&p.url===url));
  for (const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  for(const key of ["gym","cafe"]) assert.deepEqual(s.amenities[key],before.amenities[key]);
});

test("Lappeenranta spring restrictions are dated weekly facility-specific guidance",()=>{
  const id="fi-lappeenrannan-uimahalli",url="https://www.lappeenranta.fi/fi/palvelupaikat/lappeenrannan-uimahalli",time="2027-01-01T08:28:00Z";
  const f=get(id),s=f.sections[0],before=structuredClone(s);
  apply(f,time);
  const notice=s.notices.find(n=>n.url===url);
  assert.equal(notice.from,"2027-01-11");
  assert.equal(notice.to,"2027-05-02");
  assert.match(notice.text,/vesijumppanäyttö ei ole käytössä ma 10.30–11.10/);
  assert.match(notice.text,/Hyppyallas ei ole käytössä ma 16.45–17.17/);
  assert.match(notice.text,/Kuntosali on varattu ryhmille ma 9–10 ja 12–14/);
  assert.ok(finnishVisitorPages("fi",f,time,true).some(p=>p.sectionId===id&&p.keys.includes("visitor")&&p.url===url));
  for (const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  for(const key of ["gym","divingTower","classes"]) assert.deepEqual(s.amenities[key],before.amenities[key]);
  const late=get(id);apply(late,"2027-05-03T08:28:00Z");
  assert.equal(late.sections[0].notices.some(n=>n.url===url),false);
});
