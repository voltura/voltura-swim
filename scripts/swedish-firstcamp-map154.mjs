import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {reviewedFilterArticles} from "./reviewed-filter-articles.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// Public map opened using each exact Områdeskarta control. Native server
// payload binds the same named destination map in two independent hierarchy
// fields. Maps are reviewed visually for their labelled adjacent service
// house and pool area (not interpreted as scale plans or ramp surveys).
// SOP: RWC and companion access are confirmed; pool lift/step-free pool
// entry and day guests' separate camping servicehouse access are not.
const root="https://firstcamp.se/destinationer/",files="https://firstcamp.fra1.digitaloceanspaces.com/cms-public/";
export const firstCampAccessPolicy154="https://firstcamp.se/tillganglighet";
const policyProof="Ledsagare eller personliga assistenter har fri entré till våra poolområden";
const data=[
 {id:"first-camp-molle-utebad",destination:["First Camp Mölle utebad","First Camp","1284","First Camp Mölle utebad","Kullabergsvägen 286","outdoor",false],
  slug:"molle-hoganas",label:"Mölle – Höganäs",title:"Camping | First Camp Mölle – Höganäs",proof:"Vi har 2 st servicehus på campingen",
  map:"2022/12/FC_Molle_karta_2027-2048x1382.jpg",bytes:727723,digest:"441df5e4de7c72c6f63dce8c9aca2134206dd3f5ccff01ecd8696889fa7fa489",
  website:root+"molle-hoganas/aktiviteter",poolTitle:"First Camp Mölle – Höganäs - Aktiviteter",
  poolProofs:["Det finns också en mindre barnpool som även den är uppvärmd.","träningspass med instruktör."],
  independent:"https://www.hoganas.se/boende-trafik--miljo/trafik/parkering/parkering-och-stallplats-for-husbilar/first-camp-molle.html",independentTitle:"First Camp Mölle – Höganäs kommun",
  independentProof:"Det finns pool, minigolf, lekplats, restaurang och butik på campingen.",
  fields:[["accessible",true,"Första servicehuset (1) intill poolområdet har enligt First Camps aktuella områdeskarta RWC. Operatören erbjuder ledsagare/personliga assistenter fri poolentré tillsammans med besökaren. Kontrollera tillgång till servicehuset för dagsgäster, tillgänglig väg, omklädning och hjälpmedel vid bassängen; bassänglyft eller ramp är inte bekräftade."],
   ["gym",false,"First Camps kompletta aktuella områdeskarta visar de två bassängerna, bistro, servicehus och campingens aktivitetsområden men inget gym. Destinationen erbjuder ledarledda träningspass som inte är ett gym. Andra motionsanläggningar utanför campingen omfattas inte."]]},
 {id:"first-camp-sommarvik-utomhusbad",destination:["First Camp Sommarvik utomhusbad","First Camp","1765","First Camp Sommarvik utomhusbad","Sommarvik Strand","outdoor",false],
  slug:"sommarvik-arjang",label:"Sommarvik – Årjäng",title:"Camping för husvagn, husbil & tält på Sommarvik - Årjäng",proof:"Servicehus 1 - Centrum Wc, dusch, rwc",
  map:"2025/10/FC_Arjang-Sommarvik_Karta_2026-3-1382x2048.jpg",bytes:651663,digest:"10170d63737fcf37e8d1832d7db568b01c795abb09306a2063be02501c32bc8e",
  website:root+"sommarvik-arjang/pool",poolTitle:"Poolområde på First Camp Sommarvik - Årjäng",
  poolProofs:["På Sommarvik – Årjäng finns tre olika pooler.","Två av dom är cirka 120 cm djupa","barnpool som är cirka 20 cm djup."],
  independent:"https://www.visitvarmland.com/arjang/tips-och-guider/sjonara-camping/",independentTitle:"Sjönära camping - Årjäng",
  independentProof:"Här finns även butik, restaurang, poolbar, utomhuspool, bastu, relaxavdelning",
  fields:[["accessible",true,"First Camp anger RWC i Servicehus 1 – Centrum. Operatörens områdeskarta visar servicehuset intill centrum och poolområdet, och poolentré är fri för ledsagare/personliga assistenter tillsammans med besökaren. Kontrollera tillgång för dagsgäster, nivåskillnader, omklädning och hjälpmedel; bassänglyft eller ramp är inte bekräftade."],
   ["divingTower",false,"First Camp beskriver alla tre bassänger i poolområdet: två cirka 120 cm djupa och barnpool cirka 20 cm djup. Den större infinitypoolen har skjutbart glastak. Områdeskartan visar dessa avgränsade badanläggningar. Inget hopptorn ingår; bryggor och bad i sjön omfattas inte."]]},
 {id:"raa-vallar",destination:["Råå Vallars utomhusbad","First Camp","1283","Råå Vallars utomhusbad","Kustgatan 95","outdoor",false],
  slug:"raa-vallar-helsingborg",label:"Råå Vallar – Helsingborg",title:"Campingtomter i Helsingborg för usbil, husvagn & tält i Råå",proof:"Servicehus 1 WC, RWC, dusch",
  map:"2022/04/FC_Raa_Vallar_Karta_2025-2048x1382.jpg",bytes:649188,digest:"0e7ae21efa495f174220593416b575d80f19acd214ef7c52751820416b6b1caf",
  website:root+"raa-vallar-helsingborg/aktiviteter",poolTitle:"First Camp Råå Vallar – Helsingborg - Aktiviteter",
  poolProofs:["Utomhuspoolen på Råå Vallar har en tempererad 50-metersbassäng"],
  additionalProof:"Här finns även omklädningsrum för poolens gäster",
  independent:"https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/raa-vallar/",independentTitle:"Råå Vallar | Helsingborg.se",independentProof:"Utomhusbadet drivs av First Camp Råå Vallar.",
  fields:[["accessible",true,"Servicehus 1 direkt intill poolområdet har RWC och dusch samt omklädning för poolgäster enligt operatören. Fri poolentré för ledsagare/personliga assistenter tillsammans med besökaren. Fråga om exakta anpassningar, bassängväg och eventuellt lyft; inga sådana hjälpmedel är bekräftade."]]},
 {id:"enabadet-rattvik",destination:["Enåbadet","First Camp","2031","Enåbadet","Enåbadsvägen 8","indoor",false],
  slug:"enabadet-rattvik",label:"Enåbadet – Rättvik",title:"Campingtomter i Rättvik på First Camp Enåbadet",proof:"Handikappanpassad dusch/Wc",
  map:"2022/09/FC_Enabadet_Karta_2026-1382x2048.jpg",bytes:736685,digest:"2288b8fc2d7d68b7f9239fa90dc0fee4d19470c4fe5b72104eb4b8549c59e784",
  website:"https://www.enabadet.se/",poolUrl:root+"enabadet-rattvik/enabadet-simhall",poolTitle:"Enåbadets Simhall | First Camp",
  poolProofs:["En toppmodern anläggning som förutom 25-meters bassäng"],
  additionalProof:"Servicehus 3 (öppet året runt) Dusch Wc Diskmaskin Tvättmaskin/torktumlare Handikappanpassad dusch/Wc",
  independent:"https://www.visitdalarna.se/gora/aktiviteter/enabadets-simhall",independentTitle:"Enåbadets simhall | Visit Dalarna",independentProof:"Entrén sker genom campingreceptionen",
  fields:[["accessible",true,"First Camps Servicehus 3, intill den gemensamma receptionen och simhallen, har tillgänglighetsanpassad dusch och WC. Visit Dalarna bekräftar entré till simhallen via campingreceptionen. Fri poolentré för ledsagare/personliga assistenter tillsammans med besökaren. Kontrollera användning för dagsgäster, gångväg och omklädning i själva simhallen samt eventuellt bassänglyft; dessa är inte verifierade."]]}
].map(x=>({...x,url:root+x.slug+"/camping",mapUrl:files+x.map}));
export const firstCampMapTargets154=data;
const checkedAt="2027-01-02T11:19:02.993Z";
export const firstCampMapReviews154=data.flatMap(r=>r.fields.map(([key,available,guidance])=>({
 market:"se",facilityId:r.id,sectionId:r.id,destination:r.destination,website:r.website,url:r.url,checkedAt,validTo:"2027-05-31",
 digest:r.digest,proof:r.proof,key,available,guidance
})));
const normalize=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const blocked=n=>n.is("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike")||
 /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\b/iu.test(n.attr("style")??"");
export function verifyFirstCampMap154(r,camp,pool,policy,independent){
 if(!data.includes(r)||typeof camp!=="string"||camp.length>2_000_000)throw Error("Wrong First Camp map destination");
 const $=load(camp),a=nordicPageFingerprint(camp,r.url),buttons=$("button").filter((_,e)=>normalize($(e).text())==="Områdeskarta"),json=$('script#__NEXT_DATA__[type="application/json"]');
 if(a.canonical!==r.url||a.title!==r.title||!a.text.includes(r.proof)||(r.additionalProof&&!a.text.includes(r.additionalProof))||
    buttons.length!==1||buttons.add(buttons.parents()).toArray().some(n=>blocked($(n)))||json.length!==1||json.text().length>1_500_000)
   throw Error("Changed First Camp camping disclosure");
 const p=JSON.parse(json.text())?.props?.pageProps?.post,pa=p?.parent?.node,an=p?.ancestors?.nodes?.[0];
 for(const x of [pa,an])if(x?.title!==r.label||x?.acfDestination?.destinationCampingmap?.sourceUrl!==r.mapUrl)
   throw Error("Changed First Camp structured map identity");
 const b=nordicPageFingerprint(pool,r.poolUrl??r.website),c=nordicPageFingerprint(policy,firstCampAccessPolicy154),d=nordicPageFingerprint(independent,r.independent);
 if(b.canonical!==(r.poolUrl??r.website)||b.title!==r.poolTitle||!r.poolProofs.every(x=>b.text.includes(x))||
    c.canonical!==firstCampAccessPolicy154||c.title!=="Tillgänglighet på våra destinationer - First Camp"||
    !c.text.includes(policyProof)||!c.text.includes("Detta gäller både för boende och icke-boende gäster.")||
    d.canonical!==r.independent||d.title!==r.independentTitle||!d.text.includes(r.independentProof))
   throw Error("Changed First Camp pool/accessibility or independent identity");
 return a.text;
}
export function verifyFirstCampMapBytes154(r,bytes){
 const digest=createHash("sha256").update(bytes).digest("hex");
 if(!data.includes(r)||bytes.byteLength!==r.bytes||digest!==r.digest||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)
   throw Error("Changed First Camp reviewed map");
 return digest;
}
export async function readFirstCampMap154(url,fetchOfficial,fetchImpl=fetch){
 const r=data.find(x=>x.url===url);if(!r)throw Error("Wrong First Camp map URL");
 const [camp,pool,policy,independent]=await Promise.all([fetchOfficial(r.url),fetchOfficial(r.poolUrl??r.website),fetchOfficial(firstCampAccessPolicy154),fetchOfficial(r.independent)]);
 const text=verifyFirstCampMap154(r,camp,pool,policy,independent);
 const response=await fetchSourceResponse(r.mapUrl,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(response.status!==200||response.redirected||response.url!==r.mapUrl||response.headers.has("refresh")||
  !/^image\/jpeg(?:;|$)/iu.test(response.headers.get("content-type")??"")||
  (response.headers.has("content-length")&&Number(response.headers.get("content-length"))!==r.bytes)){
   await response.body?.cancel();throw Error("First Camp reviewed map not available");
 }
 return {digest:verifyFirstCampMapBytes154(r,await readSourceResponse(response,"bytes")),text};
}
const adapter=reviewedFilterArticles(firstCampMapReviews154,(article,url)=>{
 const r=data.find(x=>x.url===url);
 if(!r||article?.digest!==r.digest||typeof article.text!=="string")throw Error("Unverified First Camp map receipt");
 return article;
},"swedishAmenities");
export const firstCampMapPages154=adapter.pages;
export function refreshFirstCampMap154(facilities,previousSections,fetchOfficial,trySource,stamp,today){
 return adapter.refreshSweden(facilities,previousSections,url=>readFirstCampMap154(url,fetchOfficial),trySource,stamp,today);
}
