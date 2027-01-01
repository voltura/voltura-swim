import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

// The municipality's public Samrådsredogörelse, dated 2026-11-23,
// Dnr B-2024-668, pp. 23–24 (50 pages), records the exact current
// operating association's response. Native PDF was read in memory and
// verified against the observed digest. The document is immutable; only
// the current operating identity is periodically rechecked.
export const lysekilCafeConsultation={
 id:"lysekils-kallbadhus",name:"Lysekils Kallbadhus",operator:"Kallbadhusets Vänner",code:"1484",address:"Carlavägen 4",
 site:"https://lysekilkallbadhus.se/bastu/",
 source:"https://lysekil.se/download/18.7586222f1a27408b7194cc78/1797594723122/Samr%C3%A5dsredog%C3%B6relse%20f%C3%B6r%20planprogrammet%20f%C3%B6r%20Havsbadsomr%C3%A5det.pdf#page=23",
 checkedAt:"2027-01-01T19:16:54.684Z",digest:"0daf11c89e837ba20d628408fc72b61697145f5156bfa356309bada158244326",validTo:"2027-06-30",
 note:"Kallbadhusets Vänner motsätter sig i kommunens samrådsredogörelse den 23 november 2026 en framtida caféverksamhet i badhuset och utesluter egen cafédrift i dagsläget. Inget ordinarie café i kallbadhuset bekräftas; andra närliggande serveringar och framtida ändringar ingår inte i uppgiften.",
 pages:[
  {url:"https://lysekilkallbadhus.se/kurortens-historia/",title:"Kurortens historia - 1847 grundades enbadinrättning i Lysekil",
    heading:"1847 grundades enbadinrättning i Lysekil",proof:"Kallbadsföreningen ”Kallbadhusets vänner” bildades då för att rädda anläggningen och den driver sedan dess badet."},
  {url:"https://lysekilkallbadhus.se/bastu/",title:"Bastu och kalla bad i Lysekil - Lysekil Kallbadhus",
    heading:"Det bästa av två världar.Bastu och kalla bad i Lysekil.",proof:"Icke-medlemmar kan prova på att bada med eller utan bastu vid enstaka tillfällen under ordinarie öppettider."}
 ],
 reportProof:[
  "Framtida planer om ett cafe i byggnaden motsäger vi oss bestämt",
  "Att en kommersiell verksamhet skulle flytta in i Kallbadhuset ser vi som en negativ förändring av omgivningen.",
  "Att föreningen skulle driva cafe ser vi i dagsläget som uteslutet.",
  "Det behöver inte innebära caféverksamhet."
 ]
};
const r=lysekilCafeConsultation;
const guidance="Kallbadhusets Vänner motsätter sig i kommunens samrådsredogörelse den 23 november 2026 en framtida caféverksamhet i badhuset och utesluter egen cafédrift i dagsläget. Uppgiften avser att det inte finns ett ordinarie café i själva kallbadhuset, inte närliggande serveringar eller ett förbud mot framtida förändringar.";
const links=[{title:"Lysekils kommun – samrådsredogörelse 23 november 2026, sid. 23–24",url:r.source},
 {title:"Kallbadhusets Vänner – den nuvarande verksamheten",url:r.pages[0].url}];
const fits=s=>s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.site&&s.environment==="outdoor"&&!s.reservationOnly;
export function verifyLysekilCafeOwnerPage(html,p){
 let a;try{a=nordicPageFingerprint(html,p.url);}catch{return false;}
 return a.canonical===p.url&&a.title===p.title&&a.headings.length===1&&a.headings[0]===p.heading&&a.text.includes(p.proof)&&
  // A new facility café in the current visitor description contradicts
  // the earlier negative. No absence is inferred from this check: it is
  // only an invalidation guard for an explicitly reviewed negative.
  (p.url!==r.site||!/(?<!\p{L})(?:caf[eé]|kaf[eé]|caféservering|kaféservering)(?!\p{L})/iu.test(a.text));
}
const owned=a=>a?.available===false&&a.source?.url===r.source&&a.source.checkedAt===r.checkedAt;
const independent=a=>typeof a?.available==="boolean"&&!owned(a)&&a.source?.url&&Number.isFinite(Date.parse(a.source.checkedAt));
const identityStamp=(s,now)=>{
 const value=fits(s)&&owned(s.amenities?.cafe)&&s.visit?.notes.includes(r.note)?s.sources?.visit:undefined;
 const t=Date.parse(value?.checkedAt);
 return value?.url===r.pages[0].url&&Number.isFinite(t)&&t<=now?value:undefined;
};
export async function collectLysekilCafeScope(f,previous,stamp,fetchOfficial,trySource){
 const s=f?.sections?.[0],now=Date.parse(stamp);
 if(f?.id!==r.id||f.name!==r.name||f.operator!==r.operator||f.municipalityCode!==r.code||
    f.sections.length!==1||!fits(s)||!Number.isFinite(now)||now<Date.parse(r.checkedAt))return f;
 const current=s.amenities?.cafe,prior=fits(previous)?previous.amenities?.cafe:undefined;
 const retireOwnGuidance=cafe=>{
  const v=s.visit,hasNote=v?.notes.includes(r.note),sources={...s.sources};
  if(hasNote&&sources.visit?.url===r.pages[0].url)delete sources.visit;
  const visit=hasNote?{...v,notes:v.notes.filter(n=>n!==r.note),links:v.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url))}:v;
  if(cafe===current&&!hasNote)return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,cafe},...(visit&&{visit}),sources}]};
 };
 if(typeof current?.available==="boolean"&&!owned(current))return retireOwnGuidance(current);
 if(independent(prior))return retireOwnGuidance(prior);
 const previousStamp=[identityStamp(s,now),identityStamp(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
 const recent=previousStamp&&now-Date.parse(previousStamp.checkedAt)<23*3600000;
 let live;
 if(stamp.slice(0,10)>r.validTo)live=false;
 else if(!recent){
  const checks=await Promise.all(r.pages.map(p=>trySource(p.url,async()=>verifyLysekilCafeOwnerPage(await fetchOfficial(p.url),p))));
  live=checks.some(x=>x===false)?false:checks.every(x=>x===true)?true:undefined;
 }
 const currentIdentity=live===true?{url:r.pages[0].url,checkedAt:stamp}:
  live===undefined&&previousStamp&&now-Date.parse(previousStamp.checkedAt)<7*86400000?previousStamp:undefined;
 const value=currentIdentity?{available:false,source:{url:r.source,checkedAt:r.checkedAt},validTo:r.validTo,guidance}:undefined;
 const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>n!==r.note),vlinks=v.links.filter(l=>!links.some(x=>l.title===x.title&&l.url===x.url));
 const sources={...s.sources},amenities={...s.amenities};
 if(value){
  amenities.cafe=value;notes.push(r.note);
  for(const l of links)if(!vlinks.some(x=>x.url===l.url))vlinks.push(l);
  if(!sources.visit||sources.visit.url===r.pages[0].url)sources.visit=currentIdentity;
 }else{
  if(owned(current))amenities.cafe={available:null};
  if(sources.visit?.url===r.pages[0].url&&v.notes.includes(r.note))delete sources.visit;
 }
 if(!value&&!owned(current)&&!v.notes.includes(r.note))return f;
 return {...f,sections:[{...s,amenities,visit:{...v,notes,links:vlinks},sources}]};
}
