import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { kalkBookingPage } from "./kalk-spa-booking.mjs";
import { localClock, addDays } from "../src/availability.ts";

const id="kalk-spa-face-fairy",name="Kalk Spa by Face Fairy",site="https://www.kalkbyfacefairy.se/om-oss";
export const kalkGroupProduct="https://www.kalkbyfacefairy.se/behandlingar/hypopressiv-grupptraning-e89m";
const product="hypopressiv-grupptraning-e89m";
const booking="https://www.kalkbyfacefairy.se/boka?behandling="+product;
const note="Kalk erbjuder separat bokningsbar hypopressiv gruppträning (60 minuter). Se aktuell tillgänglighet hos operatören. Träningen bokas som separat produkt; ingen inkludering i spaentrén är bekräftad.";
const link={title:"Kalk – separat gruppträning",url:kalkGroupProduct};
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript,script,style";
const dateValid=d=>typeof d==="string"&&/^20\d{2}-\d{2}-\d{2}$/u.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function sectionFits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Kalkstensvägen 9"&&s.environment==="indoor"&&s.reservationOnly===true&&s.booking?.some(x=>x.url===kalkBookingPage);}
export function kalkGroupRoute(f,s){if(f.id===id&&f.name===name&&f.operator===name&&f.municipalityCode==="1280"&&f.sections.length===1&&sectionFits(s))return kalkGroupProduct;}
export function verifyKalkGroupProduct(html){
  const a=nordicPageFingerprint(html,kalkGroupProduct),$=load(html);
  if(a.canonical!==""||a.title!=="Hypopressiv gruppträning drop-in — Kalk spa by Face Fairy"||a.headings.length!==1||a.headings[0]!=="Hypopressiv gruppträning drop-in"||
     !["Träning Hypopressiv gruppträning drop-in","En lugn gruppklass där vi tränar hypopressiv träning tillsammans: andning, hållning, bäckenbotten och kroppsmedvetenhet i skonsamma positioner.","så du behöver inga förkunskaper.","prata med mig på KALK Spa","250 kr60 min"].every(p=>a.text.split(p).length===2))
    throw Error("Changed exact Kalk group training product");
  $(hidden).remove();
  const links=$("main a[href]").filter((_,x)=>$(x).text().trim()==="Boka den här tiden"&&new URL($(x).attr("href"),kalkGroupProduct).href===booking);
  if(links.length!==1)throw Error("Changed public group product booking link");
  return booking;
}
export function kalkGroupNextUrl(today){
  if(!dateValid(today))throw Error("Invalid Kalk group date");
  return "https://www.kalkbyfacefairy.se/api/nasta-tid?behandling="+product+"&datum="+today;
}
function slotMatches(slot,date){
  if(!slot||typeof slot.available!=="boolean"||typeof slot.startsAt!=="string"||!/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:00[.]000Z$/u.test(slot.startsAt)||
     typeof slot.localTime!=="string"||!/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(slot.localTime))return false;
  const time=new Date(slot.startsAt);
  if(!Number.isFinite(time.valueOf())||time.toISOString()!==slot.startsAt)return false;
  const {date:localDate,minute}=localClock(time),[h,m]=slot.localTime.split(":").map(Number);
  return localDate===date&&minute===h*60+m&&minute+60<=1440;
}
export function verifyKalkGroupNext(json,today,stamp=today+"T00:00:00.000Z"){
  if(!dateValid(today)||!Number.isFinite(Date.parse(stamp))||!json||Array.isArray(json)||typeof json.found!=="boolean")throw Error("Unrecognized Kalk group availability");
  if(!json.found)return false;
  if(!dateValid(json.date)||json.date<today||json.date>addDays(today,14)||!Number.isInteger(json.scannedDays)||json.scannedDays<1||json.scannedDays>15||
     json.availability?.open!==true||!Array.isArray(json.availability.slots)||json.availability.slots.length>96||
     !json.availability.slots.every(s=>slotMatches(s,json.date))||
     !json.availability.slots.some(s=>s.available===true&&s.startsAt===json.startsAt&&Date.parse(s.startsAt)>=Date.parse(stamp)))
    throw Error("No matching current Kalk group training slot");
  return true;
}
export async function fetchKalkGroupNext(url){
  const parsed=new URL(url);
  if(url!==kalkGroupNextUrl(parsed.searchParams.get("datum")??""))throw Error("Unrecognized Kalk group availability URL");
  const response=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!response.ok||response.url!==url||!/^application\/json\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("HTTP "+response.status+" for Kalk group availability");
  }
  const reader=response.body?.getReader();
  if(!reader)throw Error("Missing Kalk group availability response");
  const chunks=[];let bytes=0;
  try{for(let result=await reader.read();!result.done;result=await reader.read()){
    bytes+=result.value.byteLength;if(bytes>65536){await reader.cancel();throw Error("Kalk group response exceeds size limit");}
    chunks.push(result.value);
  }}finally{reader.releaseLock();}
  return new TextDecoder().decode(Buffer.concat(chunks,bytes));
}
function priorOwned(s,now){
  const v=sectionFits(s)?s.amenities?.classes:undefined;
  const t=Date.parse(v?.source?.checkedAt);
  return v?.available===true&&v.source?.url===kalkGroupProduct&&Number.isFinite(t)&&t<=now?v:undefined;
}
function isIndependent(s){const a=s?.amenities?.classes;return a?.source?.url&&a.source.url!==kalkGroupProduct&&Number.isFinite(Date.parse(a.source.checkedAt));}
export async function collectKalkGroupTraining(f,previous,stamp,today,fetchOfficial,trySource,readNext=fetchKalkGroupNext){
  const s=f.sections[0],now=Date.parse(stamp);
  if(!kalkGroupRoute(f,s)||!Number.isFinite(now)||!dateValid(today))return f;
  if(isIndependent(s))return f;
  if(sectionFits(previous)&&isIndependent(previous)){
    return {...f,sections:[{...s,amenities:{...s.amenities,classes:previous.amenities.classes}}]};
  }
  const prior=[priorOwned(s,now),priorOwned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  const read=async(url,fn)=>{try{return await trySource(url,fn)}catch{return undefined}};
  let live;
  if(!recent){
    const checked=await read(kalkGroupProduct,async()=>{
      const h=await fetchOfficial(kalkGroupProduct);
      try{verifyKalkGroupProduct(h);return true}catch{return false}
    });
    if(checked===false)live=false;
    if(checked===true){
      const u=kalkGroupNextUrl(today);
      live=await read(u,async()=>{
        const body=await readNext(u);
        if(typeof body!=="string"||Buffer.byteLength(body)>65536)throw Error("Invalid Kalk group response size");
        return verifyKalkGroupNext(JSON.parse(body),today,stamp);
      });
    }
  }
  // An empty next-slot search is not a permanent lack of classes. Retire
  // only our own prior positive on confirmed empty/changed evidence.
  const value=live===true?{available:true,source:{url:kalkGroupProduct,checkedAt:stamp},guidance:note}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  if(!value&&!prior&&!s.visit?.notes.includes(note))return f;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),links=visit.links.filter(l=>!(l.url===link.url&&l.title===link.title));
  if(value){notes.push(note);if(!links.some(l=>l.url===link.url))links.push(link);}
  return {...f,sections:[{...s,amenities:{...s.amenities,classes:value??{available:null}},visit:{...visit,notes,links}}]};
}
