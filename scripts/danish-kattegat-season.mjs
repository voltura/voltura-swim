import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const id="dk-kattegat-strand-camping-pool",site="https://kattegatstrandcamping.dk/dagsbesoeg/",url="https://kattegatstrandcamping.dk/om-campingpladsen/swimmingpool/";
const checkedAt="2026-12-31T12:04:58.099Z",through="2027-09-04",local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const pin=["Kattegat Strand Camping Pool","Kattegat Strand Camping","846","Kattegat Strand Camping Pool","Dokkedalvej 100, 9560 Hadsund","outdoor",false];
export const kattegatSeasonClosure={from:"2026-12-31",to:"2027-05-05",url,
  text:"Poolen er lukket for sæsonen. Operatørens daterede 2027-program annoncerer åbning 6. maj."};
export function kattegatSeasonProgramme(source){
  const label="Udendørs swimmingpool (sommerferie)";
  return {hours:[{source,kind:"swim",label,poolName:"Udendørs swimmingpool",poolKind:"leisure",
    validFrom:"2027-06-28",validTo:"2027-08-29",week:Array.from({length:7},()=>[{start:540,end:1260}]),
    notes:["Operatørens annoncerede sommerperiode, uge 26–34 i 2027. Dagsgæster kan købe adgang; tjek driftsstatus.",
      "Uden for sommerperioden er der åbent, når vejret tillader det, men de enkelte åbningstider er ikke bekræftet. Sæsonslutning er annonceret 5. september.",
      "Der er ingen livredder; mindreårige skal være under opsyn."]}],
    closure:structuredClone(kattegatSeasonClosure),exceptions:[]};
}
const oldPool={name:"Udendørs swimmingpool",kind:"leisure",temperature:[26,26],temperatureSource:{url:site,checkedAt:"2026-12-30T04:21:58.608Z"}};
const oldMeasurements={url:site,checkedAt:"2026-12-30T04:21:58.608Z"};
const currentPools=source=>[
  {name:"Udendørs swimmingpool",kind:"leisure",depthMaximum:1.3,temperatureRangeApproximate:[26,28],temperatureSource:source},
  {name:"Børnebassin",kind:"leisure"},
];
// Exact prior single-basin geometry & temperature: the newer pool-specific
// 2027 page corrects the old exact-26 claim to an approximate range and
// names a separate children's basin. Independently edited inventories stay.
export function applyKattegatVerifiedPools(section,source){
 const old=section.sources?.poolMeasurements;
 if(section.id!==id||source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt)))return false;
 const priorTemp=section.pools?.[0]?.temperatureSource;
 const exactOldSource=x=>x?.url===site&&Number.isFinite(Date.parse(x.checkedAt))&&
   Date.parse(x.checkedAt)>=Date.parse(oldMeasurements.checkedAt)&&Date.parse(x.checkedAt)<=Date.parse(source.checkedAt);
 const initial=exactOldSource(old)&&exactOldSource(priorTemp)&&same(section.pools,[{...oldPool,temperatureSource:priorTemp}]);
 const renewed=old?.url===url&&Date.parse(old.checkedAt)<=Date.parse(source.checkedAt)&&same(section.pools,currentPools(old));
 if(!initial&&!renewed||section.poolCount!==undefined)return false;
 section.pools=currentPools(source);section.sources.poolMeasurements=source;return true;
}
export function danishKattegatSeasonRoute(f,now){
 if(f.id!==id||+now<Date.parse(checkedAt)||local.format(now)>through)return;
 const matches=(facility,s)=>{
   const old=s.sources?.hours;
   if(facility.id!==id||facility.sections?.length!==1||facility.sections[0]!==s||s.id!==id||s.website!==site||
     !matchesNordicReviewPin(facility,s,pin)||s.outdoorStatusRequired!==true||s.memberSwimming||
     s.holidays.length||s.notices?.length||s.sources?.hoursSupplement||s.sources?.specialHours)return false;
   if(same(old,{url:site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.closure)return true;
   if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return false;
   const p=kattegatSeasonProgramme(old);return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.closure,p.closure);
 };
 return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt)))throw Error("Kattegat operating source ownership changed");
   const p=reviewedArticleFingerprint(await fetchNordicSource(url,{fetchImpl}),url);
   if(p.digest!=="60f79f9f1ae3e499369a1c1d0148f520fec388252e151c834b0c12a4b1443a0a"||
     !p.text.includes("Swimmingpoolen åbner op i Kristi Himmelfartsferien den 6. maj 2027")||
     !p.text.includes("I sommerferien (uge 26-34) er swimmingpoolen åben hver dag fra kl. 09.00 til 21.00"))
      throw Error("Kattegat published 2027 programme changed");
   return {...kattegatSeasonProgramme(source),identity:{name:pin[0],address:pin[4]}};
 },applyDetails(facility,section,parsed){applyKattegatVerifiedPools(section,parsed.hours[0].source);}};
}
