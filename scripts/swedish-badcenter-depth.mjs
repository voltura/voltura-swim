import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="badcenter-norrkoping",name="Badcenter – Norrköping",site="https://badcenter.se/bassanger";
const aqua="https://badcenter.se/vattengympa",adult="https://badcenter.se/vuxensimskola";
const note="Varmvattenbassängens djup är enligt operatören cirka 1,25–1,50 m; alla deltagare kan inte bottna överallt.";
const rules=[
 [aqua,"Vattengympa i Norrköping – 33° varm bassäng | Badcenter","Vattengympa i Norrköping – effektiv och skonsam träning i varmt vatten","Vattendjupet i vår bassäng varierar mellan cirka 125 och 150 cm."],
 [adult,"Vuxensimskola i Norrköping – lär dig simma som vuxen | Badcenter","Vuxensimskola i Norrköping – lär dig simma i varmt vatten","Bassängdjup 125–150 cm Djupet varierar, så alla kan inte bottna överallt."]
];
export function verifyBadcenterDepth(html,index){
 const [url,title,heading,reading]=rules[index],a=nordicPageFingerprint(html,url);
 return a.canonical===url&&a.title===title&&a.headings.length===1&&a.headings[0]===heading&&
  a.text.includes("Badcenter, Lindövägen 17, 602 28 Norrköping")&&a.text.includes(reading);
}
function fits(s){
 return s?.id===id&&s.name===name&&s.website===site&&s.address==="Lindövägen 17"&&s.environment==="indoor"&&s.pools?.length===1&&
  s.pools[0].name==="Varmvattenbassäng"&&s.pools[0].kind==="teaching";
}
const owned=s=>fits(s)&&s.sources?.poolMeasurements?.url===aqua&&s.pools[0].depth?.[0]===1.25&&s.pools[0].depth?.[1]===1.5;
const unrelated=s=>fits(s)&&(!owned(s)&&(s.pools[0].depth||s.pools[0].depthMaximum||s.pools[0].depthApproximate||s.sources?.poolMeasurements));
export async function collectBadcenterDepth(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!==name||f.operator!=="Badcenter i Norrköping AB"||f.municipalityCode!=="0581"||f.sections?.length!==1||!fits(s)||!Number.isFinite(now)||unrelated(s)||unrelated(previous))return f;
 const old=[s,previous].filter(owned).filter(x=>Number.isFinite(Date.parse(x.sources.poolMeasurements.checkedAt))&&Date.parse(x.sources.poolMeasurements.checkedAt)<=now)
  .sort((a,b)=>Date.parse(b.sources.poolMeasurements.checkedAt)-Date.parse(a.sources.poolMeasurements.checkedAt))[0];
 const checks=await Promise.all(rules.map(([url],i)=>trySource(url,async()=>verifyBadcenterDepth(await fetchOfficial(url),i))));
 const live=checks.every(v=>v===true),valid=live||checks.every(v=>v!==false)&&old&&now-Date.parse(old.sources.poolMeasurements.checkedAt)<7*86400000;
 const pool={...s.pools[0]},sources={...s.sources},visit={...(s.visit??{notes:[],links:[]})};
 if(valid){
  pool.depth=[1.25,1.5];sources.poolMeasurements=live?{url:aqua,checkedAt:stamp}:old.sources.poolMeasurements;
  visit.notes=[...new Set([...visit.notes,note])];
  for(const [url,title] of [[aqua,"Badcenter – uppgivet bassängdjup"],[adult,"Badcenter – bassängens djup för vuxensim"]])
   if(!visit.links.some(l=>l.url===url))visit.links=[...visit.links,{url,title}];
 }else if(owned(s)||owned(previous)){
  if(owned(s)){delete pool.depth;delete sources.poolMeasurements;}
  visit.notes=visit.notes.filter(n=>n!==note);
  visit.links=visit.links.filter(l=>!((l.url===aqua&&l.title==="Badcenter – uppgivet bassängdjup")||(l.url===adult&&l.title==="Badcenter – bassängens djup för vuxensim")));
 }else return f;
 return {...f,sections:[{...s,pools:[pool],sources,visit}]};
}
