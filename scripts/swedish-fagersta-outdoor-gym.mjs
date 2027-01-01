import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const base="https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen";
const id="fagerstahallen-utebad",name="Fagerstahallens utomhusbad",site=base+"/simhall#h-Utomhusbadet",source=base+"/gym";
const simhall=base+"/simhall",hours=base+"/oppettider-och-kontakt-fagerstahallen",validTo="2027-06-30";
export const fagerstaOutdoorGymPages=[
 {url:source,title:"Gym",evidence:[
  "Fagerstahallens gym ligger i direkt anslutning till simhallen.",
  "Här finns flera olika maskiner för både motion- och styrketräning.",
  "För att få träna hos oss ska du ha fyllt 15 år. Detta gäller även i sällskap av målsman eller annan vuxen."]},
 {url:simhall,title:"Simhall",evidence:[
  "I Fagerstahallen kan vi erbjuda både inomhus- och utomhusbad.",
  "Utomhusbadet Under sommaren har du tillgång till ett härligt utomhusbad med stora grönområden. Badet är endast öppet under juni, juli och augusti och då är inomhusbadet stängt.",
  "50-metersbassäng med 8 banor, 27 grader"]},
 {url:hours,title:"Öppettider och kontakt Fagerstahallen",evidence:[
  "Våra öppettider uppdateras kontinuerligt och du hittar dem här på hemsidan samt på våra sociala medier."]}
];
const guidance="Fagerstahallen har ett separat gym i direkt anslutning till simhallen; inomhusbadet och sommarens utomhusbad tillhör samma anläggning. Gymmet har separat information om öppettider och en åldersgräns på 15 år, även i vuxens sällskap. Det är inte bekräftat att gymtillträde ingår i utebadets entré, eller att gym och utebad är öppna samtidigt under sommaren 2027. Kontrollera aktuella villkor och tider med receptionen.";
const links=[
 {title:"Fagerstahallens gym och åldersgräns",url:source},
 {title:"Fagerstahallens inom- och utomhusbad",url:simhall},
 {title:"Gym och bad – separata öppettider",url:hours}
];
export function verifyFagerstaOutdoorGymPage(html,p){
 const a=nordicPageFingerprint(html,p.url);
 if(a.canonical!==p.url||a.title!==p.title||a.headings.length!==3||a.headings[0]!=="Fagersta.se"||a.headings[1]!=="Fagersta.se"||a.headings[2]!==p.title||!p.evidence.every(v=>a.text.includes(v)))return false;
 if(p.url!==hours)return true;
 // Require the current operator's visibly separate gym, pool and changing
 // columns. No schedule, price or cross-season entitlement is extracted.
 return /(?:Huset Gym|Huset \x2f Gymmet) Simhallen Omklädningsrum och bastu (?:Måndag|Tisdag|Onsdag|Torsdag|Fredag|Lördag|Söndag) (?:\d|Stängt)/u.test(a.text);
}
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Risbrovägen 2"&&s.environment==="outdoor"&&!s.reservationOnly&&s.pools?.some(p=>p.name==="50-metersbassängen"&&p.length===50);
const main=s=>s?.id==="fagerstahallen"&&s.name==="Fagerstahallen"&&s.website===base&&s.address==="Risbrovägen 2"&&s.environment==="indoor";
function targetIndex(f){
 if(f?.operator!=="Fagersta kommun"||f.municipalityCode!=="1982")return -1;
 if(f.id===id&&f.name===name&&f.sections?.length===1&&fits(f.sections[0]))return 0;
 if(f.id==="fagerstahallen"&&f.name==="Fagerstahallen"&&f.sections?.length===2&&main(f.sections[0])&&fits(f.sections[1]))return 1;
 return -1;
}
const owned=s=>fits(s)&&s.amenities?.gym?.source?.url===source&&s.amenities.gym.guidance===guidance;
const independent=s=>fits(s)&&!owned(s)&&(typeof s.amenities?.gym?.available==="boolean"||s.amenities?.gym?.source);
export async function collectFagerstaOutdoorGym(f,previous,stamp,fetchOfficial,trySource){
 const i=targetIndex(f),now=Date.parse(stamp);
 if(i<0||!Number.isFinite(now))return f;
 const s=f.sections[i];
 if(independent(s))return f;
 const prior=independent(previous)?previous.amenities.gym:undefined;
 if(prior)return {...f,sections:f.sections.map((x,j)=>j===i?{...s,amenities:{...s.amenities,gym:prior}}:x)};
 const old=[s,previous].filter(owned).filter(x=>{const t=Date.parse(x.amenities.gym.source.checkedAt);return Number.isFinite(t)&&t<=now;}).sort((a,b)=>Date.parse(b.amenities.gym.source.checkedAt)-Date.parse(a.amenities.gym.source.checkedAt))[0];
 let proof;
 if(stamp.slice(0,10)<=validTo){
  const checks=await Promise.all(fagerstaOutdoorGymPages.map(p=>trySource(p.url,async()=>verifyFagerstaOutdoorGymPage(await fetchOfficial(p.url),p))));
  if(checks.every(v=>v===true))proof={url:source,checkedAt:stamp};
  else if(old&&checks.every(v=>v!==false)&&now-Date.parse(old.amenities.gym.source.checkedAt)<7*86400000)proof=old.amenities.gym.source;
 }
 const amenities={...s.amenities},visit={...(s.visit??{notes:[],links:[]})};
 if(proof){
  amenities.gym={available:true,source:proof,validTo,guidance};
  visit.notes=[...new Set([...visit.notes,guidance])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(old){
  if(owned(s))delete amenities.gym;
  visit.notes=visit.notes.filter(n=>n!==guidance);
  visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));
 }else return f;
 return {...f,sections:f.sections.map((x,j)=>j===i?{...s,amenities,visit}:x)};
}
