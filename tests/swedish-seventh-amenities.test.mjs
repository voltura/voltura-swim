import assert from "node:assert/strict";
import test from "node:test";
import { swedishAmenityArticle } from "../scripts/swedish-amenity-article.mjs";
import { reviewedFilterArticles } from "../scripts/reviewed-filter-articles.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";

const fields = {
  "hallens-badhus":["gym", "classes"],
  "morsils-badhus":["gym"],
  "anderstorps-simhall":["cafe"],
  "falkenberg-strandbad":["gym", "classes"],
  "strand-hotel-visby-relax":["gym"],
  "skultunabadet":["gym"],
  "asele-simhall":["classes"],
  "dorotea-simhall":["classes"],
  "drottninghogsbadet":["gym"],
  "ersbodabadet":["gym"],
  "himmelstalundsbadet":["classes"],
  "karra-simhall":["cafe"],
  "kvarnbadet":["classes"],
  "malmabadet":["gym"],
  "mellanselsbadet":["classes"],
  "parydsbadet":["classes"],
  "saffle-simhall":["gym"],
  "steam-hotel-voltage-lounge":["classes"],
  "ugglebadet-utomhus":["gym"],
  "vilhelmina-simhall":["gym"],
  "elements-spa-stockholm":["classes"],
  "elements-spa-umea":["classes"],
  "skonhetsfabriken-the-treat":["classes"],
  "bjornbadet":["gym"],
  "hallstaberget-spa":["classes"],
};
const rules = Object.entries(fields).flatMap(([section,keys])=>keys.map(key=>{
  const matching=swedishAmenityReviews.filter(r=>r.sectionId===section&&r.key===key);
  assert.equal(matching.length,1,section+"/"+key);
  return matching[0];
}));
const ignore = async()=>false;
const noRead = async()=>assert.fail("no network in deterministic test");
const makeVenue = r=>{
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const section={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
  const sibling={...structuredClone(section),id:r.sectionId+"-sibling"};
  return [{id:r.facilityId,name,operator,municipalityCode,sections:[section,sibling]},section,sibling];
};

test("seasonal and booked activity evidence applies only to exact site and does not infer general access",async()=>{
  const {refreshSweden,pages}=reviewedFilterArticles(rules,html=>html,"swedishAmenities");
  for(const rows of Map.groupBy(rules,r=>r.sectionId).values()){
    const [f,s,sibling]=makeVenue(rows[0]);
    const now=new Date(Math.max(...rows.map(r=>Date.parse(r.checkedAt)))+1000).toISOString();
    await refreshSweden([f],new Map(),noRead,ignore,now,now.slice(0,10));
    for(const r of rows){
      assert.deepEqual(s.amenities[r.key],{available:true,source:{url:r.url,checkedAt:r.checkedAt},...(r.validTo&&{validTo:r.validTo}),guidance:r.guidance});
      assert.ok(pages(f,s,now.slice(0,10)).some(x=>x.url===r.url&&x.keys.includes(r.key)));
      assert.ok(!pages(f,{...s,address:s.address+" other venue"},now.slice(0,10)).some(x=>x.keys.includes(r.key)));
      assert.ok(!pages(f,{...s,environment:s.environment==="outdoor"?"indoor":"outdoor"},now.slice(0,10)).some(x=>x.keys.includes(r.key)));
      assert.ok(r.guidance.length>15);
    }
    assert.deepEqual(sibling.amenities,{});
    assert.equal(s.amenities.accessible,undefined);
    if (!rows.some(r=>r.key==="babysim")) assert.equal(s.amenities.babysim,undefined);
    const previous={available:false,source:{url:"https://other.example/independent",checkedAt:now}};
    s.amenities[rows[0].key]=previous;
    await refreshSweden([f],new Map(),noRead,ignore,now,now.slice(0,10));
    assert.deepEqual(s.amenities[rows[0].key],previous);
  }
});

test("two named municipal duplicate title pages require exact title pair and canonical URL", () => {
  for (const [id, titles] of [["dorotea-simhall", ["Gruppträningar | Dorotea Kommun", "Gruppträningar"]],
    ["asele-simhall", ["Schema uthyrningar simhall, sporthall, gym. | Åsele Kommun", "Schema uthyrningar simhall, sporthall, gym."]]]) {
    const row=rules.find(r=>r.sectionId===id);
    const html=(first=titles[0], second=titles[1], url=row.url)=>'<html><head><title>'+first+'</title><title>'+second+'</title><link rel="canonical" href="'+url+'"></head><body><main><h1>'+titles[1]+'</h1><p>'+row.proof+'</p></main></body></html>';
    assert.ok(swedishAmenityArticle(html(),row.url).text.includes(row.proof));
    assert.throws(()=>swedishAmenityArticle(html("Wrong title"),row.url));
    assert.throws(()=>swedishAmenityArticle(html(titles[0],"Wrong title"),row.url));
    assert.throws(()=>swedishAmenityArticle(html(titles[0],titles[1],"https://example.com/other"),row.url));
    assert.throws(()=>swedishAmenityArticle(html(),row.url+"other"));
  }
});
test("the dated Umeå yoga and spa course expires after the last published session",async()=>{
  const row=rules.find(r=>r.sectionId==="elements-spa-umea");
  assert.equal(row.validTo,"2027-04-04");
  const {refreshSweden}=reviewedFilterArticles([row],html=>html,"swedishAmenities");
  const [f,s]=makeVenue(row);
  await refreshSweden([f],new Map(),noRead,ignore,row.checkedAt,row.checkedAt.slice(0,10));
  assert.equal(s.amenities.classes.available,true);
  await refreshSweden([f],new Map(),noRead,ignore,"2027-04-05T12:00:00Z","2027-04-05");
  assert.equal(s.amenities.classes.available,null);
});

// The only exact named swimming sites in the Åre article are the expired
// 2026 programme. Varberg's summer campaign specifies one past date
// window and does not establish a recurring 2027 programme.
test("expired or unconfirmed summer classes do not become current facility filters",()=>{
  for(const id of ["varbergs-kusthotell-spa","morsils-badhus"])
    assert.ok(!swedishAmenityReviews.some(r=>r.sectionId===id&&r.key==="classes"&&r.checkedAt>="2027-01-01T02:35:00Z"));
  const jarpen=swedishAmenityReviews.filter(r=>r.sectionId==="jarpens-badhus"&&r.key==="classes"&&r.checkedAt>="2027-01-01T02:35:00Z");
  // A separately verified standing municipal summer programme now names
  // Järpen, not confirmed 2027 dates, fees, enrolment or open aqua training.
  assert.ok(!jarpen.some(r=>r.checkedAt<"2027-01-01T15:58:42.895Z"));
  assert.equal(jarpen.length,1);
  assert.equal(jarpen[0].checkedAt,"2027-01-01T15:58:42.895Z");
  assert.equal(jarpen[0].url,"https://are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/simskola");
  assert.equal(jarpen[0].proof,"Platser och tider Järpen – Järpens badhus");
  assert.equal(jarpen[0].validTo,"2027-05-31");
  assert.equal(jarpen[0].available,true);
  assert.match(jarpen[0].guidance,/2027 års kursdatum, avgifter, åldersgränser och platstillgång är ännu inte bekräftade/u);
  assert.match(jarpen[0].guidance,/ingen öppen anmälan/u);
});
