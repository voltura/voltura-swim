import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals,winterSaunaRenewal} from "../scripts/fi-winter-sauna-renewals.mjs";
const now=new Date("2026-12-31T15:40:00Z");
const doc="<title>Public sauna</title><article>Reviewed operating programme</article>";
const proof=saunaDocument(doc).digest;
// Minimal synthetic old programme shapes (no downloaded source fixtures).
function oldFacility(review,hours,exceptions,booking=false){
  const source={url:review.url,checkedAt:"2026-12-13T12:11:00Z"};
  const old={id:review.id,name:review.name,website:review.url,environment:review.environment,hours,exceptions,sources:{hours:source},reservationOnly:booking};
  return {id:review.id,municipalityCode:review.code,sections:[old]};
}
test("BASE recovers exact legacy holiday entry claims, retaining booking and age gates",()=>{
  const review=saunaReviews.find(r=>r.id==="fi-base-eat-heat-kuusamo"),r=saunaHours({...review,proof});
  const source={url:r.url,checkedAt:now.toISOString()},result=r.parse(doc,source,r.id);
  const oldSeed=oldFacility(review,[],["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"].map(from=>({from,to:from,kind:"entry",intervals:[{start:720,end:1320}]}))),old=oldSeed.sections[0];
  assert.ok(review.additionalPrior.includes(saunaTimetableKey(old)));
  assert.equal(r.matches(oldSeed,old),true);
  assert.equal(r.ownsPrevious(old,result,now),true);
  const live={...result,exceptions:[...result.exceptions,...["2026-12-31","2027-01-01","2027-01-06"].map(from=>({from,to:from,kind:"entry",intervals:[{start:720,end:1320}]}))],
    sources:{hours:source},reservationOnly:true};
  assert.ok(review.currentPrior.includes(saunaTimetableKey(live)));
  assert.equal(r.ownsPrevious(live,result,now),true);
  assert.ok(result.hours[1].week.every(day=>day===null));
  assert.ok(result.exceptions.every(e=>e.unconfirmed===true));
  assert.ok(result.hours[0].week.every(day=>day.length===2&&day.every(i=>i.restricted&&i.publicBookable)));
  live.exceptions.at(-1).intervals[0].end=1310;
  assert.equal(r.ownsPrevious(live,result,now),false);
  assert.throws(()=>r.parse(doc.replace("Reviewed","Changed"),source,r.id));
});
test("Kulttuurisauna refreshes the exact published extra entry-unknown rows without weakening admission",()=>{
  const review=saunaRenewals.find(r=>r.id==="fi-kulttuurisauna-helsinki"),r=winterSaunaRenewal({...review,proof});
  const source={url:r.url,checkedAt:now.toISOString()},result=r.parse(doc,source,r.id);
  const oldSource={url:r.url,checkedAt:"2026-12-12T01:31:13Z"};
  const morning=[{start:480,end:690}],evening=[{start:960,end:1200}];
  const oldSeed=oldFacility(review,[{kind:"entry",label:"Aamuvuoro (ilman ajanvarausta)",week:[[],[],[],[],morning,morning,morning],validFrom:"2026-12-11",validTo:"2027-02-28",
    notes:["Viimeinen sisäänotto 10:30. Aamuvuorot ilman ajanvarausta.","Kauden päättymistä ei ole julkaistu — tarkista helmikuussa."],source:oldSource},
    {kind:"entry",label:"Iltavuoro (ennakkovaraus)",week:[[],[],evening,evening,evening,evening,evening],validFrom:"2026-12-11",validTo:"2027-02-28",
      notes:["Viimeinen sisäänotto 18:45. Saunominen ennakkovarauksella; saunavuoro 90 min.","Perjantai-iltaisin hiljainen saunavuoro. Ei ryhmiä (yli 2 hlö = ryhmä).","Kauden päättymistä ei ole julkaistu — tarkista helmikuussa."],source:oldSource}],
    [{from:"2026-12-24",to:"2026-12-24",kind:"entry",unconfirmed:true},{kind:"entry",from:"2026-12-25",to:"2026-12-25",intervals:[]},
    {from:"2026-12-26",to:"2026-12-26",kind:"entry",unconfirmed:true},{kind:"entry",from:"2026-12-30",to:"2026-12-31",intervals:[]},
    {from:"2027-01-01",to:"2027-01-01",kind:"entry",unconfirmed:true},{from:"2027-01-06",to:"2027-01-06",kind:"entry",unconfirmed:true}]),old=oldSeed.sections[0];
  assert.ok(review.additionalPrior.includes(saunaTimetableKey(old)));
  assert.equal(r.matches(oldSeed,old),true);
  assert.equal(r.ownsPrevious(old,result,now),true);
  const live={...result,exceptions:[...result.exceptions,...["2027-01-01","2027-01-06"].map(from=>({from,to:from,kind:"entry",unconfirmed:true}))],sources:{hours:source}};
  assert.ok(review.currentPrior.includes(saunaTimetableKey(live)));
  assert.equal(r.ownsPrevious(live,result,now),true);
  const current=r.parse(doc,{...source,checkedAt:"2027-01-02T05:30:00Z"},r.id);
  assert.equal(current.exceptions.filter(e=>e.kind==="entry"&&e.from==="2027-01-06"&&e.unconfirmed).length,1);
  assert.equal(result.exceptions.filter(e=>e.kind==="entry"&&e.from==="2027-01-06").length,0);
  assert.equal(result.hours[0].validTo,"2027-01-12");
  assert.equal(result.hours[2].validFrom,"2027-01-13");
  assert.equal(result.hours[3].week[2][1].end,1065);
  live.exceptions.at(-1).unconfirmed=false;
  live.exceptions.at(-1).intervals=[];
  assert.equal(r.ownsPrevious(live,result,now),false);
});
test("Mansikkakari conditional public sessions never promise the private-booking calendar is clear",()=>{
  const review=saunaReviews.find(r=>r.id==="fi-mansikkakari-taivassalo"),r=saunaHours({...review,proof});
  const source={url:r.url,checkedAt:now.toISOString()},result=r.parse(doc,source,r.id);
  const oldSource={url:r.url,checkedAt:"2026-12-13T12:11:00Z"};
  const oldSeed=oldFacility(review,[{kind:"swim",label:"Kunnan vapaa avantouintivuoro (sauna + avanto, ehdollinen)",week:[[],[{start:1020,end:1260}],[],[],[{start:1020,end:1260}],[],[]],
    notes:["Talviuintikausi 1.11.–30.4. Kunnan vapaa avantouintivuoro tiistaisin klo 17–21, ellei leirikeskusta tai saunaa ole varattu ma–ke, ja perjantaisin klo 17–21, mikäli leirikeskusta tai saunaa ei ole varattu pe–su. Vuoro ei ole taattu — tarkista varaustilanne kunnan verkkokaupasta ennen lähtöä. Pyhäpäivien (25.12., 1.1.) vuoroja ei ole vahvistettu."],source:oldSource,validFrom:"2026-11-01",validTo:"2027-04-30"}],
    ["2026-12-25","2027-01-01"].map(from=>({from,to:from,kind:"swim",unconfirmed:true}))),old=oldSeed.sections[0];
  assert.equal(review.prior,saunaTimetableKey(old));
  assert.equal(r.matches(oldSeed,old),true);
  assert.equal(r.ownsPrevious(old,result,now),true);
  assert.equal(result.hours[0].validTo,"2027-04-30");
  for(const [day,rows] of result.hours[0].week.entries()){
    if([1,4].includes(day))assert.deepEqual(rows,[{start:1020,end:1260,restricted:true,note:"Yleisövuoro vain, jos yksityisiä varauksia ei ole"}]);
    else assert.deepEqual(rows,[]);
  }
  assert.ok(result.hours[1].week.every(day=>day===null));
  assert.ok(result.exceptions.some(e=>e.from==="2027-01-01"&&e.unconfirmed===true));
});
