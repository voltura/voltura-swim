import {createHash}from "node:crypto";
import {load}from "cheerio";
import {fetchNordicSource}from "./nordic-source-resilience.mjs";
import {fetchSourceResponse}from "./source-response.mjs";
import {nordicPageFingerprint}from "./nordic-page-fingerprint.mjs";

export const sauna85RestLocations="https://www.sauna85.dk/lokationer/";
const programme="https://www.sauna85.dk/saunagus/";
const prefix="https://www.sauna85.dk/wp-content/uploads/2026/04/";
export const sauna85RestReviews=[
 {slug:"amager",name:"Sauna85 Amager",address:"Yderlandsvej 1, 2300 København S",cardId:"3078706",image:"S85_Amager",imageClass:"wp-image-2465",alt:"Sauna85s lokation og faciliteter på Amager i københavn",size:68232,digest:"f1505163fcb6657c9ea54fc820b395906a751fa99ad437fad9a9baa671d22e7a",cardDigest:"28185c0a992fd111a1c8964793c9b17d465de331ddadc00a72a7ee7cdf0059e3",proof:"Beliggende i en hyggelig have væk fra støjen finder du separate omklædningsrum, kolde udendørs brusere og et forfriskende koldtvandsbad."},
 {slug:"nordvest",name:"Sauna85 Nordvest",address:"Rentemestervej 64, 2400 København NV",cardId:"f919533",image:"S85_Nordvest",imageClass:"wp-image-2464",alt:"Sauna85 lokation, sauna og faciliteter i Nordvest i København",size:78670,digest:"39aa216f25ab4161e8ff488b9d37e04e1b1e820006bbcf1ede8e4a872f315a81",cardDigest:"69ee2e42362950c550807cbb566d4f1a8caaf7b0da4e0f553984830d21b2663a",proof:"Beliggende i en baggård i København omfatter faciliteterne separate omklædningsrum, skabe (medbring din egen hængelås), kolde udendørs brusere og et koldtvandskar."},
].map(r=>({...r,url:prefix+r.image+"-768x512.webp"}));
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const fail=()=>{throw Error("Changed Sauna85 location rest evidence");};
export function inspectSauna85RestLocation(html,url){
 const spec=sauna85RestReviews.find(r=>r.url===url);if(!spec)fail();
 const $=load(html),card=$("#"+spec.slug),h=card.find("h3"),img=card.find("img."+spec.imageClass);
 if($("head > title").length!==1||$("head > title").text().trim()!=="Lokationer - Sauna85"||
    $("head > link[rel~=canonical i]").length!==1||$("head > link[rel~=canonical i]").attr("href")!==sauna85RestLocations||
    $("base,head meta[http-equiv=refresh i]").length||card.length!==1||card.attr("data-id")!==spec.cardId||
    JSON.parse(card.attr("data-settings")??"null")?.animation!=="fadeInUp"||h.length!==1||
    norm(h.text())!==spec.name.replace("Sauna85 ","")+", Sauna85"||img.length!==1||
    img.attr("src")!==prefix+spec.image+".webp"||img.attr("alt")!==spec.alt||
    (img.attr("srcset")??"").split(",").map(s=>s.trim()).filter(s=>s===url+" 768w").length!==1||
    img.closest(hidden).length||h.closest(hidden).length||
    img.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""))||
    !norm(card.text()).includes(spec.proof))fail();
 return createHash("sha256").update(norm(card.text())).digest("hex");
}
export function requireSauna85PauseProgramme(html){
 const p=nordicPageFingerprint(html,programme);
 if(p.canonical!==programme||!p.text.includes("Saunagus i Nordvest og Amager")||
    !p.text.includes("Pauserne bruges til at køle kroppen ned, gerne med et koldt bad, og til at genoplade med væske."))fail();
}
export async function readSauna85Rest(url,fetchImpl=fetch){
 const spec=sauna85RestReviews.find(r=>r.url===url);if(!spec)fail();
 if(inspectSauna85RestLocation(await fetchNordicSource(sauna85RestLocations,{fetchImpl,retries:0}),url)!==spec.cardDigest)fail();
 requireSauna85PauseProgramme(await fetchNordicSource(programme,{fetchImpl,retries:0}));
 const r=await fetchSourceResponse(url,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();fail();
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;if(!reader)fail();
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;if(total>spec.size){await reader.cancel();fail();}chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==spec.size)fail();
 return Buffer.concat(chunks,total);
}
