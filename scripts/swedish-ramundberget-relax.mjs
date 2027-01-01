import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="ramundbergets-fjallgard-pool",local="https://www.ramundberget.se/sv/boende/ramundbergets-fjallgard/pool-gym-och-bastu";
const url="https://www.ramundberget.se/en/lodging/ramundbergets-fjallgard",regional="https://funasfjallen.se/medlem/ramundbergets-fjallgard/";
const note="På Fjällgården finns en relaxdel vid poolen. Tidsbokning i hotellets reception gäller för både hotellgäster och andra besökare. Under högsäsong kan tillgången för besökare som inte bor på hotellet vara begränsad på eftermiddag och kväll.";
const links=[{title:"Ramundberget – Fjällgårdens relaxområde",url},{title:"Funäsfjällen – relaxdel vid Fjällgårdens pool",url:regional},{title:"Ramundberget – bokning för poolbesökare",url:local}];
function fits(s){return s?.id===id&&s.name==="Ramundbergets Fjällgård pool"&&s.website===local&&s.address==="Fjällgårdstorget"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Ramundbergets Fjällgård pool"&&f.operator==="Ramundberget"&&f.municipalityCode==="2361"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:relax(?:området|delen|avdelningen)|poolområdet) (?:är|har) (?:tillfälligt |permanent )?(?:stäng|avstäng|upphör|tagits bort)|(?:relaxation area|pool area) (?:is|has been) (?:temporarily |permanently )?closed/iu;
export function verifyRamundbergetRelax(html){
  const a=nordicPageFingerprint(html,url);
  return a.canonical===url&&a.title==="Ramundbergets Fjällgård | Ramundberget"&&a.headings.includes("Ramundbergets Fjällgård")&&a.text.includes("At Fjällgården, you'll find a pool, gym and sauna, as well as a relaxation area where you can unwind after a day on the mountain.")&&!unavailable.test(a.text);
}
export function verifyRamundbergetRegional(html){
  const a=nordicPageFingerprint(html,regional);
  return a.canonical===regional&&a.title==="Ramundbergets Fjällgård - Funäsfjällen"&&a.headings.includes("Ramundbergets Fjällgård")&&a.text.includes("På Fjällgården finns pool, gym, bastu, ångbastu och möjlighet att sitta i relaxdelen vid poolen och slappna av efter en dag på fjället.")&&!unavailable.test(a.text);
}
export function verifyRamundbergetPublic(html){
  const a=nordicPageFingerprint(html,local);
  return a.canonical===local&&a.title==="Pool, gym & bastu på fjällhotellet | Ramundberget"&&a.headings.includes("Pool, gym & bastu")&&a.text.includes("Även övriga besökare i Ramundberget är varmt välkomna att nyttja faciliteterna.")&&a.text.includes("Tidsbokning gäller för både hotellgäster och övriga besökare och görs i receptionen på Hotell Fjällgården under våra öppettider.")&&a.text.includes("Vänligen notera att det under högsäsongsveckor kan vara begränsad tillgång för icke hotellgäster under eftermiddag & kväll.")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.relaxArea:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.relaxArea:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectRamundbergetRelax(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifyRamundbergetRelax],[regional,verifyRamundbergetRegional],[local,verifyRamundbergetPublic]]){
      live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verify(html)}catch{return false;}});
      if(live!==true)break;
    }
  }
  const value=live===true?{available:true,source:{url,checkedAt:stamp},guidance:note}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
