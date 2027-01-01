import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";

const at="2027-01-01T08:36:00Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply=(f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);

test("Salo environmental-health advisory is dated, risk-group and shower-specific, not a pool closure",()=>{
  const id="fi-salon-uimahalli",url="https://tiedotteet.salo.fi/salon-uimahallin-peseytymistilojen-suihkuvesista-on-loytynyt-legionellabakteereja/";
  const f=get(id),s=f.sections[0],before=structuredClone(s);
  apply(f);
  const notice=s.notices.find(n=>n.url===url);
  assert.equal(notice.from,"2026-12-02");
  assert.equal(notice.ongoing,true);
  assert.equal(notice.to,undefined);
  assert.match(notice.text,/Riskiryhmiin kuuluvia kehotetaan välttämään uimahallin pesutilojen käyttöä/);
  assert.match(notice.text,/kunnes torjuntatoimien onnistuminen on varmistettu näytteenotolla/);
  assert.match(notice.text,/1.1.2027/);
  for(const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  const pages=finnishVisitorPages("fi",f,at,true),page=pages.find(p=>p.sectionId===id&&p.keys.includes("visitor")&&p.url===url);
  assert.ok(page);
  assert.ok(pages.some(p=>p.sectionId===id&&p.url==="https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/"));
  const retained=structuredClone(s.notices);
  assert.throws(()=>applyFinnishVisitorPage(page,s,"<html><head><title>Changed notice</title></head><body><main>New edition must be reviewed</main></body></html>",at),/changed/);
  assert.deepEqual(s.notices,retained);
  apply(f);
  assert.equal(s.notices.filter(n=>n.url===url).length,1);
  const wrong=get(id);wrong.sections[0].address="Wrong road";apply(wrong);
  assert.equal(wrong.sections[0].notices.some(n=>n.url===url),false);
  const old=get(id);apply(old,"2027-01-01T08:34:00Z");
  assert.equal(old.sections[0].notices.some(n=>n.url===url),false);
});

test("Salla tourism guide separates grocery kiosk, dining away and unconfirmed café",()=>{
  const id="fi-holiday-club-salla",url="https://www.visitsalla.fi/apuja-selviytymiseen-keskella-ei-mitaan/",time="2027-01-01T08:44:00Z";
  const f=get(id),s=f.sections[0],before=structuredClone(s);
  apply(f,time);
  assert.ok(s.visit.notes.some(n=>/ei tällä hetkellä ole omaa ravintolaa.*elintarvikekioski/.test(n)));
  assert.ok(s.visit.links.some(l=>l.url===url));
  assert.deepEqual(s.amenities.cafe,before.amenities.cafe);
  for(const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  const wrong=get(id);wrong.sections[0].address="Wrong road";apply(wrong,time);
  assert.equal(wrong.sections[0].visit.links.some(l=>l.url===url),false);
  assert.ok(finnishVisitorPages("fi",f,time,true).some(p=>p.sectionId===id&&p.url===url&&p.keys.includes("visitor")));
});

test("Lauritsala retires only the exact expired visit note and gives new limited programme dates",()=>{
  const id="fi-lauritsalan-uimahalli",url="https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli",time="2027-01-01T08:44:00Z",retired="12.12. lasten vesipeuhu klo 11–13 ennen yleisöuintia. Lastenallas on suljettu 15.12. kynttiläuinnin aikana. Naisten erillinen vuoro 13.12. klo 18–19.30, sisään klo 18–18.30.";
  const f=get(id),s=f.sections[0];s.visit.notes=[retired,"Independent retained note"];
  s.sources.visit={url,checkedAt:"2026-12-10T23:15:00.000Z"};const before=structuredClone(s);
  apply(f,time);
  assert.deepEqual(s.visit.notes,["Independent retained note"]);
  assert.deepEqual(s.sources.visit,before.sources.visit);
  const notice=s.notices.find(n=>n.url===url);
  assert.equal(notice.from,"2027-01-09");assert.equal(notice.to,"2027-04-03");
  assert.match(notice.text,/9.1., 6.2., 6.3. ja 3.4.2027 klo 11–13/);
  for(const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  const newer=get(id);newer.sections[0].visit.notes=[retired];newer.sections[0].sources.visit={url,checkedAt:"2027-01-01T08:43:00Z"};apply(newer,time);
  assert.ok(newer.sections[0].visit.notes.includes(retired));
  const late=get(id);apply(late,"2027-04-04T08:44:00Z");assert.equal(late.sections[0].notices.some(n=>n.url===url),false);
});
