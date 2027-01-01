import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="hestraviken-riverside-spa",site="https://www.hestraviken.se/spa-isaberg-smaland/dagspa-pa-riverside-spa-hestraviken-smaland/";
const url="https://www.hestraviken.se/hotell-smaland-isaberg/hotellrum/",regional="https://www.hestraviken.se/om-hestraviken/praktisk-information-hestraviken-smaland/";
const note="Hestraviken uppger dörrautomatik vid entrédörrarna till Spavillan, som inrymmer Riverside Spa på plan 1. Uppgiften avser byggnadens entrédörrar; en helt stegfri väg inne i spaet, hiss till spaet och tillgänglighet i själva bassängerna är inte verifierade. Fråga spaet före besöket. Den privata relaxen i Herrgårdsvillan omfattas inte av uppgiften.";
const links=[{title:"Hestraviken – dörrautomatik till Spavillan",url},{title:"Hestraviken – praktisk information om Riverside Spa",url:regional}];
function fits(s){return s?.id===id&&s.name==="Hestraviken Riverside Spa"&&s.website===site&&s.address==="Hestraviken"&&s.environment==="outdoor";}
function identity(f,s){return f?.id===id&&f.name==="Hestraviken Riverside Spa"&&f.operator==="Hestraviken"&&f.municipalityCode==="0662"&&(f.sections.length===1||f.sections.length===2&&f.sections[1].id==="hestraviken-herrgardsvillan-relax")&&fits(s);}
const unavailable=/(?:dörrautomatik(?:en)?|dörröppnaren) (?:är|har) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion|tagits bort)|Spavillan saknar dörrautomatik/iu;
export function verifyHestravikenBuilding(html){
 const a=nordicPageFingerprint(html,url);
 return a.canonical===url&&a.title==="Hotellrum & sviter på Hestraviken hotell och spa – Isaberg, Småland"&&a.headings.includes("Hotellrum & sviter")&&a.text.includes("Riverside Spa bekvämt beläget på plan 1 i samma hus.")&&a.text.includes("entrédörrarna till Spavillan, restaurangen, konferensvillan och receptionen är utrustade med dörrautomatik för enkel och smidig åtkomst.")&&!unavailable.test(a.text);
}
export function verifyHestravikenDaySpa(html){
 const a=nordicPageFingerprint(html,regional);
 return a.canonical===regional&&a.title==="FAQ under din vistelse - Hestraviken hotell & spa vid Isaberg i Småland"&&a.headings.includes("FAQ under din vistelse")&&a.text.includes("Spavillan med Riverside spa och hotellrum 50-58")&&a.text.includes("Frågor och svar – Riverside Spa")&&a.text.includes("Behandling och dagspa kan du avboka")&&a.text.includes("Dagspagäster:")&&a.text.includes("entrédörrarna till Spavillan, restaurangen, konferensvillan och receptionen är utrustade med dörrautomatik för enkel och smidig åtkomst.")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectHestravikenDoorAccess(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:f.sections.map(x=>x===s?{...s,amenities:{...s.amenities,accessible:independent(previous)}}:x)};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifyHestravikenBuilding],[regional,verifyHestravikenDaySpa]]){
      live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verify(html)}catch{return false;}});
      if(live!==true)break;
    }
  }
  const value=live===true?{available:true,source:{url,checkedAt:stamp},guidance:note}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:f.sections.map(x=>x===s?{...s,amenities:{...s.amenities,accessible:value??{available:null}},visit:{...visit,notes,links:vlinks}}:x)};
}
