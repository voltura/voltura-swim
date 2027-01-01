import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="fyrishov",site="https://fyrishov.se/bad/";
const gym="https://www.friskis.com/sv-se/uppsala/fyrishov";
const property="https://arenorochfastigheter.uppsala.se/projekt-utveckling-underhall/renovering-av-fyrishov-for-en-langre-livslangd/";
const note="Friskis&Svettis driver ett separat gym inne i Fyrishovs byggnad på Idrottsgatan 2. Gymmet har egna träningskort och tillträdesvillkor. Fyrishovs bad är fortsatt stängt för renovering; det finns alltså ingen aktuell kombinerad bad- och gymentré. Kontrollera gymmets egna öppettider och villkor.";
const links=[{title:"Friskis&Svettis gym på Fyrishov",url:gym},{title:"Fyrishovs fastighetsägare – andra verksamheter under badets renovering",url:property}];
function fits(s){return s?.id===id&&s.name==="Fyrishov"&&s.website===site&&s.address==="Idrottsgatan 2"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Fyrishov"&&f.operator==="Uppsala kommun arenor och fastigheter AB"&&f.municipalityCode==="0380"&&f.sections.length===1&&fits(s);}
export function verifyFyrishovTenantGym(html){
  const a=nordicPageFingerprint(html,gym);
  return a.canonical===gym&&a.title==="Träna på Friskis&Svettis Fyrishov"&&a.headings.includes("Välkommen till Fyrishov!")&&
    ["Gym Idrottsgatan 2, 753 33 Uppsala","ett modernt och välutrustat gym och en gruppträningsyta","Träningslokalerna ligger inne på Fyrishovs anläggning och är i ett plan.","Se vad som ingår i ditt träningskort."].every(p=>a.text.includes(p));
}
export function verifyFyrishovOtherHalls(html){
  const a=nordicPageFingerprint(html,property);
  return a.canonical===property&&a.title==="Fyrishovs bad förblir stängt inför den planerade renoveringen"&&a.headings.includes(a.title)&&
    ["stängningen den 27 november 2026","Övriga verksamheter på Fyrishov, i hallar samt stugby och camping, fortsätter att vara öppna som vanligt under tiden arbetet pågår.","Hissen och trappan vid Friskis & Svettis är öppen"].every(p=>a.text.includes(p));
}
function owned(s,now){const a=fits(s)?s.amenities?.gym:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===gym&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.gym:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==gym&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectFyrishovTenantGym(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,gym:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    live=await trySource(gym,async()=>{const html=await fetchOfficial(gym);try{return verifyFyrishovTenantGym(html)}catch{return false;}});
    if(live===true)live=await trySource(property,async()=>{const html=await fetchOfficial(property);try{return verifyFyrishovOtherHalls(html)}catch{return false;}});
  }
  const value=live===true?{available:true,source:{url:gym,checkedAt:stamp},guidance:note}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,gym:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
