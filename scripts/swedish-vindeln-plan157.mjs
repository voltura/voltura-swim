import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const vindelnArticle157="https://www.vindeln.se/uppleva-och-gora/idrottsanlaggningar/simhall";
export const vindelnArchitect157="https://albinarkitektur.se/projekt/simhall-vindeln/";
// Completed 2022–23 documented refurbishment by Albin Arkitektur for
// Vindelnbostäder and same hall from the municipality's September 2026
// wide photo. Plan depicts the entire wet building, a single long basin
// and separate service/changing rooms. No dive tower nor separate whirlpool.
// 2026 municipal recruitment corroborates the exact same 25m four-lane
// pool: https://vindeln.varbi.com/ro/what%3Ajob/jobID%3A924261/,
// native raw 3402762425cadd02170a445cb315b18f7d8754f23a8a164fd81a827064a680b7.
// Native owner raw 851a32b5e70acacf1b91d6746df6fcf81463ec824c1e818c2a0424efd5993e36,
// normalized e3cf8b67aef3e489c6ed08733e0abd776fb2da954be682f6a41164a019a5b4c9,
// architect raw 1621ead8ca7b7f16b7fafb064b1d63549f7620b70510cbd09be58c4247630d04,
// normalized b0305c0cc78f4c1188500eb43464c06b2b1f58647bc1984911778f65907835b8.
export const vindelnImages157=[
 {source:vindelnArchitect157,src:"../../projekt/simhall-vindeln/plan_hu_f7b7a48f61fba2c5.png",alt:"PLAN",type:"image/png",bytes:25702,digest:"1a9499c7da4738c602f52ecc6ff6a48ae4d488f2778ecaaea87e3da2348e489a"},
 {source:vindelnArchitect157,src:"../../projekt/simhall-vindeln/lang_hu_e55e7fa31a32ed94.jpg",alt:"Vindelns simhall",type:"image/jpeg",bytes:107397,digest:"0157adf6e64403b89ca40e98ec1400a83f564f70e1c3df5838cec888083ba6ce"},
 {source:vindelnArticle157,src:"/images/18.161977621a087da18d7ef/1789545394246/Simhall%20Vindeln%20kv%C3%A4llstid.jpg",alt:"simhall kvällstid med stämningsfull belysning",type:"image/jpeg",bytes:100743,digest:"94ec05a38959baff5c77f17c9ea8d0f19f580d79713ca12a03469f7b8b5cadf5"}
];
const digest=createHash("sha256").update(vindelnImages157.map(x=>x.digest).join("\n")).digest("hex");
const proof="År 2022 Beställare Vindelnbostäder Skeden Bygghandling, Byggplatsuppföljning Status Genomfört";
export const vindelnPlanReviews157=["divingTower","hotTub"].map(key=>({
 market:"se",facilityId:"vindelns-simhall",sectionId:"vindelns-simhall",key,available:false,
 destination:["Vindelns simhall","Vindelns kommun","2404","Vindelns simhall","Storvägen 40","indoor",false],
 website:vindelnArticle157,url:vindelnArticle157,checkedAt:"2027-01-02T12:23:48.2Z",validTo:"2027-04-30",
 digest,proof,guidance:key==="divingTower"?
 "Arkitektens färdigställda plan och bassängbild samt kommunens aktuella bassängbild visar samma 25-meters motionsbassäng med startpallar, utan fast upphöjd hoppplattform. Uppgiften avser inte startpallar eller låg lekutrustning.":
 "Arkitektens färdigställda plan över simhallens våtutrymmen visar en enda stor simbassäng, omklädnings- och serviceutrymmen, utan separat bubbelpool. Kommunens aktuella bassängbild bekräftar samma badmiljö. Uppgiften avser inte eventuella lösa lekredskap."
}));
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const invisible=($,n)=>n.closest(hidden).length||n.parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(x).attr("style")??""));
const norm=s=>s.replace(/\s+/gu," ").trim();
export function verifyVindelnPages157(owner,architect){
 for(const [html,url] of [[owner,vindelnArticle157],[architect,vindelnArchitect157]]){
  const $=load(html);
  if($("base,head meta[http-equiv=refresh i]").length)throw Error("Changed Vindeln publisher identity");
  for(const image of vindelnImages157.filter(x=>x.source===url)){
   const n=$("img[src]").filter((_,e)=>$(e).attr("src")===image.src);
   const scope=image.source===vindelnArticle157?"main .pagecontent .sv-image-portlet":image.alt==="PLAN"?"body.projekt .sidebar .bilder picture.bild-vy":"body.projekt .innehall .brödtext picture.bild-brodtext";
   if(n.length!==1||n.attr("alt")!==image.alt||n.closest(scope).length!==1||invisible($,n))throw Error("Changed Vindeln plan/photo binding");
  }
 }
 const o=nordicPageFingerprint(owner,vindelnArticle157),a=nordicPageFingerprint(architect,vindelnArchitect157);
 if(o.title!=="Simhall | Vindelns kommun"||o.canonical!==vindelnArticle157||o.headings.join("|")!=="Vindelns simhall"||
    !o.text.includes("Vindelns simhall ligger centralt i Vindeln, i anslutning till Renforsskolan. Adress: Storvägen 40 922 32 Vindeln")||
    !o.text.includes("Nu finns möjligheten att hyra hela simhallen för eget bruk.")||
    a.title!=="Simhall, Vindeln – Albin Arkitektur"||a.headings.join("|")!=="Simhall, Vindeln"||
    !a.text.includes(proof)||!a.text.includes("Nytt tätskikt lades, installationerna byttes."))throw Error("Changed Vindeln exact hall or completed works");
 return norm(o.text+" "+a.text);
}
export function verifiedVindelnImage157(bytes,index){
 const image=vindelnImages157[index];
 if(!image||!(bytes instanceof Uint8Array)||bytes.length!==image.bytes||createHash("sha256").update(bytes).digest("hex")!==image.digest||
 (image.type==="image/png"?bytes.subarray(0,8).join(",")!=="137,80,78,71,13,10,26,10":bytes.subarray(0,3).join(",")!=="255,216,255"))throw Error("Changed Vindeln plan/image bytes");
}
export async function readVindelnPlan157(url,fetchOfficial,fetchImpl=fetch){
 if(url!==vindelnArticle157)throw Error("Wrong Vindeln pool source");
 const [owner,architect]=await Promise.all([fetchOfficial(url),fetchOfficial(vindelnArchitect157)]);
 const text=verifyVindelnPages157(owner,architect);
 for(const [i,image] of vindelnImages157.entries()){
  const photo=new URL(image.src,image.source).href;
  const r=await fetchSourceResponse(photo,{redirect:"error",headers:{accept:image.type},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.redirected||r.url!==photo||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0]!==image.type||
  (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==image.bytes)){
   await r.body?.cancel();throw Error("Vindeln plan or photograph unavailable");
  }
  verifiedVindelnImage157(await readSourceResponse(r,"bytes"),i);
 }
 return {digest,text};
}
