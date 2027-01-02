import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const norm=s=>s.replace(/\s+/gu," ").trim();
const website="https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/barum-idrettspark-svommehall/";
const url="https://www.ncc.no/vare-prosjekter/rud-svommehall/";
const mainPhoto="https://www.baerum.kommune.no/contentassets/8a8b3c939061470e98b0398ec8d45512/bip-svommehall-store-basseng2.jpg?mode=pad&anchor=middlecenter&scale=down&factor=2";
const childPhoto="https://www.baerum.kommune.no/globalassets/tjenester/natur-kultur-og-fritid/svommehaller/svommehaller---bilder/bip-svommehall-lille-basseng1.jpg?mode=pad&anchor=middlecenter&scale=down&factor=2";
const diagonal="https://res.cloudinary.com/adaptiveimages-ncc/image/upload/f_auto,dpr_auto,q_auto,fl_progressive/w_1197,h_898,c_fill,g_auto/w_414,h_311,c_auto/episerver/2ed47c27-cffe-4671-8a6f-9d0f5ce8ba7a/rud-sv-hall-1_lowres.jpg";
const destination=["Bærum idrettspark svømmehall","Bærum kommune","3201","Bærum idrettspark svømmehall","Hauger skolevei 36","indoor",false];
// The owner currently documents exactly two basins. The named municipal
// photographs show the large pool's far end and teaching pool. NCC's
// completed project diagonal shows the opposite start deck and the far
// end together, distinguishing starting blocks from any rigid platform.
// No jumping, depth, water-entry or operating inference follows.
export const baerumDiving134Tuple=[
 "32a27b16b533ed87ed9e57a95f60d501fdea91f56ada60666a52e9f36bf3667b",
 "d2a4c4b0c02595ad094c3844e63c33f7ca82ff056d18f66f5296725219778286",
 "c2ecb17907ab2d93cd148af80fce98fb2ffe6296066dde82b5b1906549c47e17",
 "a673c5a13712243e91ff3df53947f28c1dfd80420736c84c9e86be4b4f551ac0",
 "44c4028c311c7a6aedcbfabdbcde9cd871ad5d95f83dab27eaffcbfa3536b310"
];
export const baerumDiving134Review={
 sectionId:"no-baerum-idrettspark-svommehall",website,destination,url,checkedAt:"2027-01-02T02:21:25Z",
 digest:hash(JSON.stringify(baerumDiving134Tuple)),baerumDiving134:true,
 validTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["divingTower"],
 amenities:{divingTower:"Kommunens aktuelle svømmehallbeskrivelse identifiserer treningsbassenget på 50 × 25 m og opplæringsbassenget på 12,5 × 9,5 m. De navngitte fotografiene og NCCs foto av det ferdige svømmeanlegget viser de to bassengene og startpallene, ikke et fast stupetårn."},
 amenityGuidance:{divingTower:"Det dokumenterte ordinære bassenganlegget ved Bærum idrettspark på Rud har startpaller, men ikke et separat fast stupetårn. Dette innebærer ingen påstand om hvor eller når stup, hopp eller startpaller kan brukes. Følg badets aktuelle regler og badevaktens instrukser."}
};
function visible($,e){
 return !e.closest("template,[hidden],[inert],[aria-hidden=true i]").length&&!e.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""));
}
export function baerumCurrentScope134(html){
 const $=load(html),main=$("main#mainContentContainer"),h1=$("header h1");
 if($("base,head meta[http-equiv=refresh i]").length||$("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==website||
   main.length!==1||h1.length!==1||norm(h1.text())!==destination[3]||!visible($,h1)||!visible($,main))throw Error("Changed Bærum municipal venue");
 const sections=["Om svømmehallen","Nøkkelinformasjon"].map(h=>{
  const e=main.find("h2").filter((_,e)=>norm($(e).text())===h);
  const scope=e.nextUntil("h2");
  if(e.length!==1||!visible($,e)||!scope.length||scope.toArray().some(n=>!visible($,$(n))))throw Error("Changed Bærum physical inventory");
  return [h,norm(scope.text())];
 });
 for(const [address,alt] of [[mainPhoto,"BIP svømmehall - Treningsbassenget"],[childPhoto,"Opplærings-/velværebasseng BIP svømmehall"]]){
  const img=main.find("img[src]").filter((_,e)=>new URL($(e).attr("src"),website).href===address);
  if(img.length!==1||img.attr("alt")!==alt||!visible($,img))throw Error("Changed named Bærum image");
 }
 const digest=hash(JSON.stringify(sections));
 if(digest!==baerumDiving134Tuple[0])throw Error("Changed exact Bærum physical scope");
 return digest;
}
export async function readBaerumDiving134(requested,fetchImpl=fetch){
 if(requested!==url)throw Error("Wrong Bærum physical proof");
 baerumCurrentScope134(await fetchNordicSource(website,{fetchImpl,retries:0}));
 const photoPage=await fetchNordicSource(url,{fetchImpl,retries:0});
 if(reviewedArticleFingerprint(photoPage,url).digest!==baerumDiving134Tuple[1])throw Error("Changed completed Bærum scope");
 const $=load(photoPage),img=$("img[src]").filter((_,e)=>$(e).attr("src")===diagonal);
 if(img.length!==1||!visible($,img))throw Error("Changed completed Bærum photograph");
 for(const [address,size,digest] of [[mainPhoto,52538,baerumDiving134Tuple[2]],[childPhoto,2690652,baerumDiving134Tuple[3]],[diagonal,21981,baerumDiving134Tuple[4]]]){
  const r=await fetchSourceResponse(address,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(16000)},fetchImpl);
  if(r.status!==200||r.url!==address||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0]!=="image/jpeg"){
   await r.body?.cancel();throw Error("Wrong exact Bærum photograph");
  }
  const bytes=await readSourceResponse(r,"bytes");
  if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact Bærum photograph");
 }
 return Buffer.from(JSON.stringify(baerumDiving134Tuple));
}
export function recordBaerumDiving134(section,review,source,evaluatedAt=source.checkedAt){
 const r=baerumDiving134Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||
    section.poolCount!==2||!isDeepStrictEqual(section.pools.map(p=>[p.name,p.length]),[["Treningsbasseng",50],["Opplæringsbasseng",12.5]]))return false;
 const a=section.amenities.divingTower;
 if(a!==undefined&&!isDeepStrictEqual(a,{available:null}))return false;
 section.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.divingTower};
 return true;
}
