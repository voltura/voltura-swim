import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="lannalodge-spa";
const url="https://lannalodge.se/varmt-valkommen-till-vart-nya-spa-pa-lanna-lodge/";
const receipt="2027-01-02T00:25:09.522Z";
const digest="66f84e61d877ec8549fd7b62f157066bd939342e84f00454878c2e08504d5cf9";
const proof=["Varmt välkommen till Lanna Lodge Spa","Spat har sittningar varje dag klockan 08–11, 14–16, 16–18 och 18–20.","På morgonspat klockan 08–11 är även barn välkomna."];
const validTo="2027-03-31";
const fits=(f,s)=>f?.id==="lannalodge"&&f.name==="Lannalodge Spa & Bastuvärld"&&f.operator==="Lannalodge"&&f.municipalityCode==="1814"&&s?.id===id&&s.name==="Lannalodge Spa & Bastuvärld"&&s.address==="Lanna Golfbana 4"&&s.environment==="mixed"&&s.reservationOnly===true&&s.website==="https://lannalodge.se/spapaket/";
const owns=g=>g?.source?.url===url&&g.label==="Spa – bokningsbara sittningar";
const checked=g=>g?.source?.checkedAt;
const groups=s=>(s?.hours??[]).filter(owns);
export function lannalodgeHoursMatch(a){
 return a.canonical===url&&a.digest===digest&&proof.every(p=>a.text.includes(p));
}
export function lannalodgeHoursPages(f,s,today){
 return fits(f,s)&&today<=validTo?[{url,keys:["hours"],validTo}]:[];
}
function group(verifiedAt){
 const source={url,checkedAt:verifiedAt};
 const slots=[{start:480,end:660,restricted:true,publicBookable:true,note:"Barn är också välkomna till morgonspat."},{start:840,end:960,restricted:true,publicBookable:true},{start:960,end:1080,restricted:true,publicBookable:true},{start:1080,end:1200,restricted:true,publicBookable:true}];
 return {label:"Spa – bokningsbara sittningar",kind:"swim",facilityOnly:true,weeklyBookingSlots:true,week:Array.from({length:7},()=>slots.map(s=>({...s}))),source,notes:["Dagspa på förbokningsbara sittningar, inte drop-in eller garanterad plats. Barn är även välkomna kl. 08–11; se övriga aktuella åldersvillkor vid bokning. Beach Club är en separat produkt."]};
}
export async function refreshLannalodge130Hours(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);
 if(!Number.isFinite(now)||now<Date.parse(receipt))return false;
 const f=facilities.find(f=>f.id==="lannalodge"),s=f?.sections?.find(s=>s.id===id);
 if(!fits(f,s))return false;
 const prior=previous?.get(id);
 const remove=()=>{
  const existing=groups(s);
  if(!existing.length)return false;
  s.hours=s.hours.filter(g=>!owns(g));
  if(s.sources?.hours?.url===url){
   // Do not infer a replacement source or erase another timetable.
   const other=s.hours.find(g=>g.kind==="swim"&&g.source);
   s.sources.hours=other?.source??{url:s.website,checkedAt:""};
  }
  return true;
 };
 if(today>validTo)return remove();
 if((s.hours??[]).some(g=>g.kind==="swim"&&!owns(g)))return remove();
 const previousOwned=fits(f,prior)?groups(prior):[];
 const at=[...groups(s),...previousOwned].map(checked).filter(t=>Date.parse(t)>=Date.parse(receipt)&&Date.parse(t)<=now).sort().at(-1)??receipt;
 let verifiedAt=at;
 if(now-Date.parse(at)>=23*3600000){
  let mismatch=false;
  const confirmed=await trySource(url,async()=>{
   const html=await fetchOfficial(url);
   try{if(lannalodgeHoursMatch(nordicPageFingerprint(html,url)))return true;}catch{/* changed parser */}
   mismatch=true;throw Error("Changed Lannalodge booking announcement; review exact sittings");
  });
  if(mismatch)return remove();
  if(confirmed===true)verifiedAt=stamp;
 }
 const next=group(verifiedAt);
 s.hours=[...(s.hours??[]).filter(g=>!owns(g)),next];
 s.sources??={};s.sources.hours=next.source;
 return true;
}
