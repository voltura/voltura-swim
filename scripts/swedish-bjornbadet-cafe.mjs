import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="bjornbadet",name="Björnbadet",site="https://bjornrikeskiclub.se/bjornbadet";
const schedule="https://bjornrikeskiclub.se/%C3%B6ppettider",destination="https://vemdalen.se/delagare/bjornrike-ski-club",booking="https://boka.se/bjornrikeskiclub/om";
const validTo="2027-06-30";
export const bjornbadetCafePages=[
 {url:schedule,title:"Björnrike Ski Club",headings:[],evidence:[
  "Aktuella öppettider för säsongen 2027:",
  "Björnbadet & aktiviteter SÖN–TIS ONS–LÖR DAG ÖPPETTIDER 11.00–20.00 11.00–22.00 Kafé",
  "Kafé SÖN–TIS ONS-LÖR DAG ÖPPETTIDER 08.30–20.00 08.30–21.00"]},
 {url:destination,title:"Björnrike Ski Club – delägare i Vemdalen",headings:["Björnrike Ski Club"],evidence:[
  "I fastigheten finns flera verksamheter som gör vistelsen enkel och bekväm. Här hittar gäster bland annat ICA, SkiStar Shop, Valle lekland, Björnbadet, Möbelmästarna och restaurangen Ski Club Bar & Bistro, som driver restaurang, café och nöjesvåning under vintersäsongen.",
  "Under vintern fungerar Björnrike Ski Club som en naturlig samlingspunkt för både besökare och boende."]},
 {url:booking,title:"Björnrike Ski Club - Om oss",headings:["Björnrike Ski Club"],evidence:[
  "Centralt i den nyrenoverade byggnaden finner ni Björnbadet. Vi erbjuder inomhuspool, 1 st varmpool & kallbadtunna utomhus"]}
];
const guidance="Björnrike Ski Club har ett separat kafé i samma fastighet som Björnbadet enligt destinationsbolaget Vemdalen och Ski Clubs aktuella information för säsongen 2027. Kaféet drivs av Ski Club Bar & Bistro under vintersäsongen. Det är inte bekräftat att servering finns inne i badet eller ingår i badentrén. Kontrollera kaféets aktuella öppettider separat.";
const links=[
 {title:"Björnrike Ski Clubs aktuella kaféinformation",url:schedule},
 {title:"Vemdalens information om Ski Club-fastigheten",url:destination},
 {title:"Björnbadets egen bokningsinformation",url:booking}
];
export function verifyBjornbadetCafe(html,p){
 const a=nordicPageFingerprint(html,p.url);
 return a.canonical===p.url&&a.title===p.title&&JSON.stringify(a.headings)===JSON.stringify(p.headings)&&p.evidence.every(v=>a.text.includes(v));
}
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Björnrike Björnvägen 100"&&s.environment==="mixed";
const owned=s=>fits(s)&&s.amenities?.cafe?.source?.url===schedule&&s.amenities.cafe.guidance===guidance;
const independent=s=>fits(s)&&!owned(s)&&(typeof s.amenities?.cafe?.available==="boolean"||s.amenities?.cafe?.source);
export async function collectBjornbadetCafe(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!==name||f.operator!=="Björnrike Ski Club"||f.municipalityCode!=="2361"||f.sections.length!==1||!fits(s)||!Number.isFinite(now)||independent(s))return f;
 if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,cafe:previous.amenities.cafe}}]};
 const old=[s,previous].find(owned),age=now-Date.parse(old?.amenities?.cafe?.source?.checkedAt);
 let proof;
 if(stamp.slice(0,10)<=validTo){
  if(age>=0&&age<23*3600000)proof=old.amenities.cafe.source;
  else{
   const checks=await Promise.all(bjornbadetCafePages.map(p=>trySource(p.url,async()=>{
    const html=await fetchOfficial(p.url);try{return verifyBjornbadetCafe(html,p)}catch{return false;}
   })));
   if(checks.every(v=>v===true))proof={url:schedule,checkedAt:stamp};
   else if(checks.every(v=>v!==false)&&age>=0&&age<7*86400000)proof=old.amenities.cafe.source;
  }
 }
 const amenities={...s.amenities},visit={...(s.visit??{notes:[],links:[]})};
 if(proof){
  amenities.cafe={available:true,source:proof,validTo,guidance};
  visit.notes=[...new Set([...visit.notes,guidance])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(old){
  if(owned(s))delete amenities.cafe;
  visit.notes=visit.notes.filter(n=>n!==guidance);
  visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));
 }else return f;
 return {...f,sections:[{...s,amenities,visit}]};
}
