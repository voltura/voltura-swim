import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// The regional visitor bureau's November 2026 free-bathing guide and
// Strawberry's current exact named bathing listing support this policy.
// The municipality and the October 2026 local article are both directly
// reachable by the recurring collector; require the reviewed editions.
export const sorengaAdmissionUrl="https://osloposten.net/marka-og-fjorden/sorenga-sjobad/";
export const sorengaWebsite="https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad";
export const sorengaAdmissionProofs=[
  "Sørenga sjøbad er et gratis badested ytterst på Sørenga i Bjørvika",
  "Pris Gratis",
  "Gratis adgang og åpent gjennom alle årstider.",
  "Åpningstider, klokken 07:00–22:00",
];
const localDigest="8f93930121d0db6b5a8ba3edc4d631d3ff6ecbc113c8adb0b2495f174dfbee60";
const cityDigest="850eb097c44855f4c5b34ed3c387a21f7bdefab59d5f03fbd30b1939e27b278f";
const cityProofs=["50 meter langt åpent svømmebasseng med 8 baner",sorengaAdmissionProofs[3]];

export function sorengaAdmissionEvidence(url,local,city){
  if(url!==sorengaAdmissionUrl||local?.digest!==localDigest||city?.digest!==cityDigest||
    local?.canonical!==url||city?.canonical!==sorengaWebsite+"/"||
    local?.title!=="Sørenga sjøbad – åpningstider, basseng og regler – Osloposten"||
    city?.title!=="Sørenga sjøbad - Badeplasser - Oslo kommune"||
    !sorengaAdmissionProofs.slice(0,3).every(p=>local?.text?.includes(p))||
    !local?.text?.includes("Nettside oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad")||
    !cityProofs.every(p=>city?.text?.includes(p)))
    throw Error("Changed Sørenga free public bathing evidence");
  return Buffer.from(JSON.stringify([url,localDigest,sorengaWebsite,cityDigest,...sorengaAdmissionProofs]));
}

async function sourceArticle(url,fetchImpl){
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Unverified Sørenga bathing source");
  }
  return nordicPageFingerprint(await readSourceResponse(r,"text"),url);
}

export async function readSorengaAdmission(url,fetchImpl=globalThis.fetch){
  if(url!==sorengaAdmissionUrl)throw Error("Wrong Sørenga admission source");
  const [local,city]=await Promise.all([sourceArticle(url,fetchImpl),sourceArticle(sorengaWebsite,fetchImpl)]);
  return sorengaAdmissionEvidence(url,local,city);
}
