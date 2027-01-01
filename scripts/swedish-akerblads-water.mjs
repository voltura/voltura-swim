import { createHash } from "node:crypto";
import { extractText } from "unpdf";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const id="akerblads-spa",name="Åkerblads Spa",poolName="Uppvärmd utomhuspool";
export const akerbladsWaterOwner="https://akerblads.se/spa/spa-paket-utan-logi/";
export const akerbladsWaterPdf="https://akerblads.se/static/acd1e7905764afc6b34dcd2590674cff/Rumsmapp-2026.pdf";
export const akerbladsWaterSource=akerbladsWaterPdf+"#page=3";
const reviewBy="2027-05-31";
const digest="8df3ee31deb1d2ae887ad43bb7125b99a2d6d661383f476c8a9fa760570f3e28";
const note="Utomhuskällan håller normalt 37 °C. Temperaturen sänks något under sommaren.";
const link={title:"Utomhuspoolens temperatur",url:akerbladsWaterSource};
const normal=v=>String(v??"").normalize("NFC").replace(/\s+/gu," ").trim();
const isPool=(p,n)=>p?.name===n&&p.kind==="leisure"&&(p.quantity??1)===1;
function fits(s){return s?.id===id&&s.name===name&&s.website===akerbladsWaterOwner&&s.environment==="mixed"&&s.address==="Sjögattu 2"&&s.pools?.length===3&&
  [poolName,"Inomhuspool","Hydromassagepool"].every(n=>s.pools.filter(p=>isPool(p,n)).length===1);}
function route(f,s){return f?.id===id&&f.name===name&&f.operator==="Åkerblads Hotell"&&f.municipalityCode==="2029"&&f.sections.length===1&&fits(s);}
export function verifyAkerbladsWaterOwner(html){
  const a=nordicPageFingerprint(html,akerbladsWaterOwner);
  return (!a.canonical||a.canonical===akerbladsWaterOwner)&&a.title==="Spa-paket utan logi - Åkerblads"&&a.headings.includes("Spa-paket utan logi")&&
    a.text.includes("bad i varm utomhuskälla (Ej öppen vid -15°C eller kallare), inomhuspool, hydromassagepool, bastu och relax i spaloungen eller i poolområdet")&&
    a.text.includes("Önskar ni besöka vårt SPA, utan att övernatta hos oss gäller följande entrépriser");
}
export function verifyAkerbladsPdfText(pages){
  if(!Array.isArray(pages)||pages.length!==16)return false;
  const cover=normal(pages[0]),text=normal(pages[2]),english=normal(pages[10]);
  return cover.includes("Sjögattu 2, 793 70 Tällberg")&&
    text.includes("Spa Gatutjärnen")&&text.includes("inomhuspool med hydromassagepool")&&
    text.includes("utomhuskällan med 37 gradigt vatten")&&
    text.includes("Under sommartid sänker vi denna temperatur något, och vintertid stänger vi den om minusgraderna blir för många")&&
    english.includes("During summer we lower this temperature slightly");
}
export async function verifyAkerbladsWaterPdf(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.byteLength>1_500_000||Buffer.from(bytes.subarray(0,5)).toString("ascii")!=="%PDF-"||
    createHash("sha256").update(bytes).digest("hex")!==digest)return false;
  const {text:pages}=await extractText(bytes.slice(),{mergePages:false});
  return verifyAkerbladsPdfText(pages);
}
function hasWater(p){return p&&(p.temperature!==undefined||p.temperatureApproximate!==undefined||p.temperatureRangeApproximate!==undefined||p.temperatureMinimum!==undefined||p.temperatureMinimumSource);}
function owns(p){return p?.temperatureSource?.url===akerbladsWaterSource;}
function usable(p,now){const t=Date.parse(p?.temperatureSource?.checkedAt);return owns(p)&&Number.isFinite(t)&&t<=now&&p.temperatureApproximate===37&&p.temperature===undefined&&p.temperatureRangeApproximate===undefined&&!p.temperatureMinimumSource&&p.temperatureMinimum===undefined;}
export async function collectAkerbladsWater(f,previous,stamp,today,fetchOfficial,trySource,verifyPdf=verifyAkerbladsWaterPdf){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!route(f,s)||!Number.isFinite(now))return f;
  const target=s.pools.find(p=>isPool(p,poolName)),prior=fits(previous)?previous.pools.find(p=>isPool(p,poolName)):undefined;
  const independent=p=>p&&(p.temperatureSource&&!owns(p)||!p.temperatureSource&&hasWater(p)||owns(p)&&!usable(p,now));
  if(independent(target))return f;
  if(independent(prior)){
    if(prior.temperatureSource&&!owns(prior)&&Number.isFinite(Date.parse(prior.temperatureSource.checkedAt))&&Date.parse(prior.temperatureSource.checkedAt)<=now&&!hasWater(target)&&!target.temperatureSource){
      const updated={...target};for(const key of ["temperature","temperatureApproximate","temperatureRangeApproximate","temperatureMinimum","temperatureSource","temperatureMinimumSource"])if(prior[key]!==undefined)updated[key]=prior[key];
      return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?updated:p)}]};
    }
    return f;
  }
  const old=[target,prior].filter(p=>usable(p,now)).sort((a,b)=>Date.parse(b.temperatureSource.checkedAt)-Date.parse(a.temperatureSource.checkedAt))[0];
  const recent=old&&now-Date.parse(old.temperatureSource.checkedAt)<7*86400000;
  let live;
  if(today>reviewBy)live=false;
  else if(!recent){
    const read=async(url,fn)=>{try{return await trySource(url,fn);}catch{return undefined;}};
    live=await read(akerbladsWaterOwner,async()=>verifyAkerbladsWaterOwner(await fetchOfficial(akerbladsWaterOwner)));
    if(live===true)live=await read(akerbladsWaterPdf,async()=>verifyPdf(await fetchOfficial(akerbladsWaterPdf,"bytes")));
  }
  // Existing visitor prose is independent of this structured source rule.
  // Expiry or a changed source retires only the structured temperature we own.
  const source=live===true?{url:akerbladsWaterSource,checkedAt:stamp}:
    live===undefined&&old&&now-Date.parse(old.temperatureSource.checkedAt)<14*86400000?old.temperatureSource:undefined;
  if(!source){
    if(!owns(target))return f;
    const updated={...target};delete updated.temperatureApproximate;delete updated.temperatureSource;
    return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?updated:p)}]};
  }
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.includes(note)?visit.notes:[...visit.notes,note],
    links=visit.links.some(l=>l.url===link.url)?visit.links:[...visit.links,link];
  return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?{...p,temperatureApproximate:37,temperatureSource:source}:p),visit:{...visit,notes,links}}]};
}
