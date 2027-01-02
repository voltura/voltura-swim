import {isDeepStrictEqual} from "node:util";
import {applyAskoyArenaEvidence130} from "./norwegian-askoy-arena-evidence130.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const base="https://askoyhallene.no/",operator="Askøyhallene KF",municipality="Askøy",municipalityCode="4627",contact=base+"kontakt/";
const contactReceipt={url:contact,checkedAt:"2027-01-01T22:55:02.261Z",digest:"60ac386d88389e087a17b5f46932094846ce0b406fa03996cc11ce6e0153d937"};
const prices={url:base+"besok/billetter-og-priser/",checkedAt:"2027-01-01T22:55:08.358Z",digest:"da3a1a90ef27ec0bb8d0add2ac497bd6ffff9a617198dfdbd4d1cc9348d754b9"};
const opening={url:base+"besok/apningstider/",checkedAt:"2027-01-01T22:55:08.190Z",digest:"80747ccbafd9a1d8e2aa98136cc188202a1c173943fe6b2f848da7c3410691bc"};
const municipal={url:"https://askoy.kommune.no/aktuelt/gratis-svomming-hver-mandag-i-askoy-arena",checkedAt:"2027-01-01T22:58:17.791Z",digest:"b3d8a856b9dac4b3ae148210bcc7d8854d1dcc069f7ec2e632c79201f26c6f6b"};
const baby={url:"https://www.tryggivann.no/finnkursklubb.aspx?arr=96&kurstype=10",checkedAt:"2027-01-01T22:58:33.180Z",digest:"7bac99bc803386d4b68d427d87bb16a8f0afe2bf167935329241b2af27c503be"};
const rows=[
 {id:"no-askoy-arena",name:"Askøy Arena",website:base+"arenaer/askoy-arena/",address:"Søre Myrane 12, 5300 Kleppestø",street:"Søre Myrane 12",pin:[60.415561245378164,5.221345952287781],pinAt:"2027-01-01T22:56:02.894Z",checkedAt:"2027-01-01T22:55:04.409Z",digest:"7eae13259ba8a0f1a4c351779e39f64414e3e610713c946789904a594f397195",arena:true},
 {id:"no-askoy-terapibad",name:"Askøy Terapibad",website:base+"arenaer/askoy-terapibad/",address:"Brandaneset 29, 5306 Erdal",street:"Brandaneset 29",pin:[60.45867255849718,5.2265963916684655],pinAt:"2027-01-01T22:56:03.003Z",checkedAt:"2027-01-01T22:55:06.351Z",digest:"9d6d2ad9d4db03398526101410ad593dabc697146e56d516c050897a2edb8b10",arena:false}
];
export const askoyIds=rows.map(r=>r.id);
export const askoyReviewedSources={contact:contactReceipt,prices,opening,municipal,baby};
const src=(r,at=r.checkedAt)=>({url:r.url??r.website,checkedAt:at});
const through="2027-01-03",priceReview="2027-06-30";
const blank=()=>Object.fromEntries(["sauna","hotTub","gym","classes","divingTower","cafe","babysim","accessible","relaxArea"].map(k=>[k,{available:null}]));
function ticketRows(r,at=prices.checkedAt){
 const ordinary=r.arena?["Barn 2–15 år / honnør 75 kr","Voksen 125 kr","Familie 2+2 350 kr","Familie 2+3 400 kr","Barn under 2 år gratis"]:["Barn 2–15 år / honnør 70 kr","Voksen 100 kr","Barn under 2 år gratis"];
 const rows=[{...src(prices,at),title:"Enkeltbilletter – "+r.name,scope:"Ordinært publikumsbad på dette anlegget",prices:ordinary},
 {...src(prices,at),title:"Klippekort – "+r.name,scope:"10 klipp",prices:r.arena?["Barn / honnør 700 kr","Voksen 1 200 kr"]:["Barn / honnør 600 kr","Voksen 900 kr"]},
 {...src(prices,at),title:"Halvårs- og årskort – "+r.name,scope:"Oppgitte periodekort for dette anlegget",prices:["Halvår barn / honnør 2 000 kr","Halvår voksen 3 000 kr","År barn / honnør 3 500 kr","År voksen 5 000 kr"]}];
 if(!r.arena)rows.push({...src(prices,at),title:"Vanngym – Askøy Terapibad",scope:"Egen organisert vanngym, ikke ordinær svømmebillett",prices:["Drop-in 120 kr","10 klipp 1 100 kr"]});
 return rows.map(x=>({...x,terms:[]}));
}
function holidayHours(r){
 const week=Array.from({length:7},()=>[]);
 week[5]=[{start:540,end:r.arena?900:840}];week[6]=[{start:r.arena?600:540,end:r.arena?960:900}];
 return {label:"Publikumsbad – juleuken",kind:"swim",facilityOnly:true,week,validFrom:"2027-01-02",validTo:through,notes:["Operatørens publiserte åpningstider for denne juleuken; ingen ordinær ukeplan etter 3. januar er bekreftet."],source:src(opening)};
}
export function askoyReviewedSeed(){
 return rows.map(r=>{
  const facts=src(r),s={id:r.id,name:r.name,environment:"indoor",website:r.website,address:r.address,location:[...r.pin],hours:[holidayHours(r)],holidays:[],exceptions:[],notices:[],
   pools:r.arena?[{name:"25 m basseng",kind:"lap",length:25},{name:"Opplæringsbasseng",kind:"teaching",length:12.5}]:[{name:"Terapibasseng",kind:"leisure",length:12,width:7.5,temperature:[34,34],temperatureSource:facts},{name:"Barnebasseng",kind:"leisure",temperature:[34,34],temperatureSource:facts}],
   amenities:blank(),schedules:[],booking:[],admission:ticketRows(r),
   sources:{facts,directory:src(contactReceipt),location:{url:"https://ws.geonorge.no/adresser/v1/sok?sok="+encodeURIComponent(r.street)+"&kommunenummer=4627&treffPerSide=10",checkedAt:r.pinAt},poolMeasurements:facts,hours:src(opening),visit:facts}};
  const links=[{title:"Besøk "+r.name,url:r.website},{title:"Besøksadresse",url:contact},{title:"Aktuelle åpningstider",url:opening.url},{title:"Billetter og priser",url:prices.url}];
  if(r.arena){
   s.amenities.sauna={available:true,source:src(municipal),guidance:"Kommunen beskriver badstue i Askøy Arena, også i det separate gratis mandagstilbudet. Sjekk aktuell tilgang og vilkår."};
   s.amenities.babysim={available:true,source:src(baby),validTo:"2027-03-09",guidance:"Øyane SK tilbyr babysvøm 1 fra 12 uker og babysvøm 2 fra 9 måneder ved Askøy Arena i vårperioden 12. januar–9. mars 2027. Avklar påmelding og vilkår med klubben."};
   s.schedules=[{title:"Øyane SK – babysvøm ved Askøy Arena",url:baby.url,validFrom:"2027-01-12",validTo:"2027-03-09",checkedAt:baby.checkedAt}];
   s.visit={notes:["25 m svømmebasseng og 12,5 m opplæringsbasseng med hev-/senkbar bunn. Operatøren beskriver kiosk og trimrom for lag tilknyttet IRA; ordinær publikumsadgang til trimrommet og kioskens åpningstider er ikke stadfestet.","Kommunen beskriver et separat gratis mandagstilbud med Psykiatrialliansen kl. 14–15 for svømmedyktige; avklar aktuelt program med arrangøren. Dette er ikke ordinær publikumsbadetid."],links:[...links,{title:"Kommunens separate mandagstilbud",url:municipal.url},{title:"Øyane SK – babysvøm",url:baby.url}]};
  }else{
   s.amenities.sauna={available:true,source:facts};s.amenities.accessible={available:true,source:facts,guidance:"Operatøren beskriver tilrettelagt garderobe, personheis og rullestolrampe ned i bassenget. Avklar praktisk bruk, hjelp og tilgjengelighet med badet; selvstendig overføring er ikke stadfestet."};
   s.amenities.classes={available:true,source:facts,guidance:"Operatøren tilbyr egen vanngym mandag 09–10 og torsdag 11–12 og 20–21. Avklar neste økt, ferieavvik og betaling med badet."};
   s.visit={notes:["Hovedbasseng 12 × 7,5 m og eget barnebasseng. Anlegget oppgir nominell vanntemperatur 34 °C. Sittebenker med bobler og massasjedyser er i barnebassenget; dette dokumenterer ikke et separat boblebad.","Operatøren beskriver tilrettelagt garderobe, personheis og rullestolrampe ned i bassenget. Vanngym har egen betaling og egen oppgitt økttid; sjekk aktuell programplan."],links};
  }
  const facility={id:r.id,name:r.name,operator,municipality,municipalityCode,directory:contact,sections:[s]};
  if(r.arena)applyAskoyArenaEvidence130(facility);
  return facility;
 });
}
export function askoyVenue(market,f){
 const r=rows.find(x=>x.id===f?.id),s=f?.sections?.[0];
 return market==="no"&&r&&f.name===r.name&&f.operator===operator&&f.municipality===municipality&&f.municipalityCode===municipalityCode&&f.directory===contact&&f.sections.length===1&&s.id===r.id&&s.name===r.name&&s.website===r.website&&s.address===r.address&&s.environment==="indoor"&&s.reservationOnly===undefined&&s.nonPublicAccess===undefined&&isDeepStrictEqual(s.location,r.pin)?r:null;
}
export function askoyDue(at){return Date.parse(at)>=Date.parse(baby.checkedAt)&&at.slice(0,10)<=priceReview;}
export function askoyReviewSources(r){return [r.website,prices.url];}
// Due rechecks renew only the exact existing tariff rows, not expired holiday
// times or unrelated amenities. Ordinary current owner identity must match.
export function applyAskoyPrices(f,at,venueHtml,priceHtml){
 const r=askoyVenue("no",f);if(!r||!askoyDue(at)||reviewedArticleFingerprint(venueHtml,r.website).digest!==r.digest||reviewedArticleFingerprint(priceHtml,prices.url).digest!==prices.digest)return false;
 const s=f.sections[0];let changed=r.arena&&applyAskoyArenaEvidence130(f,at);
 s.admission=s.admission?.map(x=>{
  if(x.url!==prices.url||Date.parse(x.checkedAt)>Date.parse(at)||!ticketRows(r,x.checkedAt).some(t=>isDeepStrictEqual(t,x)))return x;
  changed=true;return {...x,checkedAt:at};
 });return changed;
}
