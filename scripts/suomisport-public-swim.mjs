import { createHash } from "node:crypto";
import { sourceChecks } from "./source-response.mjs";

// The organiser links this public, published course from its own website.
// The visible Sporttihaku event page loads the exact same-origin JSON GET.
// This is not the authenticated federation integration API. No registration,
// account, credentials or searches are used. Pin the one verified event.
const uuid="b041c848-a294-4c68-8061-747b2bc9df90";
export const savonlinnaPublicEvent="https://www.suomisport.fi/events/"+uuid;
const endpoint="https://www.suomisport.fi/api/v1/event/uuid/"+uuid;
const maxBytes=65_536;
const normalize=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();

export function suomisportSwimArticle(payload,url){
  if(url!==savonlinnaPublicEvent||typeof payload!=="string"||Buffer.byteLength(payload)>maxBytes)
    throw Error("Unexpected public swimming event");
  let event;
  try{event=JSON.parse(payload);}catch{throw Error("Invalid public swimming event");}
  if(event?.uuid!==uuid||event.visibility!=="PUBLIC"||event.status!=="PUBLISHED"||
     event.eventKind!=="CROWD_REGISTRATION"||event.name!=="Vauvauinti Kevät 2027 (SU 9:00-9:30)"||
     event.organizer?.name!=="Savonlinnan Uimaseura r.y."||
     event.location?.address!=="Uimahallinkatu 2, 57100 Savonlinna, Suomi"||
     event.start?.date!=="2026-12-05"||event.end?.date!=="2027-03-13"||
     typeof event.description!=="string"||!event.description.trim()||event.description.length>8_000)
    throw Error("Public swimming event changed");
  // Only the publicly visible event name, organiser, venue, registration
  // dates and description form the review. Dynamic vacancy/registration
  // counts and any other (e.g. contact/participant) fields are not retained,
  // logged, hashed or returned. Registration closure is not cancellation.
  const text=normalize(event.description);
  const digest=createHash("sha256").update(JSON.stringify([
    url,event.uuid,event.visibility,event.status,event.eventKind,
    event.name,event.organizer.name,event.location.address,event.start.date,event.end.date,text,
  ])).digest("hex");
  return {digest,text};
}

export async function fetchSuomisportSwimEvent(url,fetchImpl=globalThis.fetch){
  if(url!==savonlinnaPublicEvent)throw Error("Unknown public swimming event");
  const response=await fetchImpl(endpoint,{headers:{accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(10_000)});
  sourceChecks.publish({key:url,status:response.status,ok:response.ok});
  if(response.status!==200||response.url!==endpoint||
     !/^application\/json(?:;|$)/iu.test(response.headers.get("content-type")??"")||
     Number(response.headers.get("content-length"))>maxBytes||!response.body){
    await response.body?.cancel();
    throw Error("Unverified public swimming event response");
  }
  // Do not pass raw JSON through sourceBodies diagnostics/cache or disk.
  // Stream at most 64 KiB into memory, then return only the review projection.
  const reader=response.body.getReader(),parts=[];
  let bytes=0;
  try{
    for(let read=await reader.read();!read.done;read=await reader.read()){
      bytes+=read.value.byteLength;
      if(bytes>maxBytes){await reader.cancel();throw Error("Public swimming event exceeded its size limit");}
      parts.push(read.value);
    }
    return suomisportSwimArticle(Buffer.concat(parts,bytes).toString("utf8"),url);
  }finally{reader.releaseLock();}
}
