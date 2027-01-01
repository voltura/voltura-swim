import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// The current owner gallery contains a visible and explicitly described
// image of poolside loungers; the image itself was manually reviewed in
// memory on 1 January 2027. Do not retain image bytes. The separate English
// canonical page avoids disturbing the existing Danish tariff/pool rules.
export const kokkedalRestUrl="https://kokkedalslotcopenhagen.dk/wellness.en";
export const kokkedalRestPhoto="https://kokkedalslotcopenhagen.dk/optimized/b9a2996e6494-800.webp";
export const kokkedalRestDigest="be8d8a9efd3896800eb641746b92ae6b6063e734c6aae19f9cc0e37573771696";
export const kokkedalRestProof="Loungers and bathrobes beside the blue pool";
const articleDigest="ddb655c7e75bdb3d59bf909b6e935d94c1a2da64ac55aabe0fcf5601fcb534ff";
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function inspectKokkedalRestGallery(html) {
  const page=nordicPageFingerprint(html,kokkedalRestUrl),$=load(html);
  const photo=$("main#indhold.wellness-page section.wellness-gallery#sensory-shower figure.wellness-gallery-detail img[src]")
    .filter((_,e)=>$(e).attr("src")==="/optimized/b9a2996e6494-800.webp");
  if(page.canonical!==kokkedalRestUrl||page.title!=="Wellness & fitness · Kokkedal Slot Copenhagen, North Zealand"||
      page.headings.length!==1||page.headings[0]!=="Wellness at the castle."||$("base").length||photo.length!==1||
      $("img[src]").filter((_,e)=>$(e).attr("src")==="/optimized/b9a2996e6494-800.webp").length!==1||
      photo.attr("alt")!==kokkedalRestProof||photo.closest(hidden).length||photo.parents().addBack().toArray()
        .some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??""))||
      !page.text.includes("Reserve the pool area for private use, or book a treatment.")||
      !page.text.includes("Visits must always be booked in advance."))throw Error("Changed Kokkedal poolside rest gallery");
  return page.digest;
}

export async function readKokkedalRest(url,fetchImpl=fetch) {
  if(url!==kokkedalRestUrl)throw Error("Wrong Kokkedal wellness evidence URL");
  if(inspectKokkedalRestGallery(await fetchNordicSource(url,{fetchImpl,retries:0}))!==articleDigest)
    throw Error("Changed Kokkedal wellness article; review scope");
  const r=await fetchSourceResponse(kokkedalRestPhoto,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.url!==kokkedalRestPhoto||r.redirected||r.headers.has("refresh")||
      !/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Kokkedal poolside photo unavailable");
  }
  const reader=r.body?.getReader(),chunks=[];let total=0;
  if(!reader)throw Error("Missing Kokkedal poolside photo");
  try{for(let item=await reader.read();!item.done;item=await reader.read()){
    total+=item.value.byteLength;
    if(total>39156){await reader.cancel();throw Error("Changed Kokkedal poolside photo size");}
    chunks.push(item.value);
  }}finally{reader.releaseLock();}
  if(total!==39156)throw Error("Changed Kokkedal poolside photo size");
  // The article collector verifies the SHA-256 of these exact reviewed bytes.
  return Buffer.concat(chunks,total);
}
