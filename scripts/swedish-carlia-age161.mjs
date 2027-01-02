import {bookvisitCalendarRules158,retainedBookvisit158,verifyBookvisit158} from "./swedish-bookvisit-calendar158.mjs";
// Native Jan 2 owner and exact current weekend/weekday daypass pages confirmed
// with verifyBookvisit158: raw owner a3ade72e92b75165b5d406656827675933fc335f1516db2d24da3af75f6833e6,
// category f473044e18387e086b6f3d2be9fb341849d1bc2e419364e91c11f02a6a1d121b,
// Weekend 75111b75864051577bb43a53f41bdf95f92b13b749b8e774f516e6e4f599c644,
// Weekday b6f8041c834a2cdbed558bc9d6ee29eef6edfd5d210484d193369d89d4d31fec.
// Both public products explicitly state the same 16+ age limit; hotel package
// wording independently corroborates the spa restriction, not a hotel age rule.
const id="carlia-spa-club-lagoon",website="https://www.carlia.com/sv/lagoon",rule=bookvisitCalendarRules158[id];
const source=rule.url,first="2027-01-02T14:19:00.000Z",validTo="2027-01-31";
const products=["2cab25c4-7f83-4bea-a1e9-88517ce76903","976ece7c-2232-4fe0-85b3-c35d212218c7"].map(p=>"https://booking.carlia.com/extras/"+p+"?channelid=d4ef2834-3082-4790-a6ba-9b3a8c903e30&langid=1");
const guidance="Båda publicerade dagspassen till Spa Club Lagoon (vardag och helg) har åldersgräns 16 år i målsmans sällskap. Därför erbjuds inte babysim inom det dokumenterade ordinarie offentliga spaerbjudandet. Uppgiften avser spaet, inte hela hotellet eller andra verksamheter.";
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name==="Spa Club Lagoon"&&f.operator==="Quality Hotel Carlia"&&f.municipalityCode==="1485"&&f.sections?.length===1&&s.name===f.name&&s.website===website&&s.address==="Norra Drottninggatan 26"&&s.environment==="indoor"&&s.reservationOnly===true;
const owned=a=>a?.available===false&&a.source?.url===source&&a.validTo===validTo&&a.guidance===guidance&&Date.parse(a.source.checkedAt)>=Date.parse(first);
export function carliaAgePages161(f,s,today){return matches(f,s)&&today>=first.slice(0,10)&&today<=validTo?[{url:source,keys:["babysim"],validTo}]:[]}
export async function refreshCarliaAge161(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(first))return false;
 const f=facilities.find(x=>x.id===id),s=f?.sections?.[0];if(!matches(f,s)||!s.amenities)return false;
 const a=s.amenities.babysim,p=previous?.get(id)?.amenities?.babysim;
 const remove=()=>{if(!owned(a))return false;s.amenities.babysim={available:null};return true};
 if([a,p].some(x=>owned(x)&&Date.parse(x.source.checkedAt)>now))return false;
 if(today>validTo)return remove();
 if(f.babysim&&(!f.babysim.validTo||f.babysim.validTo>=today)||[a,p].some(x=>typeof x?.available==="boolean"&&!owned(x)))return false;
 let at=[a,p].filter(owned).map(x=>x.source.checkedAt).filter(x=>Date.parse(x)<=now).sort().at(-1)??first;
 // The admission collector already validates both current daypass products.
 // Reuse only the exact, bounded observation, not an arbitrary price or note.
 const native=s.admission?.find(x=>retainedBookvisit158(rule,x,stamp,today));
 if(native&&Date.parse(native.checkedAt)>=Date.parse(at))at=native.checkedAt;
 if(now-Date.parse(at)>=23*3600000){
  let mismatch=false;
  const ok=await trySource(source,async()=>{const owner=await fetchOfficial(website),category=await fetchOfficial(source),pages=[];for(const url of products)pages.push(await fetchOfficial(url));
   try{verifyBookvisit158(id,owner,category,pages);return true}catch{mismatch=true;throw Error("Changed Carlia exact public daypass age terms")}});
  if(mismatch)return remove();
  if(ok===true)at=stamp;
 }
 const next={available:false,source:{url:source,checkedAt:at},validTo,guidance};
 if(JSON.stringify(a)===JSON.stringify(next))return false;
 s.amenities.babysim=next;return true;
}
export const carliaAgeReceipt161={id,source,first,validTo,guidance};
