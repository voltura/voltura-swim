import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// Exact standing operator source for 2027 season. A weather-dependent
// approximate pool-area target, not a measured temperature or minimum.
// Independent west-coast camping destination inventory corroborates the
// three named pool areas (https://www.campingvastkust.se/camping-med-pool-pa-vastkusten/,
// normalized SHA256 4ecbc543c82e0365ef02a222949ebff554c580ff5244b2cd8b4aee066b9519c1,
// reviewed 2027-01-02T09:47:28.253Z). Keep child/other basin temperatures
// unknown; the singular published target is attached to the ordinary
// documented outdoor basin rather than making separate readings up.
export const daftoWater152={
 id:"dafto-resort-poolomrade",name:"Daftö Resorts poolområde",operator:"Daftö Resort",municipalityCode:"1486",address:"Dafter 1",
 url:"https://www.dafto.se/gora/poolomrade",title:"Camping med pool på Västkusten | Strömstad | Daftö",
 digest:"be58181f2f55164cf12a335c68f8d3c02920d7293834c746d48cd8a6aa657021",checkedAt:"2027-01-02T10:16:43.340Z",validTo:"2027-09-05",
 proofs:["Poolområdet är öppet mellan 21 maj till 5 september 2027.","Här finns tre pooler med piratskepp, vattenfall, vattenkanoner, rutschkana och utkikstorn.","Poolen är uppvärmd och förväntas hålla ca 25 grader, beroende på väder och vind kan temperaturen variera."],
 value:25
};
const r=daftoWater152;
const fits=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&Array.isArray(f.sections)&&f.sections.length===1&&s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.url&&s.environment==="outdoor"&&!s.reservationOnly;
const match=p=>p?.name==="Utomhusbassäng"&&p.kind==="leisure"&&p.length===25.5&&p.width===12.5;
const sourceOwn=s=>s?.url===r.url&&typeof s.checkedAt==="string"&&Date.parse(s.checkedAt)>=Date.parse(r.checkedAt)&&Object.keys(s).sort().join("|")==="checkedAt|url";
const own=p=>match(p)&&p.temperatureApproximate===r.value&&sourceOwn(p.temperatureSource)&&p.temperature===undefined&&p.temperatureMinimum===undefined&&p.temperatureMinimumSource===undefined&&p.temperatureRangeApproximate===undefined;
const hasOtherWater=p=>p&&["temperature","temperatureApproximate","temperatureMinimum","temperatureSource","temperatureMinimumSource","temperatureRangeApproximate"].some(k=>p[k]!==undefined)&&!own(p);
const complete=pools=>Array.isArray(pools)&&pools.filter(match).length===1&&pools.length===3&&
 pools.some(p=>p.name==="Äventyrsbassäng med piratskepp"&&p.kind==="leisure")&&pools.some(p=>p.name==="Barnbassäng"&&p.kind==="leisure");
export function verifyDaftoWater152(html){
 const a=nordicPageFingerprint(html,r.url);
 return a.canonical===r.url&&a.title===r.title&&a.digest===r.digest&&r.proofs.every(p=>a.text.includes(p));
}
export function swedishOutdoorWater152Pages(f,s,today){
 return fits(f,s)&&today<=r.validTo?[{url:r.url,keys:["temperature"],validTo:r.validTo}]:[];
}
export async function refreshSwedishOutdoorWater152(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp),first=Date.parse(r.checkedAt);
 if(!Number.isFinite(now)||now<first)return false;
 const f=facilities.find(f=>f.id===r.id),s=f?.sections?.[0];
 if(!fits(f,s)||!complete(s.pools))return false;
 const current=s.pools.find(match),prior=previous?.get(s.id),old=fits(f,prior)&&complete(prior.pools)?prior.pools.find(match):undefined;
 const remove=()=>{if(!own(current))return false;delete current.temperatureApproximate;delete current.temperatureSource;return true;};
 if(today>r.validTo)return remove();
 if(hasOtherWater(current)||hasOtherWater(old))return false;
 const at=[current,old].filter(own).map(p=>p.temperatureSource.checkedAt).filter(t=>Date.parse(t)<=now).sort().at(-1)??r.checkedAt;
 let verified=at;
 if(now-Date.parse(at)>=23*3600000){
  let mismatch=false;
  const result=await trySource(r.url,async()=>{
   const html=await fetchOfficial(r.url);
   try{if(verifyDaftoWater152(html))return true;}catch{/* changed source */}
   mismatch=true;throw Error("Changed Daftö 2027 pool target; review source");
  });
  if(mismatch)return remove();
  if(result===true)verified=stamp;
  else if(!own(current)&&!own(old))return false;
 }
 current.temperatureApproximate=r.value;
 current.temperatureSource={url:r.url,checkedAt:verified};
 return true;
}
