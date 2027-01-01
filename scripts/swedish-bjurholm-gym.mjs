import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="bjurholms-simhall",site="https://www.bjurholm.se/uppleva-och-gora/upptack-bjurholm/uppleva/aktiviteter-besoksmal/simhall";
const gym="https://www.bjurholm.se/uppleva-och-gora/natur-motion-och-fritidsliv/bowlinghallen";
const property="https://bjurholmsif.se/anlaggningar/";
const note="Gym finns i Castorhallens separata föreningsbyggda tillbyggnad, med samma ingång som simhallen. Kontakta Castorhallen om aktuella tillträdesvillkor, träningskort och öppettider; badentrén innebär inte bekräftad gymtillgång.";
const links=[{title:"Bjurholms kommun – Castorhallens tillbyggnad",url:gym},{title:"Bjurholms IF – Castorhallens anläggningar",url:property}];
function fits(s){return s?.id===id&&s.name==="Bjurholms simhall"&&s.website===site&&s.address==="Skolgatan 9"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Bjurholms simhall"&&f.operator==="Bjurholms kommun"&&f.municipalityCode==="2403"&&f.sections.length===1&&fits(s);}
export function verifyBjurholmMunicipality(html){
  const a=nordicPageFingerprint(html,gym);
  return a.canonical===gym&&a.title==="Bowlinghallen | Bjurholm kommun"&&a.headings.includes("Bowlinghallen")&&
    ["Under 2021 har Castorhallen i Bjurholms ekonomiska förening byggt en ny hall mellan idrottshallen och simhallen.","Byggnaden rymmer en bowlinghall, ett gym, en gruppträningslokal samt en festlokal med ett enklare kök.","Skolgatan 11 i Bjurholm , samma ingång som till simhallen."].every(p=>a.text.includes(p))&&
    !/gym(?:met)? (?:är|har) stäng|gym(?:met)? är endast|gym(?:met)? enbart för/i.test(a.text);
}
export function verifyBjurholmClub(html){
  const a=nordicPageFingerprint(html,property);
  return a.canonical===property&&a.title==="Anläggningar – Bjurholms IF"&&a.headings.includes("Anläggningar")&&
    a.text.includes("En fullstor sporthall med 4 omklädningsrum samt badhus, gym, bowlinghall och skytte hall under samma tak.")&&
    !/gym(?:met)? (?:är|har) stäng|gym(?:met)? är endast|gym(?:met)? enbart för/i.test(a.text);
}
// The facility's public identity and physical room are verified, but a
// current public membership or visitor-access rule is not. Keep a visit
// note only; do not make a gym-filter claim or overwrite unrelated facts.
function ownedVisitor(s,now){
  const source=fits(s)&&s.visit?.notes.includes(note)?s.sources?.visit:undefined,t=Date.parse(source?.checkedAt);
  return source?.url===gym&&Number.isFinite(t)&&t<=now?source:undefined;
}
function ownedGym(s){const a=fits(s)?s.amenities?.gym:undefined;return a?.available===true&&a.source?.url===gym&&a.guidance===note;}
function independent(s){const a=fits(s)?s.amenities?.gym:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==gym&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectBjurholmGym(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now))return f;
  const prior=[ownedVisitor(s,now),ownedVisitor(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.checkedAt)<23*3600000;
  let live;
  if(!recent){
    live=await trySource(gym,async()=>{const html=await fetchOfficial(gym);try{return verifyBjurholmMunicipality(html)}catch{return false;}});
    if(live===true)live=await trySource(property,async()=>{const html=await fetchOfficial(property);try{return verifyBjurholmClub(html)}catch{return false;}});
  }
  const value=live===true?{url:gym,checkedAt:stamp}:
    live===undefined&&prior&&now-Date.parse(prior.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  const sources={...s.sources};
  if(value&&(!sources.visit||sources.visit.url===gym))sources.visit=value;
  else if(!value&&sources.visit?.url===gym&&!vlinks.some(l=>l.url===gym))delete sources.visit;
  const independentGym=independent(s)??independent(previous);
  const a=independentGym??(ownedGym(s)?{available:null}:s.amenities.gym);
  if(!value&&!ownedGym(s)&&!visit.notes.includes(note)&&!independentGym)return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,gym:a??{available:null}},visit:{...visit,notes,links:vlinks},sources}]};
}
