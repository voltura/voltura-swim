import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {saunaHours} from "./fi-sauna-hours.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const parent="fi-harman-kylpyla",id="fi-paanu-relax-spa",name="Paanu Relax Spa",url="https://harmankylpyla.fi/paanu/";
const parentWebsite="https://harmankylpyla.fi/kylpyla/",address="Vaasantie 22, 62375 Ylihärmä",point=[63.1418467885507,22.8258039846537];
const through="2027-01-31",from="2026-12-31";
const mainProof="17f6547cf07f2e4dcbdd9ff9292cbe40d3a3334ab3a48973390ffdda63941994";
const spec={
  id,name,code:"233",environment:"indoor",url,proof:mainProof,through,
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  sessions:[{label:"Paanu Relax Spa – kahden tunnin vuoro",waterOpen:true,
    times:"11-18+18-21/adults 10-18+18-21/adults 10-18+18-21/adults 10-18+18-21/adults 10-16+16-22/adults 10-22/adults 10-20",
    notes:["Paanu on Härmän kylpylän erillinen osasto, oma pääsylippu. Enintään 25 henkilöä kerrallaan, kahden tunnin vuoro; ennakkovaraus suositeltu. K18 ma–to klo 18 alkaen, pe klo 16 alkaen ja la koko päivän.",
      "16.1.2027 Paanu avoinna klo 17.30 saakka. Klo 18 alkaen erillinen K18-tapahtuma omalla kylpylä+Paanu-lipulla, päättymisaikaa ei ole julkaistu."]}],
  changes:{"2027-01-16":"10-17.30/adults"},
};
const sha=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const samePoint=value=>Array.isArray(value)&&value.length===2&&value.every((n,i)=>Number.isFinite(n)&&Math.abs(n-point[i])<0.000001);
export function isPaanuHost(f){
  const first=f?.sections?.[0];
  return f?.id===parent&&f.name==="Härmän kylpylä"&&f.municipalityCode==="233"&&f.operator===""&&!f.upcoming&&
    first?.id===parent&&first.name===f.name&&first.website===parentWebsite&&first.address===address&&first.environment==="indoor"&&samePoint(first.location);
}
export function isPaanuSection(s){
  return s?.id===id&&s.name===name&&s.website===url&&s.address===address&&s.environment==="indoor"&&samePoint(s.location)&&
    s.sources?.facts?.url===url&&s.sources?.hours?.url===url&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!s.closure;
}
const admission=checkedAt=>({title:"Paanu Relax Spa",prices:["Aikuinen 29 €","Lapsi 0–12 v 20 €","Majoittuja aikuinen 15 € / lapsi 8 €"],
  terms:["Paanuun 2 h ja rajaton käyttöoikeus peruskylpylään. Kapasiteetti 25, ennakkovaraus suositeltu. K18 ma–to klo 18 alkaen, pe klo 16 alkaen, la koko päivä. Yksityisvuorot erikseen."],url,checkedAt});
export function createPaanuSection(html,checkedAt,proof=mainProof){
  const source={url,checkedAt},p=saunaHours({...spec,proof}).parse(html,source,id);
  return {id,name,website:url,environment:"indoor",address,location:point,hours:p.hours,exceptions:p.exceptions,holidays:[],notices:[],pools:[],
    amenities:{sauna:{available:true,source},hotTub:{available:true,source},gym:{available:null},classes:{available:null},babysim:{available:null},divingTower:{available:null},
      cafe:{available:true,source,note:"Paanun baari."},accessible:{available:false,source,note:"Paanu ei ole esteetön. Avustajan kanssa sisäänpääsy; 1. taso helppokulkuinen, 2. tasolle ja altaisiin portaat."},relaxArea:{available:true,source}},
    schedules:[],booking:[],sources:{hours:source,facts:source,visit:source},visit:{notes:["Paanu sijaitsee Härmän kylpylässä, oma lippu tarvitaan. Enintään 25 henkilöä kerrallaan, ennakkovaraus suositeltu. Uima-asu yhteisissä saunatiloissa.","Paanu ei ole esteetön: toinen taso ja altaat portaiden takana."],
      links:[{title:"Paanu Relax Spa – aukiolo, hinnasto ja varauskalenteri",url},{title:"Saapuminen Paanuun",url:"https://harmankylpyla.fi/saapuminen-paanuun/"}]},admission:[admission(checkedAt)]};
}
// The previously reviewed seed addition is allowed only with matching exact
// host and exact full section bytes. Existing primary facts/hours are untouched.
const reviewedSeedHash="95b2a30d327411962dbe5ad280eac83c131416144aba6af193d610535663747b";
export function reviewedPaanuAddition(candidate,seed){
  if(candidate.market!=="fi"||seed.market!=="fi")return;
  const current=candidate.facilities.find(f=>f.id===parent),reviewed=seed.facilities.find(f=>f.id===parent);
  if(!isPaanuHost(current)||!isPaanuHost(reviewed)||current.sections.length!==1||reviewed.sections.length!==2)return;
  const additional=reviewed.sections[1];
  if(!isPaanuSection(additional)||sha(additional)!==reviewedSeedHash||
    candidate.facilities.some(f=>f.sections.some(s=>s.id===id))||
    seed.facilities.flatMap(f=>f.sections).filter(s=>s.id===id).length!==1)return;
  return {current,section:additional};
}
export function paanuAdditionalRoute(f,now){
  if(!isPaanuHost(f)||f.sections.length!==2||!isPaanuSection(f.sections[1])||
    dateIn({checkedAt:now})<from||dateIn({checkedAt:now})>through)return;
  return {id,url,through,section:f.sections[1]};
}
export function applyPaanuProgramme(f,html,checkedAt,proof=mainProof){
  const route=paanuAdditionalRoute(f,new Date(checkedAt));
  if(!route)throw Error("Paanu exact section identity not found");
  const section=route.section,source=section.sources.hours;
  if(!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>Date.parse(checkedAt)||
    section.holidays?.length||section.sources.specialHours||section.sources.hoursSupplement)throw Error("Paanu independent hours proof differs");
  const base=saunaHours({...spec,proof});
  const next=base.parse(html,{url,checkedAt},id);
  if(!section.hours.length||!base.ownsPrevious(section,next,new Date(checkedAt)))throw Error("Paanu previous programme differs");
  const oldAdmission=section.admission?.find(row=>row.url===url&&row.title==="Paanu Relax Spa");
  if(!oldAdmission||!same(oldAdmission,admission(oldAdmission.checkedAt))||!Number.isFinite(Date.parse(oldAdmission.checkedAt))||Date.parse(oldAdmission.checkedAt)>Date.parse(checkedAt))
    throw Error("Paanu previous admission differs");
  section.hours=next.hours;section.exceptions=next.exceptions;section.sources.hours={url,checkedAt};
  section.admission=section.admission.map(row=>row===oldAdmission?admission(checkedAt):row);
  return true;
}
