import {createHash} from "node:crypto";
import {getDocumentProxy} from "unpdf";
import {isDeepStrictEqual} from "node:util";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
const id="fi-lahden-uimahalli",name="Lahden uimahalli";
const list="https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/";
const own=list+"lahden-uimahalli/";
const point=[60.98412795051841,25.640366027307817];
const day="2027-02-20",at="2027-01-01T09:55:33.094Z";
export const lahtiClosureProof={url:"https://www.lahti.fi/app/uploads/2026/12/uimahallien-aukioloajat-1.1.2027-11.12.2026.pdf",
  checkedAt:at,digest:"49f5fcdc2ba6c941ed912208671691d8c66495852813c9854d7dfd461332a763"};
const source={url:lahtiClosureProof.url,checkedAt:at};
const label="Kaupungin 1.1.2027 alkaen voimassa olevassa uimahallien PDF-aikataulussa Lahden uimahalli on 20.2.2027 suljettu. Tarkista mahdolliset muutokset hallin omalta verkkosivulta.";
const records=["swim","entry"].map(kind=>({from:day,to:day,kind,intervals:[],label}));
const ownRecord=e=>records.some(r=>isDeepStrictEqual(e,r));
function identity(f,s){
 return f?.id===id&&f.name===name&&f.operator==="Lahti"&&f.municipalityCode==="398"&&f.sections.length===1&&f.sections[0]===s&&
   s.id===id&&s.name===name&&s.website===list&&s.environment==="indoor"&&s.address==="Svinhufvudinkatu 8, 15110 LAHTI"&&
   isDeepStrictEqual(s.location,point)&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/505877"&&
   !f.upcoming&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!s.closure;
}
export async function verifyLahtiClosurePdf(bytes,expected=lahtiClosureProof.digest){
 if(!(bytes instanceof Uint8Array)||bytes.length<5||bytes.length>250_000||Buffer.from(bytes.subarray(0,5)).toString()!=="%PDF-"||
   createHash("sha256").update(bytes).digest("hex")!==expected)throw Error("Lahti PDF changed");
 const document=await getDocumentProxy(Uint8Array.from(bytes),{verbosity:0,isEvalSupported:false});
 if(document.numPages!==2)throw Error("Lahti PDF layout changed");
 const p=await document.getPage(1),content=await p.getTextContent(),rows=[];
 for(const item of content.items){if(!("str" in item))continue;const text=item.str.trim();if(item.transform[4]<300&&text)rows.push(text);}
 p.cleanup();
 // The closure must occur in the public hall exceptions column, not the
 // adjacent gym-only exceptions. This exact edition is January onward.
 if(!rows.includes("Lahden uimahallien aukioloajat")||!rows.includes("1.1.2027 alkaen")||
   rows.filter(text=>text==="20.2. Lahden uimahalli suljettu").length!==1)throw Error("Lahti public closure evidence changed");
 return expected;
}
export async function readLahtiClosurePdf(fetchImpl){
 const r=await fetchSourceResponse(lahtiClosureProof.url,{headers:{accept:"application/pdf"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==lahtiClosureProof.url||r.headers.get("content-type")?.split(";")[0]!=="application/pdf"){
  await r.body?.cancel();throw Error("Lahti PDF unavailable");
 }
 return verifyLahtiClosurePdf(await readSourceResponse(r,"bytes"));
}
export function applyLahtiFebruaryClosure(candidate,checkedAt){
 if(candidate.market!=="fi"||!Number.isFinite(Date.parse(checkedAt))||Date.parse(checkedAt)<Date.parse(at))return false;
 const f=candidate.facilities.find(f=>f.id===id),s=f?.sections[0];
 if(!identity(f,s))return false;
 const supplement=s.sources.hoursSupplement;
 // After the exact date retire only our own closure records and source;
 // ordinary programme or independently reviewed exceptions are untouched.
 if(new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Helsinki",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(checkedAt))>day){
  if(!isDeepStrictEqual(supplement,source))return false;
  s.exceptions=s.exceptions.filter(e=>!ownRecord(e));
  delete s.sources.hoursSupplement;return true;
 }
 if(supplement&&!isDeepStrictEqual(supplement,source)||s.sources.specialHours||s.sources.hoursExceptions||
   ![list,own].includes(s.sources.hours?.url)||!Number.isFinite(Date.parse(s.sources.hours?.checkedAt))||
   Date.parse(s.sources.hours.checkedAt)>Date.parse(checkedAt))return false;
 const currentKinds=s.hours.filter(h=>h.validFrom<=day&&h.validTo>=day&&[list,own].includes(h.source?.url)&&
   Date.parse(h.source.checkedAt)<=Date.parse(checkedAt)&&["swim","entry"].includes(h.kind));
 if(currentKinds.length!==2||new Set(currentKinds.map(h=>h.kind)).size!==2)return false;
 const overlaps=s.exceptions.filter(e=>e.from<=day&&e.to>=day&&!ownRecord(e));
 if(overlaps.length||s.holidays?.length)return false;
 const missing=records.filter(r=>!s.exceptions.some(e=>isDeepStrictEqual(e,r)));
 if(!missing.length&&isDeepStrictEqual(supplement,source))return false;
 s.exceptions.push(...structuredClone(missing));s.sources.hoursSupplement={...source};return true;
}
