import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="maryhill-estate-pool-club",name="Maryhill Estate – Pool Club & Spa";
const site="https://maryhillestate.com/pool-club-spa/",english="https://maryhillestate.com/en/pool-club-spa/";
const baseNames=["Inomhuspool","Uppvärmd utomhuspool","Resort Pool"],addition="Ytterligare uppvärmd utomhuspool";
const note="Maryhill Estate beskriver tre uppvärmda bassänger året runt, varav en inomhus och därmed två utomhus, samt en separat stor Resort Pool som är öppen maj–september. Den andra uppvärmda utomhuspoolens exakta temperatur och mått är inte angivna. Kontrollera aktuellt tillträde före besök.";
export const maryhillInventorySources=[
 {url:site,title:"Pool Club & Spa | Maryhill Estate®",h1:"Pool Club & Spa i Skåne",evidence:[
  "Pool Club har tre uppvärmda pooler året runt, varav en inomhus. Sommartid (maj–sept) öppnar även vår stora resortpool utomhus.",
  "Ta ett simtag i inomhuspoolen eller bli omfamnad av 38 grader värme i poolen utomhus."]},
 {url:english,title:"Our Pool Club & Spa | Maryhill Estate in Glumslöv, Sweden",h1:"Pool Club & Spa in Sweden",evidence:[
  "Pool Club with 3 year-round heated pools and 1 that likes to keep it cool – naturally, lounge beds & fireplaces.",
  "Take a few laps in the indoor pool, or sink into the warm embrace of the 38-degree outdoor pool."]}
];
export function verifyMaryhillInventory(html,p){
 const a=nordicPageFingerprint(html,p.url);
 return a.canonical===p.url&&a.title===p.title&&a.headings.length===1&&a.headings[0]===p.h1&&p.evidence.every(v=>a.text.includes(v));
}
const one=(s,n)=>s.pools.filter(p=>p.name===n&&p.kind==="leisure"&&!p.quantity).length===1;
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Ålabodsvägen 193"&&s.environment==="mixed"&&s.reservationOnly===true&&
 Array.isArray(s.pools)&&baseNames.every(n=>one(s,n))&&(s.pools.length===3||s.pools.length===4&&one(s,addition));
const owned=s=>fits(s)&&s.pools.length===4&&s.visit?.notes.includes(note)&&s.visit.links.some(l=>l.url===english);
export async function collectMaryhillInventory(f,section,previous,stamp,swedishHtml,fetchOfficial,trySource){
 if(f.id!==id||f.name!==name||f.operator!=="Maryhill Estate"||f.municipalityCode!=="1282"||f.sections.length!==1||!fits(section)||!Number.isFinite(Date.parse(stamp)))return section;
 const old=[section,previous].find(owned);
 let swedish;
 if(swedishHtml!==undefined){try{swedish=verifyMaryhillInventory(swedishHtml,maryhillInventorySources[0])}catch{swedish=false;}}
 let verified;
 if(swedish===true)verified=await trySource(english,async()=>{
  const html=await fetchOfficial(english);
  try{return verifyMaryhillInventory(html,maryhillInventorySources[1]);}catch{return false;}
 });
 if(!(swedish===true&&verified===true)&&!(swedish!==false&&verified!==false&&old))return section;
 if(section.pools.length===4&&!owned(section))return section;
 const newPool=section.pools.find(p=>p.name===addition)??old?.pools.find(p=>p.name===addition)??{name:addition,kind:"leisure"};
 const pools=section.pools.length===4?section.pools:[...section.pools,newPool];
 const visit=section.visit??{notes:[],links:[]},links=[...visit.links];
 for(const l of [{title:"Maryhill Estates aktuella bassängbeskrivning",url:site},{title:"Maryhill Estates engelska bassängbeskrivning",url:english}])if(!links.some(x=>x.url===l.url))links.push(l);
 const sources={...section.sources};
 if((swedish===true&&verified===true)&&(!sources.visit||sources.visit.url===site))sources.visit={url:site,checkedAt:stamp};
 else if(!sources.visit&&old?.sources?.visit?.url===site)sources.visit=old.sources.visit;
 return {...section,pools,visit:{...visit,notes:[...new Set([...visit.notes,note])],links},sources};
}
