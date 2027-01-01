import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const day="https://www.djuronaset.com/spa/dagspa/",spa="https://www.djuronaset.com/spa/",family="https://www.djuronaset.com/spa/spa-med-barn/";
const id="djuronaset",extra="Ytterligare infinitypool",cold="Kall källa (utomhus)";
const oldNote="Normalt 16-årsgräns. Barn är välkomna på utvalda tider under lov. Infinitypoolen har 4-årsgräns.";
const inventoryNote="Djurönäset har två varma infinitypooler utomhus. Båda anges hålla 37 °C. Den kalla källan utomhus är ett separat kallbad, inte isduschen.";
const familyNote="Normalt 16-årsgräns i hela spaet. Under bokningsbara familjetider på skollov gäller 4-årsgräns i den nedre infinitypoolen och den kalla källan, medan den övre infinitypoolen har 16-årsgräns. Se valt pakets aktuella datum och villkor.";
const checks=[
 [day,"Dagspa i Stockholms skärgård | Djurönäset","Dagspa i Stockholms skärgård",["Bada i de 37-gradiga infinitypoolerna","Här finns simbassäng, fotbad, bastulandskap och isdusch, och ute väntar de två varma infinitypoolerna med utsikt över skärgården och den nya kalla källan."]],
 [spa,"Spa på Värmdö i Stockholms skärgård | Djurönäset","Spa i Stockholms skärgård",["Vår uppskattade infinitypool har fått sällskap av ytterligare en varm infinitypool, nedsänkt bland skärgårdsklipporna.","Vårt spa erbjuder två varma infinitypooler","Sjunk ner i det varma vattnet, som håller 37 grader,","Även den håller 37 grader,"]],
 [family,"Spa med barn på Värmdö i Stockholms skärgård | Djurönäset","Spa med barn i Stockholms skärgård",["Under skolloven är även barn under 16 år välkomna i spa på utvalda tider.","Åldersgränsen är 4 år i den nedre infinitypoolen och den kalla källan, och 16 år i den övre infinitypoolen.","All övrig tid är det 16-årsgräns i spa."]]
];
export function verifyDjuronasetInventory(html,url){
 const rule=checks.find(x=>x[0]===url);if(!rule)return false;
 const a=nordicPageFingerprint(html,url);
 return a.canonical===url&&a.title===rule[1]&&a.headings.length===1&&a.headings[0]===rule[2]&&rule[3].every(s=>a.text.includes(s));
}
function fits(s){
 return s?.id===id&&s.name==="Djurönäset"&&s.website===day&&s.address==="Seregårdsvägen 1"&&s.environment==="mixed"&&Array.isArray(s.pools)&&
  s.pools.filter(p=>p.name==="Simbassäng"&&p.length===25&&p.kind==="lap").length===1&&s.pools.filter(p=>p.name==="Infinitypool"&&p.kind==="leisure"&&!p.quantity).length===1&&
  (s.pools.length===2||s.pools.length===4&&s.pools.filter(p=>p.name===extra&&p.kind==="leisure").length===1&&s.pools.filter(p=>p.name===cold&&p.kind==="leisure").length===1);
}
function owned(s){return fits(s)&&s.pools.length===4&&s.pools.find(p=>p.name===extra)?.temperatureSource?.url===spa&&s.visit?.notes.includes(inventoryNote);}
export async function collectDjuronasetInventory(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(f.id!==id||f.name!=="Djurönäset"||f.operator!=="Djurönäset"||f.municipalityCode!=="0120"||f.sections.length!==1||!fits(s)||!Number.isFinite(now))return f;
 let live;
 for(const [u] of checks){
  live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verifyDjuronasetInventory(html,u)}catch{return false;}});
  if(live!==true)break;
 }
 // A reviewed second permanent pool and separate cold plunge do not vanish
 // after a transient page failure or copy edit. Keep the prior observation
 // (and its original check time); never overwrite independent extra facts.
 const prior=[s,previous].filter(owned).find(x=>Date.parse(x.pools.find(p=>p.name===extra).temperatureSource.checkedAt)<=now);
 if(live!==true&&!prior)return f;
 const base=s.pools.filter(p=>p.name!==extra&&p.name!==cold);
 const currentSecond=s.pools.find(p=>p.name===extra),priorSecond=prior?.pools.find(p=>p.name===extra);
 const independent=currentSecond?.temperatureSource&&currentSecond.temperatureSource.url!==spa;
 const original=base.find(p=>p.name==="Infinitypool"),exact37=p=>Array.isArray(p?.temperature)&&p.temperature.length===2&&p.temperature.every(x=>x===37);
 if(original.temperatureSource&&original.temperatureSource.url!==spa&&!exact37(original)||
    independent&&!exact37(currentSecond)||currentSecond?.temperatureMinimumSource||currentSecond?.temperatureApproximate!==undefined||currentSecond?.temperatureRangeApproximate!==undefined)return f;
 const second=live===true&&!independent?{...(currentSecond??priorSecond??{name:extra,kind:"leisure"}),temperature:[37,37],temperatureSource:{url:spa,checkedAt:stamp}}:currentSecond??priorSecond;
 const third=s.pools.find(p=>p.name===cold)??prior?.pools.find(p=>p.name===cold)??{name:cold,kind:"leisure"};
 if(!second)return f;
 const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>![oldNote,inventoryNote,familyNote].includes(n)),links=[...v.links];
 notes.push(inventoryNote);
 const oldTime=Date.parse(priorSecond?.temperatureSource.checkedAt);
 if(live===true||live===undefined&&prior?.visit.notes.includes(familyNote)&&now-oldTime>=0&&now-oldTime<14*86400000)notes.push(familyNote);
 for(const l of [{title:"Djurönäsets två infinitypooler och kalla källa",url:spa},{title:"Spa med barn – åldersgränser för respektive pool",url:family}]){
  if(!links.some(x=>x.url===l.url))links.push(l);
 }
 return {...f,sections:[{...s,pools:[...base,second,third],visit:{...v,notes,links}}]};
}
