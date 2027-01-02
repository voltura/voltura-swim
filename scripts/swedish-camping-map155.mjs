import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {reviewedFilterArticles} from "./reviewed-filter-articles.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// Native exact operator pool + servicehouse text and linked whole-site plan,
// visually reviewed 2027-01-02. RWC adjacent to the pool is verified;
// wheelchair access to the water, slopes, and day visitors' access to
// servicehouses remain unverified. No source document is retained.
const checkedAt="2027-01-02T11:40:23Z";
export const campingMapTargets155=[
 {
  id:"sydpoolen-saxnas",destination:["Sydpoolen Saxnäs","KronoCamping Saxnäs","0840","Sydpoolen Saxnäs","Saxnäs 402–404","outdoor",false],
  website:"https://kcsaxnas.se/sydpoolen/poolen",poolTitle:"Poolen",poolCanonical:"",poolDigest:"1b49132a483b9f0ffa2d2edfa529e0bafc2852839693c5a79ce0f23a5d638a60",
  poolProof:"Sydpoolen är vårt egna poolområde på Saxnäs, en naturlig samlingsplats för både barn och vuxna.",
  url:"https://kcsaxnas.se/boende/under-er-vistelse",title:"Under er vistelse",canonical:"",digest:"32a0c89afe076c48556af9060053e7ee23a08e5f87d7d22b80778a9b3027fe04",
  proof:"Handikappdusch/wc finns i tre av servicehusen.",extraProof:"Servicehusen - öppnas med en kod ni fick i samband med incheckningen.",
  identity:"Saxnäs Camping Öland AB Saxnäs 402-404 386 95 Färjestaden, Sweden",
  mapLink:"https://www.kcsaxnas.se/media/karta/Saxnas_Karta.pdf",mapUrl:"https://kcsaxnas.se/media/karta/Saxnas_Karta.pdf",selector:"section#Map a",mapMime:"application/pdf",mapBytes:718621,mapDigest:"359a0a987ae78b86d4dd53216097ff9c04436daf83b17051214267ccaca05ba1",
  independent:"https://www.pincamp.com/campings/kronocamping-saxnaes",independentTitle:"Kronocamping Saxnäs | PiNCAMP by ADAC",independentProof:"Sanitary cabin for wheelchair users",independentIdentity:"Saxnäs 402-404",
  guidance:"Campingens aktuella områdeskarta vid Sydpoolen markerar servicehus B intill poolområdet med tillgänglighetsanpassning. Operatören bekräftar handikappdusch/WC i tre servicehus; dessa öppnas med incheckningskod. Kontakta receptionen om tillgång för dagsgäster, tillgänglig väg och eventuellt stöd vid bassängen. Bassänglyft eller ramp är inte verifierade."
 },
 {
  id:"lundegards-beachpool",destination:["Lundegårds Beachpool","Lundegård Camping & Stugby","0885","Lundegårds Beachpool","Lundegård 1","outdoor",false],
  website:"https://lundegard.se/aktiviteter/beachpoolen/",poolTitle:"Beachpoolen – tempererad utomhuspool på Öland | Lundegård",poolCanonical:"https://lundegard.se/aktiviteter/beachpoolen/",poolDigest:"e973f57fae9bb0b0896a165f42a7165179207ba9353810723f33857d600a08f5",
  poolProof:"Beachpoolen på Lundegård består av en stor pool på 30 x 12,5 meter med ett jämnt vattendjup på 1,4 meter, samt två mindre barnpooler.",
  url:"https://lundegard.se/boende/camping/",title:"Camping på Öland – campingplatser vid havet | Lundegård",canonical:"https://lundegard.se/boende/camping/",digest:"4e1c6a139934354833617ca6070ac692acc3f8106d53e13243bf84a34e60ef99",
  proof:"Solbackens servicehus - Kök - Diskrum - Allrum - Tvättstuga - Duschar - Toaletter - Familjebadrum - Handikappsbadrum",
  extraProof:"Duschar ingår överallt.",
  poolIdentity:"Beachpoolen på Lundegård",serviceIdentity:"Tomterna på Lundegård är mellan 75 och 170 m²",
  mapLink:"https://images.prismic.io/lundegard/vuydMkM43xOse-sT_Lundegard_Karta.jpg",mapUrl:"https://images.prismic.io/lundegard/vuydMkM43xOse-sT_Lundegard_Karta.jpg",selector:".ln-tomtbeskrivning-content a",mapMime:"image/jpeg",mapBytes:1019289,mapDigest:"1cf7f0b769258f1c7dbf1ccbde32b668782d931321c288e22ed18f7d315d6de9",
  independent:"https://www.oland.se/lundegards-camping-stugby",independentTitle:"Lundegårds Camping & Stugby | Öland",independentProof:"Tillgänglighetsanpassat Husdjur tillåtna Bastu Utomhuspool",independentIdentity:"Lundegård 1 387 96 Köpingsvik",
  guidance:"Operatörens områdeskarta markerar RWC i Solbackens servicehus, direkt intill Beachpoolen över campingens interna väg. Campinginformationen anger anpassat badrum i just Solbackens servicehus. Detta gäller servicehus för boende campinggäster, inte bekräftad användning för dagsgäster. Kontrollera tillgång, väg och omklädning samt hjälpmedel vid bassängen; bassänglyft eller ramp är inte verifierade."
 }
];
const normalize=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=n=>n.is('[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike')||
 /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\b/iu.test(n.attr("style")??"");
export function verifyCampingMapLink155(r,html){
 if(!campingMapTargets155.includes(r)||typeof html!=="string"||html.length>2_000_000)throw Error("Unexpected camping map pool page");
 const $=load(html),links=$(r.selector).filter((_,e)=>normalize($(e).text())==="Områdeskarta");
 if(links.length!==1||links.attr("href")!==r.mapLink||links.add(links.parents()).toArray().some(n=>hidden($(n))))throw Error("Changed visible camping map link");
}
export function verifyCampingMapArticles155(r,pool,service,independent){
 if(!campingMapTargets155.includes(r)||pool?.canonical!==r.poolCanonical||pool.title!==r.poolTitle||pool.digest!==r.poolDigest||
  ![r.poolProof,r.poolIdentity??r.identity].every(p=>pool.text?.includes(p))||service?.canonical!==r.canonical||service.title!==r.title||service.digest!==r.digest||
  ![r.proof,r.extraProof,r.serviceIdentity??r.identity].every(p=>service.text?.includes(p))||independent?.canonical!==r.independent||independent.title!==r.independentTitle||
  ![r.independentProof,r.independentIdentity].every(p=>independent.text?.includes(p)))throw Error("Changed camping map article or destination");
 return service;
}
export function verifyCampingMapBytes155(r,bytes){
 if(!campingMapTargets155.includes(r)||!(bytes instanceof Uint8Array)||bytes.byteLength!==r.mapBytes||
  createHash("sha256").update(bytes).digest("hex")!==r.mapDigest||
  (r.mapMime==="application/pdf"?Buffer.from(bytes.subarray(0,5)).toString()!=="%PDF-":bytes[0]!==255||bytes[1]!==216||bytes[2]!==255))throw Error("Changed reviewed camping map");
}
export async function readCampingMap155(url,fetchOfficial,fetchImpl=fetch){
 const r=campingMapTargets155.find(x=>x.url===url);if(!r)throw Error("Wrong camping map source");
 const [pool,service,independent]=await Promise.all([fetchOfficial(r.website),fetchOfficial(r.url),fetchOfficial(r.independent)]);
 verifyCampingMapLink155(r,pool);
 const a=verifyCampingMapArticles155(r,nordicPageFingerprint(pool,r.website),nordicPageFingerprint(service,r.url),nordicPageFingerprint(independent,r.independent));
 // Request exact verified canonical media URL, without accepting any subsequent redirect.
 const response=await fetchSourceResponse(r.mapUrl,{redirect:"error",headers:{accept:r.mapMime},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(response.status!==200||response.redirected||response.url!==r.mapUrl||response.headers.has("refresh")||
    (response.headers.get("content-type")??"").split(";")[0].toLowerCase()!==r.mapMime||
    (response.headers.has("content-length")&&Number(response.headers.get("content-length"))!==r.mapBytes)){
  await response.body?.cancel();throw Error("Camping map media unavailable");
 }
 verifyCampingMapBytes155(r,await readSourceResponse(response,"bytes"));
 return a;
}
export const campingMapReviews155=campingMapTargets155.map(r=>({market:"se",facilityId:r.id,sectionId:r.id,destination:r.destination,website:r.website,url:r.url,checkedAt,validTo:"2027-05-31",digest:r.digest,proof:r.proof,key:"accessible",available:true,guidance:r.guidance}));
const adapter=reviewedFilterArticles(campingMapReviews155,(article,url)=>{
 const r=campingMapTargets155.find(x=>x.url===url);
 if(!r||article?.digest!==r.digest||article.title!==r.title||typeof article.text!=="string")throw Error("Unverified camping map receipt");
 return article;
},"swedishAmenities");
export const campingMapPages155=adapter.pages;
export function refreshCampingMap155(facilities,previousSections,fetchOfficial,trySource,stamp,today){
 return adapter.refreshSweden(facilities,previousSections,url=>readCampingMap155(url,fetchOfficial),trySource,stamp,today);
}
