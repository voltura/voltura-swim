import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const website="https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-klosterbakken";
const club="https://www.h2odense.dk/page/klosterbakken-svoemmehallen";
const photo="https://h2odense.dk/zakobo/upload/filemanager/Svommehaller/Klosterbakken.jpeg";
const url="https://www.sdu.dk/Flexpaper/aspnet/pdf/kort-fortalt-hvilken-rolle-kan-personalet-spille-for-udviklingen-i-de-kommunale-haller-2024.pdf";
const destination=["Klosterbakken Svømmehal","Odense Idrætspark","461","Klosterbakken Svømmehal","Klosterbakken 5, 5000 Odense C","indoor",false];
export const klosterbakkenTower133Tuple=[
 "48aa0862a2b074068e1c1caf7588ac5a29db4c9e83dd186bcfbecb2f947ec49e",
 "ef569d7a7cb30225d2400528b3e546bde6e9e34011dbe2f562a253f6e32e4e39",
 "bd2e5eb7d62d99ff4b95aa3bb4bb70d0a80fd9a4cfcc5b153a655733cdb6c63e",
 "b687998a1e09a48c46ba245879f074dc048cc169eee0c2a2e2bb3aa2928a6029"
];
export const klosterbakkenTower133Review={
 sectionId:"dk-klosterbakken-svoemmehal",website,destination,url,checkedAt:"2027-01-02T01:53:00Z",
 digest:hash(JSON.stringify(klosterbakkenTower133Tuple)),klosterbakkenTower133:true,
 validTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["divingTower"],
 amenities:{divingTower:"Idrætsparken og den aktuelle svømmeklub beskriver en 1-meter vippe ved motionsbassinet. Svømmeklubbens foto viser bassinet mod den dybe ende; SDU's uafhængige undersøgelse fra 2024 (s. 23, foto krediteret Odense Idrætspark) viser bassinet fra den modsatte ende med den fleksible vippe, ikke et fast udspringstårn."},
 amenityGuidance:{divingTower:"I den dokumenterede almindelige 25-meter svømmehal på Klosterbakken er der en 1-meter vippe, men ikke et særskilt fast udspringstårn. Oplysningen beskriver anlæggets fysiske udstyr; den er ikke et udsagn om udspringstilladelse, sikkerhed eller vippens aktuelle drift."}
};
export async function readKlosterbakkenTower133(requested,fetchImpl=fetch){
 if(requested!==url)throw Error("Wrong Klosterbakken physical proof");
 const owner=await fetchNordicSource(website,{fetchImpl,retries:0});
 if(nordicPageFingerprint(owner,website).digest!==klosterbakkenTower133Tuple[0])throw Error("Changed Klosterbakken municipal inventory");
 const html=await fetchNordicSource(club,{fetchImpl,retries:0});
 if(nordicPageFingerprint(html,club).digest!==klosterbakkenTower133Tuple[1])throw Error("Changed Klosterbakken club venue");
 const $=load(html),link=$("img[src]").filter((_,e)=>$(e).attr("src")===photo);
 if(link.length!==1||link.closest("template,[hidden],[inert],[aria-hidden=true i]").length)throw Error("Changed Klosterbakken linked view");
 const response=await fetchSourceResponse(photo,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(16000)},fetchImpl);
 if(response.status!==200||response.url!==photo||response.headers.has("refresh")||(response.headers.get("content-type")??"").split(";")[0]!=="image/jpeg"){
   await response.body?.cancel();throw Error("Wrong exact Klosterbakken photo");
 }
 const bytes=await readSourceResponse(response,"bytes");
 if(bytes.length!==99119||hash(bytes)!==klosterbakkenTower133Tuple[2])throw Error("Changed exact Klosterbakken photo");
 const pdf=await readNordicVisitorDocument(url,fetchImpl);
 if(pdf.length!==3727436||hash(pdf)!==klosterbakkenTower133Tuple[3])throw Error("Changed independent Klosterbakken photo report");
 return Buffer.from(JSON.stringify(klosterbakkenTower133Tuple));
}
export function recordKlosterbakkenTower133(section,review,source,evaluatedAt=source.checkedAt){
 const r=klosterbakkenTower133Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>p.name!=="25 m bassin")||section.pools?.length>1)return false;
 const a=section.amenities.divingTower;
 // Exact board-only retirement receipts in seed replay and current physical snapshot.
 const prior=a?.available===null&&a.source?.url===website&&["2026-12-30T04:21:14.014Z","2026-12-30T08:40:10.287Z"].includes(a.source.checkedAt);
 if(!prior&&(a?.source||a?.available!=null))return false;
 section.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.divingTower};
 return true;
}
