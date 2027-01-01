import {createHash} from "node:crypto";
import {sourceChecks} from "./source-response.mjs";
import {reviewedFilterArticles} from "./reviewed-filter-articles.mjs";

const origin="https://historical.api.jobtechdev.se/ad/";
const normalize=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const specs=[
  {id:"31a846894d6195e4408094366e6e3158bf55b116",headline:"Bad- och idrottshallsarbetare till Heby Arena, vikariat 75%",employer:"Heby kommun",organization:"2120002049",published:"2026-09-17T11:23:27",deadline:"2026-09-25T23:59:59",proof:"vilket innefattar kassa/kiosk, gym och simhall.",required:["perioden 1 oktober 2026 till 26 februari 2027","Här finns simhall, ett välutrustat gym och sporthallar som allmänheten kan hyra."]},
  {id:"352412ba1a7cc8a63ac736447e70ef4f6e4d3a19",headline:"Badmästare till Råneå badhus",employer:"Luleå kommun",organization:"2120002742",published:"2026-11-19T10:15:24",deadline:"2026-12-06T23:59:59",proof:"Café och försäljning: I arbetet ingår även att arbeta i vår caféverksamhet",required:["Råneå badhus bemannas av en medarbetare i taget","Tjänsten är en tillsvidare anställning"]},
];
const byUrl=new Map(specs.map(s=>[origin+s.id,s]));
export function jobtechCafeArticle(payload,url){
  const pin=byUrl.get(url);
  if(!pin||typeof payload!=="string"||Buffer.byteLength(payload)>65536)throw Error("Unexpected reviewed municipal job advertisement");
  let a;try{a=JSON.parse(payload);}catch{throw Error("Invalid reviewed municipal job advertisement");}
  if(a.id!==pin.id||typeof a.headline!=="string"||normalize(a.headline)!==pin.headline||
    a.employer?.name!==pin.employer||a.employer?.organization_number!==pin.organization||
    a.publication_date!==pin.published||a.application_deadline!==pin.deadline||
    typeof a.description?.text!=="string"||!a.description.text.trim()||a.description.text.length>16000)
    throw Error("Changed municipal job advertisement identity");
  const description=normalize(a.description.text);
  if(!description.includes(pin.proof)||pin.required.some(proof=>!description.includes(proof)))
    throw Error("Changed municipal job advertisement scope or timing");
  // Hash the current authored description and employer/date identity only.
  // Never publish or persist the original JSON, contact fields or description.
  const digest=createHash("sha256").update(JSON.stringify([url,pin.id,pin.headline,pin.employer,pin.organization,pin.published,pin.deadline,description])).digest("hex");
  return {url,digest,text:pin.proof};
}
export async function fetchJobtechCafeArticle(url,fetchImpl=globalThis.fetch){
  if(!byUrl.has(url))throw Error("Unknown reviewed municipal job advertisement");
  const res=await fetchImpl(url,{headers:{accept:"application/json","User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},redirect:"error",signal:AbortSignal.timeout(10000)});
  sourceChecks.publish({key:url,status:res.status,ok:res.ok});
  if(res.status!==200||res.url!==url||!/^application\/json(?:;|$)/iu.test(res.headers.get("content-type")??"")||Number(res.headers.get("content-length"))>65536||!res.body){
    await res.body?.cancel();throw Error("Unverified reviewed municipal job advertisement response");
  }
  const reader=res.body.getReader(),parts=[];let total=0;
  try{
    for(let r=await reader.read();!r.done;r=await reader.read()){
      total+=r.value.byteLength;if(total>65536){await reader.cancel();throw Error("Municipal job advertisement exceeded its size limit");}
      parts.push(r.value);
    }
    return jobtechCafeArticle(Buffer.concat(parts,total).toString("utf8"),url);
  }finally{reader.releaseLock();}
}
// Official Swedish Public Employment Service, CC0 public individual
// employer advertisements. Heby municipality also describes the ordinary
// arena kiosk in its facility booking terms:
// https://www.heby.se/kultur-och-fritid/idrott-motion-och-lek/hallar-och-bokningar
// Råneå municipal visitor page identifies the distinct ordinary indoor bath,
// not the nearby outdoor Rånepoolen, and current operation:
// https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/ranea-badhus.html
export const swedishJobtechCafeReviews=[
  {market:"se",sectionId:"heby-arena",facilityId:"heby-arena",key:"cafe",available:true,
    destination:["Heby Arena","Heby kommun","0331","Heby Arena","Littersbovägen 2","indoor",false],
    website:"https://www.heby.se/kultur-och-fritid/idrott-motion-och-lek/heby-arena",
    url:origin+specs[0].id,checkedAt:"2027-01-01T21:05:44.117Z",validTo:"2027-02-26",
    digest:"47f4754f7642ad308ca3324cecede58a3675476d6c2131da4527ec5fc0c7aa38",proof:specs[0].proof,
    guidance:"Heby kommuns bemanningsannons för oktober 2026–februari 2027 beskriver kassa/kiosk, gym och simhall i Heby Arenas ordinarie verksamhet. Kommunens hallbokning nämner också ordinarie kiosk. Exakta öppettider, sortiment och tillgång vid ett visst badpass är inte bekräftade."},
  {market:"se",sectionId:"ranea-badhus",facilityId:"ranea-badhus",key:"cafe",available:true,
    destination:["Råneå badhus","Luleå kommun","2580","Råneå badhus","Klapphällsstigen 9","indoor",false],
    website:"https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/ranea-badhus.html",
    url:origin+specs[1].id,checkedAt:"2027-01-01T21:05:44.186Z",validTo:"2027-03-31",
    digest:"4f74e2babedc90f4bfa9a95eedbe1463cd4b739950bcb4c2f2e6f737ccf6e329",proof:specs[1].proof,
    guidance:"Luleå kommuns badmästarannons för Råneå badhus i november 2026 beskriver försäljning i badets egen caféverksamhet. Exakta öppettider, sortiment och samtidig tillgång vid badpass är inte bekräftade. Detta avser inomhusbadet, inte utomhusbadet Rånepoolen."},
];
const projected=(a,url)=>{
  if(a?.url!==url||typeof a.digest!=="string"||typeof a.text!=="string")throw Error("Missing verified job advertisement projection");
  return a;
};
const collector=reviewedFilterArticles(swedishJobtechCafeReviews,projected,"swedishAmenities");
export const swedishJobtechCafePages=collector.pages;
export function refreshSwedishJobtechCafes(facilities,previousSections,_fetchOfficial,trySource,stamp,today,fetchImpl=globalThis.fetch){
  // Dedicated bounded JSON reader bypasses general source body monitoring.
  return collector.refreshSweden(facilities,previousSections,url=>fetchJobtechCafeArticle(url,fetchImpl),trySource,stamp,today);
}
