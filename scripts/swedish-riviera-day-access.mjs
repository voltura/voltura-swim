import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="hotel-riviera-strand-poolhus",name="Hotel Riviera Strand – Poolhuset";
const hours="https://hotelrivierastrand.se/kontakt/oppettider/",pool="https://hotelrivierastrand.se/relax-aktivitet/hotell-med-pool/",day="https://hotelrivierastrand.se/relax-aktivitet/poolday/";
export const rivieraDayPages=[
 {url:hours,title:"Öppettider - Hotel Riviera Strand",h1:"Öppettider",evidence:["För närvarande har vi tyvärr inte möjlighet att ta emot badgäster som inte bor på hotellet."]},
 {url:pool,title:"Hotell med pool, poolhus & utepooler – Hotel Riviera Strand Båstad",h1:"Pool och relax – ute och inne",evidence:["Just nu kan vi tyvärr inte ta emot badgäster som inte bor på hotellet."]},
 {url:day,title:"Pool Day & Lunch - Hotel Riviera Strand",h1:"Pool Day & Lunch",evidence:["Erbjuds söndag–torsdag under oktober–april.","Erbjuds inte under lov, jul och nyår, 18 december och 3 januari."]}
];
const note="Hotel Riviera Strands aktuella öppettids- och poolinformation anger att de för närvarande inte kan ta emot badgäster som inte bor på hotellet. Samtidigt visas fortfarande det separata förbokade Pool Day & Lunch-erbjudandet med säsongs- och datumvillkor. Det är därför inte bekräftat att dagbesök kan bokas nu; kontrollera direkt med hotellet före bokning. Uppgiften avser daggäster, inte stängt bad för boende gäster.";
const links=[
 {title:"Hotel Riviera Strands aktuella öppettider",url:hours},
 {title:"Hotel Riviera Strands aktuella poolinformation",url:pool},
 {title:"Separat förbokad Pool Day & Lunch",url:day}
];
export function verifyRivieraDayAccess(html,p){
 const a=nordicPageFingerprint(html,p.url);
 return a.canonical===p.url&&a.title===p.title&&a.headings.length===1&&a.headings[0]===p.h1&&p.evidence.every(v=>a.text.includes(v));
}
const fits=s=>s?.id===id&&s.name===name&&s.address==="Rivieravägen 33"&&s.environment==="mixed"&&s.website===day&&s.reservationOnly===true;
const owned=s=>fits(s)&&s.visit?.notes.includes(note)&&s.visit.links.some(l=>l.url===hours);
export async function collectRivieraDayAccess(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!==name||f.operator!=="Hotel Riviera Strand"||f.municipalityCode!=="1278"||f.sections.length!==1||!fits(s)||!Number.isFinite(now))return f;
 const old=[s,previous].find(owned);
 const age=now-Date.parse(old?.sources?.visit?.checkedAt);
 const cached=old?.sources?.visit?.url===hours&&age>=0&&age<12*3600000;
 let checks;
 if(!cached)checks=await Promise.all(rivieraDayPages.map(p=>trySource(p.url,async()=>{
  const html=await fetchOfficial(p.url);try{return verifyRivieraDayAccess(html,p)}catch{return false;}
 })));
 const live=checks?.every(v=>v===true);
 const retain=cached||old&&checks?.every(v=>v!==false)&&age>=0&&age<2*86400000;
 const visit={...(s.visit??{notes:[],links:[]})},sources={...s.sources};
 if(live||retain){
  visit.notes=[...new Set([...visit.notes,note])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
  if(!sources.visit||sources.visit.url===hours)sources.visit=live?{url:hours,checkedAt:stamp}:old.sources.visit;
 }else if(old){
  visit.notes=visit.notes.filter(n=>n!==note);
  visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));
  if(sources.visit?.url===hours)delete sources.visit;
 }else return f;
 return {...f,sections:[{...s,visit,sources}]};
}
