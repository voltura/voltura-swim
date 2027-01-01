import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="sydpoolen",site="https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/";
const url="https://www.actic.se/inspiration/aventyrsbada-med-hela-familjen/",local=site+"bad/";
const note="Actic beskriver ett relaxområde på Sydpoolen i Södertälje. Fråga anläggningen om vilka delar av relaxområdet som är tillgängliga vid ditt besök, eventuella åldersgränser och entrévillkor.";
const links=[{title:"Actic – äventyrsbad och relaxområde på Sydpoolen",url},{title:"Actic – Sydpoolens bad",url:local}];
function fits(s){return s?.id===id&&s.name==="Sydpoolen"&&s.website===site&&s.address==="Östra Kanalgatan 2"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Sydpoolen"&&f.operator==="Actic"&&f.municipalityCode==="0181"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:relaxområdet|relaxavdelningen|relaxen) (?:är|har) (?:tillfälligt |permanent )?(?:stäng|avstäng|upphör|tagits bort)|(?:inget|ingen) relax(?:område|avdelning)/iu;
export function verifySydpoolenRelax(html){
  const a=nordicPageFingerprint(html,url);
  return (!a.canonical||a.canonical===url)&&a.title==="Äventyrsbada med hela familjen - Actic"&&a.headings.includes("Äventyrsbada med hela familjen")&&a.text.includes("Om du letar efter ett äventyrsbad nära Stockholm är Sydpoolen i Södertälje ett självklart val för hela familjen.")&&a.text.includes("Sydpoolen bjuder på spännande vattenrutschbanor, vågbassäng, bubbelpooler och ett avkopplande relaxområde")&&!unavailable.test(a.text);
}
export function verifySydpoolenBath(html){
  const a=nordicPageFingerprint(html,local);
  return (!a.canonical||a.canonical===local)&&a.title==="Bad och simning på Actic Södertälje Sydpoolen"&&a.headings.includes("Bada & simma på Actic Sydpoolen")&&a.text.includes("Välkommen till Actic Sydpoolen i Södertälje")&&a.text.includes("Äventyrsbadet erbjuder vågbassäng, fartfylld vattenrutschbana, strömkanal, bubbelpool och bubbelbädd.")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.relaxArea:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.relaxArea:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectSydpoolenRelax(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    live=await trySource(url,async()=>{const html=await fetchOfficial(url);try{return verifySydpoolenRelax(html)}catch{return false;}});
    if(live===true)live=await trySource(local,async()=>{const html=await fetchOfficial(local);try{return verifySydpoolenBath(html)}catch{return false;}});
  }
  const value=live===true?{available:true,source:{url,checkedAt:stamp},guidance:note}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
