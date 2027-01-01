import { load } from "cheerio";
import { bookVisitProductRows, canonical, only, shownBookVisitNode, visible } from "./swedish-day-pass-hours.mjs";

const id="naas-fabriker-badhuset",name="Badhuset – Nääs Fabriker";
const owner="https://www.naasfabriker.se/hotell/badhuset/";
const listing="https://boka.naasfabriker.se/se/standalone-extras";
const path="/extras/73525d02-cff3-4d4f-be4f-bdb0e94395bb";
export const naasGymProduct="https://boka.naasfabriker.se/en"+path;
const swedishTitle="Dagpaket Badhus och middag måndag-fredag",englishTitle="Badhus day package dinner Monday-Friday";
const note="I Badhusets engelska bokningsbeskrivning för dagpaket med middag erbjuds träning i anläggningens utegym. Ingen tillgång till hotellets inomhusgym eller inkludering vid vanlig drop-in är bekräftad.";
const link={title:"Badhusets dagpaket med utegym (engelska)",url:naasGymProduct};
function fits(s){return s?.id===id&&s.name===name&&s.website===owner&&s.environment==="outdoor"&&s.address==="Spinnerivägen 1"&&s.booking?.some(x=>x.url===listing);}
export function naasDayGymRoute(f,s){if(f?.id===id&&f.name===name&&f.operator==="Nääs Fabriker"&&f.municipalityCode==="1441"&&f.sections.length===1&&fits(s))return naasGymProduct;}
export function verifyNaasDayGymOwner(html){
  const $=load(html);
  return canonical($,owner)&&only(visible($,"h1"),"Badhuset vid sjön Sävelången")&&visible($,'a[href="'+listing+'"]').toArray().some(x=>$(x).text().trim()==="Boka dagpaket");
}
export function verifyNaasDayGymListing(html){
  const $=load(html),a=$('a[href="/se'+path+'"]');
  return canonical($,listing.replace("/se/","/sv/"))&&shownBookVisitNode($,a,true)&&only(a.find("h2"),swedishTitle);
}
export function verifyNaasDayGymProduct(html){
  const $=load(html),rows=bookVisitProductRows($,naasGymProduct,englishTitle);
  return rows.includes(englishTitle+" Welcome to enjoy a relaxing day with us at Nääs Fabriker Hotell & Restaurang.")&&
    rows.some(r=>r.includes("Entrance to our Badhus with two warm outdoor pools and various sauna concepts"))&&
    rows.filter(r=>r==="Free workout at our outdoor gym").length===1&&
    rows.some(r=>/^DAY PACKAGE DINNER MONDAY-FRIDAY SEK [1-9]\d* INCLUDES$/u.test(r));
}
function independent(s){const a=s?.amenities?.gym;return a?.source?.url&&a.source.url!==naasGymProduct&&Number.isFinite(Date.parse(a.source.checkedAt));}
function owned(s,now){const a=fits(s)?s.amenities?.gym:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===naasGymProduct&&Number.isFinite(t)&&t<=now?a:undefined;}
export async function collectNaasDayGym(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!naasDayGymRoute(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(fits(previous)&&independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,gym:previous.amenities.gym}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    const read=async(url,fn)=>{try{return await trySource(url,async()=>fn(await fetchOfficial(url)));}catch{return undefined;}};
    live=await read(owner,verifyNaasDayGymOwner);
    if(live===true)live=await read(listing,verifyNaasDayGymListing);
    if(live===true)live=await read(naasGymProduct,verifyNaasDayGymProduct);
  }
  const value=live===true?{available:true,source:{url:naasGymProduct,checkedAt:stamp},guidance:note}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  if(!value&&!prior&&!s.visit?.notes.includes(note))return f;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),links=visit.links.filter(l=>!(l.url===link.url&&l.title===link.title));
  if(value){notes.push(note);if(!links.some(l=>l.url===link.url))links.push(link);}
  return {...f,sections:[{...s,amenities:{...s.amenities,gym:value??{available:null}},visit:{...visit,notes,links}}]};
}
