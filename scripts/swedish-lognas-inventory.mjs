import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="lognas-gard-spa",name="Lögnäs Gård Spa",base="Uppvärmd utomhuspool";
const overview="https://www.lognasgard.se/spa/spa-oversikt",day="https://www.lognasgard.se/spa/dagspa";
const additions=["Bubbelpool","Japansk varm källa","Kalltunna (utomhus)"];
const note="Lögnäs Gård beskriver även en bubbelpool, en japansk varm källa och en separat kalltunna på terrassen. Exakta temperaturer, mått och tillgång vid ett valt spapass är inte bekräftade här.";
const checks=[
 [overview,"Spaöversikt & öppettider i Halland | Lögnäs Gård","Upptäck vårt spa i Halland på Lögnäs Gård",[
  "Två våningar fyllda med avkoppling väntar på vårt spa i Halland, mellan Laholm och Båstad.",
  "Sjunk ner i bubbelpoolen, varva värme och kyla i våra olika bastur och kallbad eller upptäck fotbad, japansk varm källa, tropiska duschar och isregn.",
  "Ta dig sedan ut på terrassen med kalltunna, varm utomhuspool, solstolar och sköna loungemöbler.",
  "Vi tar endast emot förbokade spabesök och erbjuder inte drop-in."]],
 [day,"DagSpa & KvällsSpa i Halland nära Båstad | Lögnäs Gård","DagSpa & KvällsSpa i Halland",[
  "Letar du efter dagspa i Halland eller spa nära Båstad? Upptäck våra olika spapaket för både dag och kväll och hitta det alternativ som passar dig bäst."]]
];
export function verifyLognasInventory(html,url){
 const r=checks.find(x=>x[0]===url);if(!r)return false;
 const a=nordicPageFingerprint(html,url);
 // Exact operator uses www in its public site and the identical non-www canonical.
 return a.canonical===url.replace("https://www.","https://")&&a.title===r[1]&&a.headings.length===1&&a.headings[0]===r[2]&&r[3].every(s=>a.text.includes(s));
}
function fits(s){
 return s?.id===id&&s.name===name&&s.website===day&&s.address==="Lögnäsvägen 62"&&s.environment==="mixed"&&Array.isArray(s.pools)&&
  s.pools.filter(p=>p.name===base&&p.kind==="leisure"&&!p.quantity).length===1&&
  (s.pools.length===1||s.pools.length===4&&additions.every(n=>s.pools.filter(p=>p.name===n&&p.kind==="leisure"&&!p.quantity).length===1));
}
function owned(s){
 return fits(s)&&s.pools.length===4&&s.visit?.notes.includes(note)&&s.visit.links.some(l=>l.url===overview)&&
  s.sources?.visit?.url===overview&&Number.isFinite(Date.parse(s.sources.visit.checkedAt));
}
export async function collectLognasInventory(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!==name||f.operator!=="Lögnäs Gård"||f.municipalityCode!=="1381"||f.sections.length!==1||!fits(s)||!Number.isFinite(now))return f;
 const prior=[s,previous].filter(owned).find(x=>Date.parse(x.sources.visit.checkedAt)<=now);
 let live;
 if(!prior||now-Date.parse(prior.sources.visit.checkedAt)>=7*86400000){
  for(const [u] of checks){
   live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verifyLognasInventory(html,u)}catch{return false;}});
   if(live!==true)break;
  }
 }
 // Permanent physical inventory does not disappear after an unavailable or
 // revised marketing page. Retain the old checked time and independent fields.
 if(live!==true&&!prior)return f;
 const pools=[s.pools.find(p=>p.name===base),...additions.map(n=>s.pools.find(p=>p.name===n)??prior?.pools.find(p=>p.name===n)??{name:n,kind:"leisure"})];
 const v=s.visit??{notes:[],links:[]},notes=v.notes.includes(note)?v.notes:[...v.notes,note],links=v.links.some(l=>l.url===overview)?v.links:[...v.links,{title:"Lögnäs Gårds spaöversikt och vattenmiljöer",url:overview}];
 const sources={...s.sources};
 if(!sources.visit||sources.visit.url===overview)sources.visit=live===true?{url:overview,checkedAt:stamp}:prior.sources.visit;
 return {...f,sections:[{...s,pools,visit:{...v,notes,links},sources}]};
}
