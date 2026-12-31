import {createHash} from "node:crypto";
import {sourceChecks} from "./source-response.mjs";

// The public Bøler course page loads these read-only JSON GETs in a normal
// browser. This is the displayed course catalogue, not registration or an
// authenticated API. Pin only this venue and two explicitly reviewed groups.
export const badenymfeneBolerUrl="https://badenymfene.no/kurs/b%C3%B8ler-bad";
const api="https://badenymfene-api.lemonground-6d266a60.northeurope.azurecontainerapps.io/api/v1";
const placeId="666a165199c0660351d940cf";
const placesUrl=api+"/places?v=l";
const coursesUrl=api+"/courses?pId="+placeId;
const maxBytes=65_536;
const reviewed=[
  ["6a7db17d2c12c4278f9b852a","2-12 mnd","Nybegynner","2027-01-12","2027-03-09",8],
  ["6b211ee9f2a2bdef3d990eb3","0-12 mnd","Nybegynner","2027-03-18","2027-05-13",7],
];
const iso=value=>typeof value==="string"&&/^2027-\d\d-\d\dT\d\d:\d\d:\d\d\.000Z$/u.test(value)&&Number.isFinite(Date.parse(value));

export function badenymfeneBolerArticle(payload,url){
  if(url!==badenymfeneBolerUrl||typeof payload!=="string"||Buffer.byteLength(payload)>2*maxBytes)throw Error("Unexpected public swimming catalogue");
  let data;
  try{data=JSON.parse(payload);}catch{throw Error("Invalid public swimming catalogue");}
  return projectBoler(data?.places,data?.courses);
}
function projectBoler(places,courses){
  if(!Array.isArray(places)||places.length>100||!Array.isArray(courses)||courses.length>100)throw Error("Unexpected public swimming catalogue");
  const matches=places.filter(p=>p?._id===placeId);
  const p=matches[0];
  // The provider uses Bølerlia 3B and the municipal pool uses 3D;
  // the two registered addresses are adjacent (~13 m). The named venue
  // explicitly describes itself as the municipal Bøler bad.
  if(matches.length!==1||p.name!=="Bøler bad"||p.address!=="Bølerlia 3B"||p.zipCode!=="0691"||p.place!=="Oslo"||
     typeof p.info!=="string"||!p.info.includes("Bøler bad er et kommunalt bad")||
     !p.info.includes("https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/billettpriser-for-badene"))
    throw Error("Public swimming venue identity changed");
  const proof=reviewed.map(([id,age,level,start,end,count])=>{
    const candidates=courses.filter(c=>c?.id===id),c=candidates[0];
    if(candidates.length!==1||c.place?._id!==placeId||c.participantsAge!==age||c.experienceLevel!==level||
       !Array.isArray(c.dates)||c.dates.length!==count||!c.dates.every(iso)||
       c.startDate!==Date.parse(c.dates[0])||!c.dates[0].startsWith(start)||!c.dates.at(-1).startsWith(end)||
       c.dates.some((date,i)=>i>0&&Date.parse(date)<=Date.parse(c.dates[i-1])))
      throw Error("Public swimming course or dates changed");
    // Omit volatile capacity, prices and all participant/instructor/contact
    // fields. Only the exact public course identity and dates are retained.
    return [id,age,level,c.dates];
  });
  const digest=createHash("sha256").update(JSON.stringify([badenymfeneBolerUrl,placeId,p.name,p.address,p.zipCode,p.place,proof])).digest("hex");
  return {digest,text:"Badenymfene babysvømming – Bøler bad, Oslo | "+reviewed.map(([,age,level,start,end])=>[age,level,start,end].join(" | ")).join("\n")};
}

async function fetchJson(url,fetchImpl){
  const r=await fetchImpl(url,{headers:{accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(10_000)});
  sourceChecks.publish({key:badenymfeneBolerUrl,status:r.status,ok:r.ok});
  if(r.status!==200||r.url!==url||r.headers.has("refresh")||
     !/^application\/json(?:;|$)/iu.test(r.headers.get("content-type")??"")||
     Number(r.headers.get("content-length"))>maxBytes||!r.body){
    await r.body?.cancel();throw Error("Unverified public swimming catalogue response");
  }
  const reader=r.body.getReader(),parts=[];let bytes=0;
  try{
    for(let read=await reader.read();!read.done;read=await reader.read()){
      bytes+=read.value.byteLength;if(bytes>maxBytes){await reader.cancel();throw Error("Public swimming catalogue exceeded its size limit");}
      parts.push(read.value);
    }
    try{return JSON.parse(Buffer.concat(parts,bytes).toString("utf8"));}catch{throw Error("Invalid public swimming catalogue");}
  }finally{reader.releaseLock();}
}
export async function fetchBadenymfeneBoler(url,fetchImpl=globalThis.fetch){
  if(url!==badenymfeneBolerUrl)throw Error("Unknown public swimming catalogue");
  const [places,courses]=await Promise.all([fetchJson(placesUrl,fetchImpl),fetchJson(coursesUrl,fetchImpl)]);
  return projectBoler(places,courses);
}
