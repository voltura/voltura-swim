import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="bjornbadet",name="Björnbadet",site="https://bjornrikeskiclub.se/bjornbadet";
const booking="https://boka.se/bjornrikeskiclub/om",destination="https://vemdalen.se/att-gora/aktivitetsguide/bjornbadet",cold="Kallbadtunna utomhus";
const note="Björnbadet har förutom inomhuspoolen och den varma utomhuspoolen en separat kallbadtunna utomhus enligt operatören och destinationens aktuella badinformation. Kallbadtunnans temperatur och mått är inte angivna.";
export const bjornbadetInventoryPages=[
 {url:site,title:"Björnrike Ski Club",headings:[],evidence:[
  "Njut av vår 6,5 × 12 meter stora pool med ett djup på 0,88 till 1,8 meter.",
  "Varmpool, 12 personer & kallbadtunna med IR-bastu inomhus intill."]},
 {url:booking,title:"Björnrike Ski Club - Om oss",headings:["Björnrike Ski Club"],evidence:[
  "Centralt i den nyrenoverade byggnaden finner ni Björnbadet. Vi erbjuder inomhuspool, 1 st varmpool & kallbadtunna utomhus"]},
 {url:destination,title:"Björnbadet | Aktivitetsguide Vemdalen",headings:["Björnbadet"],evidence:[
  "De erbjuder inomhuspool, 1 st varmpool & kallbadtunna utomhus och 2 st gemensamma bastu."]}
];
export function verifyBjornbadetInventory(html,p){
 const a=nordicPageFingerprint(html,p.url);
 return a.canonical===p.url&&a.title===p.title&&JSON.stringify(a.headings)===JSON.stringify(p.headings)&&p.evidence.every(v=>a.text.includes(v));
}
const one=(s,n)=>s.pools.filter(p=>p.name===n&&p.kind==="leisure"&&!p.quantity).length===1;
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Björnrike Björnvägen 100"&&s.environment==="mixed"&&
 Array.isArray(s.pools)&&one(s,"Inomhuspoolen")&&one(s,"Utomhuspoolen")&&(s.pools.length===2||s.pools.length===3&&one(s,cold));
const owned=s=>fits(s)&&s.pools.length===3&&s.visit?.notes.includes(note)&&s.visit.links.some(l=>l.url===destination);
export async function collectBjornbadetInventory(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!==name||f.operator!=="Björnrike Ski Club"||f.municipalityCode!=="2361"||f.sections.length!==1||!fits(s)||!Number.isFinite(now))return f;
 if(s.pools.length===3&&!owned(s))return f;
 const old=[s,previous].find(owned),age=now-Date.parse(old?.sources?.visit?.checkedAt);
 let live;
 if(!(old?.sources?.visit?.url===site&&age>=0&&age<7*86400000)){
  const checks=await Promise.all(bjornbadetInventoryPages.map(p=>trySource(p.url,async()=>{
   const html=await fetchOfficial(p.url);try{return verifyBjornbadetInventory(html,p)}catch{return false;}
  })));
  live=checks.every(v=>v===true);
 }
 if(live!==true&&!old)return f;
 const newPool=s.pools.find(p=>p.name===cold)??old?.pools.find(p=>p.name===cold)??{name:cold,kind:"leisure"};
 const pools=s.pools.length===3?s.pools:[...s.pools,newPool];
 const visit=s.visit??{notes:[],links:[]},links=[...visit.links];
 for(const l of [{title:"Björnbadets aktuella vattenmiljöer",url:site},{title:"Björnbadets bokningsinformation",url:booking},{title:"Vemdalen – Björnbadet",url:destination}])if(!links.some(x=>x.url===l.url))links.push(l);
 const sources={...s.sources};
 if(live===true&&(!sources.visit||sources.visit.url===site))sources.visit={url:site,checkedAt:stamp};
 else if(!sources.visit&&old?.sources?.visit?.url===site)sources.visit=old.sources.visit;
 return {...f,sections:[{...s,pools,visit:{...visit,notes:[...new Set([...visit.notes,note])],links},sources}]};
}
