import {currentPhotoSeatingReviews160,isCurrentPhotoSeating160,readCurrentPhotoSeating160} from "./swedish-current-photo-seating160.mjs";
import {norrtaljeSeatingReviews160,isNorrtaljeSeating160,readNorrtaljeSeating160} from "./swedish-norrtalje-seating160.mjs";
import {indoorSeatingPhotoReviews158,isIndoorSeatingPhoto158,readIndoorSeatingPhoto158} from "./swedish-indoor-seating-photo158.mjs";
import {vindelnArticle157,vindelnPlanReviews157,readVindelnPlan157} from "./swedish-vindeln-plan157.mjs";
import {haggardsPhotoArticle155,haggardsPoolReviews155,readHaggardsPool155} from "./swedish-haggards-pool-photo155.mjs";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const helsingborgTowerArticle="https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/";
export const helsingborgTowerOwner="https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/simhallsbadet/";
export const helsingborgTowerPhoto="https://www.actic.se/wp-content/uploads/2020/12/simhallsbadet_helsingborg.jpg";
export const helsingborgTowerDigest="2940fbea8e73ddd8607515e22bd35cb7ec5d6c20b06dd3abc8f279aebb1554be";
const photoSize=1_334_883;

// The currently linked Actic photograph visibly shows a rigid elevated
// platform on the fixed blue tower with stairs, distinct from the separate
// lower diving structure. The municipal property/operator entry identifies
// this exact old hall at Södergatan 60, not the new Oceanhamnen project.
// Do not infer platform height, operational access or current jumping hours.
export const helsingborgTowerReview={
  market:"se",facilityId:"helsingborg-simhallsbadet",sectionId:"helsingborg-simhallsbadet",
  key:"divingTower",available:true,
  destination:["Simhallsbadet","Actic","1283","Simhallsbadet","Södergatan 60","indoor",false],
  website:helsingborgTowerArticle,url:helsingborgTowerArticle,
  checkedAt:"2027-01-01T17:00:11.395Z",validTo:"2027-06-30",
  digest:helsingborgTowerDigest,proof:"25-meters bassäng (7 banor, djup mellan 1,3-4 meter)",
  guidance:"Actic Simhallsbadets aktuella, officiella bild visar en fast upphöjd hoppplattform med trappa och en separat lägre hoppanordning vid simbassängen. Helsingborgs kommun bekräftar att detta är Simhallsbadet på Södergatan 60. Exakt höjd och aktuell tillgång till hoppplattformen är inte bekräftade. Fråga personalen om hoppning är tillåten."
};

export function verifyHelsingborgTowerPages(operator,municipal) {
  const $=load(operator);
  const photo=$("img[src]").filter((_,e)=>$(e).attr("src")===helsingborgTowerPhoto);
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
  if($("base,head meta[http-equiv=refresh i]").length||photo.length!==1||
    photo.attr("alt")!=="Träna och simma på Actic Helsingborg Simhallsbadet"||
    photo.closest(hidden).length||photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""))) throw Error("Helsingborg tower photo attribution changed");
  const {text}=nordicPageFingerprint(operator,helsingborgTowerArticle);
  const owner=nordicPageFingerprint(municipal,helsingborgTowerOwner).text;
  if(!text.includes("Bada & simma på Actic Simhallsbadet")||!text.includes(helsingborgTowerReview.proof)||
    !owner.includes("Simhallsbadet ligger på Södergatan 60 i Helsingborg.")||
    !owner.includes("Du hittar mer information om simhallsbadet på Actics webbplats.")) throw Error("Helsingborg tower venue identity changed");
  return text;
}

export async function readHelsingborgTower(url,fetchOfficial,fetchImpl=fetch) {
  if(url!==helsingborgTowerArticle)throw Error("Wrong Helsingborg tower publisher");
  const [operator,municipal]=await Promise.all([fetchOfficial(url),fetchOfficial(helsingborgTowerOwner)]);
  const text=verifyHelsingborgTowerPages(operator,municipal);
  const r=await fetchSourceResponse(helsingborgTowerPhoto,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.redirected||r.url!==helsingborgTowerPhoto||r.headers.has("refresh")||
    !/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
    Number(r.headers.get("content-length"))!==photoSize){
    await r.body?.cancel();throw Error("Helsingborg tower photograph unavailable or changed");
  }
  const bytes=await readSourceResponse(r,"bytes");
  const digest=createHash("sha256").update(bytes).digest("hex");
  if(bytes.byteLength!==photoSize||digest!==helsingborgTowerDigest)throw Error("Helsingborg tower photograph changed");
  return {digest,text};
}

export const kramforsRelaxArticle="https://kramforsviken.se/";
export const kramforsRelaxActivity="https://kramforsviken.se/aktiviteter/";
export const kramforsRelaxIndependent="https://saunatime.se/bastu/kramforsviken/";
export const kramforsRelaxPhoto="https://kramforsviken.se/wp-content/uploads/2022/08/bastu1.jpg";
export const kramforsRelaxDigest="b7d156f63a3aa9c196ebcec5d3285df0024d8b6a1aec837af73edad5d8632acf";
export const kramforsRelaxReview={
 market:"se",facilityId:"kramforsviken-bastu",sectionId:"kramforsviken-bastu",key:"relaxArea",available:true,
 destination:["Kramforsviken","Kramforsviken Camping & Båthamn","2282","Kramforsviken","Kajvägen, Kramforsviken Camping & Båthamn","indoor",true],
 website:kramforsRelaxActivity,url:kramforsRelaxArticle,checkedAt:"2027-01-02T00:22:53.941Z",validTo:"2027-06-30",
 digest:kramforsRelaxDigest,proof:"Bastu - Hyr året runt",
 guidance:"I den bokade bastustugan finns enligt anläggningens officiella bild en sittplats med bord och bänkar utanför det uppvärmda basturummet. En separat bastuguide beskriver även relax med stolar i samma stuga. Det är en möblerad sittyta, inte en bekräftad separat spaavdelning."
};
export function verifyKramforsRelaxPages(operator,activity,independent){
 const $=load(operator),h=$("h1,h2,h3,h4,h5,h6").filter((_,n)=>$(n).text().replace(/\s+/gu," ").trim()===kramforsRelaxReview.proof),photo=$("img[src]").filter((_,n)=>$(n).attr("src")===kramforsRelaxPhoto);
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 const invisible=node=>node.closest(hidden).length||node.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""));
 if($("base,head meta[http-equiv=refresh i]").length||h.length!==1||photo.length!==1||invisible(h)||invisible(photo)||!h.parent().parent().find("img[src]").is(photo))throw Error("Kramforsviken photo binding changed");
 const own=nordicPageFingerprint(operator,kramforsRelaxArticle).text;
 const hiring=nordicPageFingerprint(activity,kramforsRelaxActivity);
 const other=nordicPageFingerprint(independent,kramforsRelaxIndependent);
 if(!own.includes(kramforsRelaxReview.proof)||hiring.canonical!==kramforsRelaxActivity||!hiring.text.includes("Bastun är lämplig för upp till 8 personer.")||!hiring.text.includes("Vedeldad bastu, 3 timmar")||
 !["Kramforsvikens bastu","Platser 8","Extra rum Relax med stolar"].every(x=>other.text.includes(x)))throw Error("Kramforsviken named private sauna corroboration changed");
 return own;
}
export async function readKramforsRelax(url,fetchOfficial,fetchImpl=fetch){
 if(url!==kramforsRelaxArticle)throw Error("Wrong Kramforsviken photo publisher");
 const [operator,activity,independent]=await Promise.all([fetchOfficial(url),fetchOfficial(kramforsRelaxActivity),fetchOfficial(kramforsRelaxIndependent)]);
 const text=verifyKramforsRelaxPages(operator,activity,independent);
 const r=await fetchSourceResponse(kramforsRelaxPhoto,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==kramforsRelaxPhoto||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
 (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==87747)){await r.body?.cancel();throw Error("Kramforsviken photograph unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes");
 const digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==87747||digest!==kramforsRelaxDigest)throw Error("Kramforsviken photograph changed");
 return {digest,text};
}

export const siljansnasRelaxArticle="https://www.visitdalarna.se/boende/anlaggning/siljansnas-hotell";
export const siljansnasRelaxOwner="https://siljansnashotell.se/om-oss/";
export const siljansnasRelaxPhoto="https://images.citybreak.com/image.aspx?ImageId=14576155&fitaspect=1&width=750&height=460";
export const siljansnasRelaxDigest="d683aa15f8e513a811b79cb905621b39f51c62ca7c9626e60f316e39b59784de";
// Visit Dalarna's currently displayed photograph unmistakably shows actual
// reclining sun loungers next to the outdoor pool, not just restaurant
// furniture upstairs. Owner current page independently confirms the exact
// address and seasonal pool; do not infer 2027 dates or seat availability.
export const siljansnasRelaxReview={
 market:"se",facilityId:"siljansnas-hotell-pool",sectionId:"siljansnas-hotell-pool",
 key:"relaxArea",available:true,
 destination:["Siljansnäs Hotells pool","Siljansnäs Hotell","2029","Siljansnäs Hotells pool","Buffils Annas väg 18","outdoor",false],
 website:siljansnasRelaxOwner,url:siljansnasRelaxArticle,checkedAt:"2027-01-02T02:46:43.479Z",validTo:"2027-05-31",
 digest:siljansnasRelaxDigest,proof:"Sommartid finns en utomhuspool och en stor härlig veranda.",
 guidance:"Visit Dalarnas aktuellt publicerade foto av Siljansnäs Hotells utomhuspool visar särskilda solstolar vid bassängen. Hotellet bekräftar samma pool och adress, och anger att poolen är säsongsstängd. Kontrollera årets öppning och tillgång; ingen garanti för ledig solstol eller utebadets öppettider."
};
export function verifySiljansnasRelaxPages(regional,owner){
 const $=load(regional),photo=$("img[src]").filter((_,n)=>$(n).attr("src")==="//images.citybreak.com/image.aspx?ImageId=14576155&fitaspect=1&width=750&height=460");
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||photo.length!==1||
    photo.attr("alt")!=="Utomhuspool framför en vit byggnad med terrass, glasräcke och flera vita parasoller under blå himmel.."||
    photo.closest(hidden).length||photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Siljansnas pool photo attribution changed");
 const regionalText=nordicPageFingerprint(regional,siljansnasRelaxArticle).text,own=nordicPageFingerprint(owner,siljansnasRelaxOwner).text;
 if(!regionalText.includes("Siljansnäs Hotell")||!regionalText.includes(siljansnasRelaxReview.proof)||
    !own.includes("Buffils Annas väg 18")||!own.includes("Poolen är nu stängd för säsongen."))throw Error("Siljansnas pool identity or season scope changed");
 return regionalText;
}
export async function readSiljansnasRelax(url,fetchOfficial,fetchImpl=fetch){
 if(url!==siljansnasRelaxArticle)throw Error("Wrong Siljansnas photo publisher");
 const [regional,owner]=await Promise.all([fetchOfficial(url),fetchOfficial(siljansnasRelaxOwner)]);
 const text=verifySiljansnasRelaxPages(regional,owner);
 const r=await fetchSourceResponse(siljansnasRelaxPhoto,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==siljansnasRelaxPhoto||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
 (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==27922)){await r.body?.cancel();throw Error("Siljansnas photograph unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==27922||digest!==siljansnasRelaxDigest)throw Error("Siljansnas photograph changed");
 return {digest,text};
}
export const vitaSandarRelaxArticle="https://vitasandarscamping.se/aktiviteter/poolomrade/";
export const vitaSandarRelaxIndependent="https://www.vastsverige.com/mellerud/produkter/swecamp-vita-sandar/";
export const vitaSandarRelaxPhoto="https://vitasandarscamping.se/wp-content/uploads/2020/03/MG_1057-1024x622.jpg";
export const vitaSandarRelaxDigest="6f60171460d72b04576a2d303780388f7db175b1080645031155b1419c411d7a";
// Operator's exact current pool page explicitly invites poolside sun rest.
// Its visible linked image shows rows of actual reclining sun loungers
// and parasols along the pool boundary; not adjacent beach or restaurant.
// Regional exact facility independently confirms the pool area.
export const vitaSandarRelaxReview={
 market:"se",facilityId:"vita-sandars-poolbad",sectionId:"vita-sandars-poolbad",
 key:"relaxArea",available:true,
 destination:["Vita Sandars poolbad","Vita Sandars Camping AB","1461","Vita Sandars poolbad","Vita Sannar Campingen 1","outdoor",false],
 website:vitaSandarRelaxArticle,url:vitaSandarRelaxArticle,checkedAt:"2027-01-02T03:02:26.498Z",validTo:"2027-05-31",
 digest:vitaSandarRelaxDigest,proof:"bada, leka eller koppla av i solen.",
 guidance:"Vita Sandars Campings aktuella poolsida beskriver avkoppling i solen och visar särskilda solstolar med parasoller vid bassängen. Västsveriges besöksinformation bekräftar samma poolområde. Uppgiften avser utemiljön vid poolbadet, inte sandstranden eller restaurangens uteservering. Kontrollera årets säsong, villkor och tillgång; ledig solstol eller öppettider garanteras inte."
};
export function verifyVitaSandarRelaxPages(operator,independent){
 const $=load(operator),photo=$("img[src]").filter((_,n)=>$(n).attr("src")===vitaSandarRelaxPhoto);
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||photo.length!==1||
    photo.attr("alt")!=="Camping med pool - vita sandars"||photo.closest(hidden).length||
    photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Vita Sandar pool photo attribution changed");
 const a=nordicPageFingerprint(operator,vitaSandarRelaxArticle),d=nordicPageFingerprint(independent,vitaSandarRelaxIndependent);
 if(a.canonical!==vitaSandarRelaxArticle||!a.text.includes("På Vita Sandars Camping finns ett poolområde")||!a.text.includes(vitaSandarRelaxReview.proof)||
    d.canonical!==vitaSandarRelaxIndependent||!d.text.includes("besöka campingens poolområde?")||!d.text.includes("Vita Sannar 46493 Mellerud"))throw Error("Vita Sandar pool identity changed");
 return a.text;
}
export async function readVitaSandarRelax(url,fetchOfficial,fetchImpl=fetch){
 if(url!==vitaSandarRelaxArticle)throw Error("Wrong Vita Sandar photo publisher");
 const [operator,independent]=await Promise.all([fetchOfficial(url),fetchOfficial(vitaSandarRelaxIndependent)]);
 const text=verifyVitaSandarRelaxPages(operator,independent);
 const r=await fetchSourceResponse(vitaSandarRelaxPhoto,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==vitaSandarRelaxPhoto||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
    (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==159369)){await r.body?.cancel();throw Error("Vita Sandar photograph unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==159369||digest!==vitaSandarRelaxDigest)throw Error("Vita Sandar photograph changed");
 return {digest,text};
}

export const molleRelaxArticle="https://firstcamp.se/destinationer/molle-hoganas/aktiviteter";
export const molleRelaxIndependent="https://www.hoganas.se/boende-trafik--miljo/trafik/parkering/parkering-och-stallplats-for-husbilar/first-camp-molle.html";
const mollePhotoPath="/_next/image?url=https%3A%2F%2Ffirstcamp.fra1.digitaloceanspaces.com%2Fcms-public%2F2022%2F06%2FMolle-Hoganas-2026-2-1024x683.jpg&w=640&q=75";
export const molleRelaxPhoto="https://firstcamp.se"+mollePhotoPath;
export const molleRelaxDigest="a4d23d5b139364c615d7dde14bd1808a3d6d6ff6fff2d50d742c65faa64c1571";
// Exact owner-linked 2026 pool photograph visibly shows reclining blue
// loungers in a dedicated deck row. The municipality's July 2026
// site record independently confirms the same camp and pool identity.
export const molleRelaxReview={
 market:"se",facilityId:"first-camp-molle-utebad",sectionId:"first-camp-molle-utebad",key:"relaxArea",available:true,
 destination:["First Camp Mölle utebad","First Camp","1284","First Camp Mölle utebad","Kullabergsvägen 286","outdoor",false],
 website:molleRelaxArticle,url:molleRelaxArticle,checkedAt:"2027-01-02T08:07:00.000Z",validTo:"2027-05-31",
 digest:molleRelaxDigest,proof:"föräldrar kan sola och njuta av värmen precis bredvid poolkanten.",
 guidance:"First Camp Mölles aktuella poolsida beskriver solbad vid bassängkanten och visar en separat rad liggstolar på pooldäcket. Höganäs kommun bekräftar samma camping och poolområde vid Kullabergsvägen 286. Uppgiften avser utemiljön vid poolen, inte en inomhusrelax eller annan campinganläggning. Kontrollera årets badsäsong och tillgång; ledig stol eller öppettider garanteras inte."
};
export function verifyMolleRelaxPages(operator,independent){
 const $=load(operator),photo=$("img[src]").filter((_,n)=>$(n).attr("src")===mollePhotoPath);
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||photo.length!==1||
    photo.attr("alt")!=="Barn som badar i poolen på Mölle - Haganäs camping"||photo.closest(hidden).length||
    photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Mölle pool photo attribution changed");
 const a=nordicPageFingerprint(operator,molleRelaxArticle),d=nordicPageFingerprint(independent,molleRelaxIndependent);
 if(a.title!=="First Camp Mölle – Höganäs - Aktiviteter"||!a.text.includes(molleRelaxReview.proof)||
    d.title!=="First Camp Mölle – Höganäs kommun"||!d.text.includes("Kullabergsvägen 286, 263 77 Mölle.")||!d.text.includes("Det finns pool, minigolf, lekplats"))throw Error("Mölle pool identity changed");
 return a.text;
}
export async function readMolleRelax(url,fetchOfficial,fetchImpl=fetch){
 if(url!==molleRelaxArticle)throw Error("Wrong Mölle photo publisher");
 const [operator,independent]=await Promise.all([fetchOfficial(url),fetchOfficial(molleRelaxIndependent)]);
 const text=verifyMolleRelaxPages(operator,independent);
 const r=await fetchSourceResponse(molleRelaxPhoto,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==molleRelaxPhoto||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
    (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==47126)){await r.body?.cancel();throw Error("Mölle photograph unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==47126||digest!==molleRelaxDigest)throw Error("Mölle photograph changed");
 return {digest,text};
}
export const tosselillaMapArticle="https://tosselilla.se/infor-besoket/";
export const tosselillaMapIndependent="https://www.visitystadosterlen.se/guide-familjens-aventyr";
export const tosselillaMapGym="https://tomelilla.se/upplevaochgora/naturochfriluftsliv/naturreservatochnaturomraden/naturreservat/kronoskogen.1044.html";
export const tosselillaMapPhoto="https://tosselilla.se/wp-content/uploads/2025/07/Tosselilla_Karta_2025.jpg";
export const tosselillaMapDigest="da84015bf1888a0b5a6d8e06102970af54e6bee85f79fb416e7fac541bda4077";
// Current official complete park map explicitly labels item 33 Bastu in
// the waterpark and all ordinary physical attractions. Current regional
// source confirms nine pools; the municipality puts outdoor exercise
// equipment in the adjacent Kronoskogen reserve, outside the waterpark.
const tosselillaMapCommon={
 market:"se",facilityId:"tosselilla-vattenlandet",sectionId:"tosselilla-vattenlandet",
 destination:["Tosselilla Vattenlandet","Tosselilla Sommarland","1270","Tosselilla Vattenlandet","Svampakorset","outdoor",false],
 website:"https://tosselilla.se/vattenland/",url:tosselillaMapArticle,checkedAt:"2027-01-02T08:37:00.000Z",validTo:"2027-05-31",
 digest:tosselillaMapDigest,proof:"På Tosselillakartan kan du se var de olika aktiviteterna ligger i förhållande till varandra"
};
export const tosselillaMapReviews=[
 {...tosselillaMapCommon,key:"sauna",available:true,guidance:"Tosselillas aktuellt länkade officiella parkkarta från 2025 markerar bastu som nummer 33 i vattenlandet. Uppgiften avser den fysiska bastun, inte bekräftade öppettider, avgifter eller tillträde under årets badsäsong. Kontrollera med parken före besök."},
 {...tosselillaMapCommon,key:"gym",available:false,guidance:"Den dokumenterade vattenparken vid Tosselilla har bassänger, vattenrutschbanor och badfaciliteter; inget separat gym med träningsutrustning ingår där enligt aktuell parkkarta. Tomelilla kommun beskriver ett utegym i det angränsande naturreservatet Kronoskogen; det är en separat plats. Lek- och klätterattraktioner i parken påverkas inte."},
 {...tosselillaMapCommon,key:"hotTub",available:false,guidance:"Tosselillas aktuellt länkade fullständiga parkkarta och regional besöksinformation dokumenterar nio pooler samt vattenattraktioner i vattenlandet. Ingen separat varm bubbelbassäng är dokumenterad utöver de ordinarie bad- och lekbassängerna. Uppgiften gäller inte andra anläggningar eller eventuella integrerade vattenstrålar; kontrollera årets säsong."}
];
export function verifyTosselillaMapPages(operator,independent,gym){
 const $=load(operator),map=$("main a[href]").filter((_,n)=>$(n).attr("href")===tosselillaMapPhoto);
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||map.length!==1||map.text().trim()!=="Se hela kartan"||map.closest(hidden).length||map.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Tosselilla map binding changed");
 const a=nordicPageFingerprint(operator,tosselillaMapArticle),d=nordicPageFingerprint(independent,tosselillaMapIndependent),m=nordicPageFingerprint(gym,tosselillaMapGym);
 if(a.title!=="Inför besöket - Tosselilla"||!a.text.includes(tosselillaMapCommon.proof)||
    !d.text.includes("Tosselilla Sommarland")||!d.text.includes("vattenrutschkanor och nio pooler.")||
    !m.text.includes("ligger intill Tosselilla sommarland")||!m.text.includes("ett utegym med tio stationer."))throw Error("Tosselilla exact site scope changed");
 return a.text;
}
export async function readTosselillaMap(url,fetchOfficial,fetchImpl=fetch){
 if(url!==tosselillaMapArticle)throw Error("Wrong Tosselilla map publisher");
 const [operator,independent,gym]=await Promise.all([fetchOfficial(url),fetchOfficial(tosselillaMapIndependent),fetchOfficial(tosselillaMapGym)]);
 const text=verifyTosselillaMapPages(operator,independent,gym);
 const r=await fetchSourceResponse(tosselillaMapPhoto,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==tosselillaMapPhoto||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
    (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==1490347)){await r.body?.cancel();throw Error("Tosselilla map unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==1490347||digest!==tosselillaMapDigest)throw Error("Tosselilla map changed");
 return {digest,text};
}
export const rorholmsRelaxArticle="https://www.rorholmsbadet.se/services/pool/";
export const rorholmsRelaxMunicipal="https://www.tierp.se/underwebbar/badhus-och-utebad/badkarta/rorholmsbadet-i-soderfors.html";
export const rorholmsRelaxPhoto="https://www.rorholmsbadet.se/_astro/6a2280e854b9814ebfcafa19_2000px-POOL-12.Bx4yHUdm.webp";
export const rorholmsRelaxDigest="ab3b93f47533913e8dc0a63179d37aa1aa23e3afdaf8c372fb939cd35254e06e";
// Operator exact photographed outdoor pool deck has a row of dedicated
// reclining loungers. The municipality's updated 18 Nov 2026 named page
// locates the privately owned bath next to Rörholmsbadets camping. Operator
// explicitly states the pool is a family bath with day-pass entry; future
// season opening and furniture availability are not inferred.
export const rorholmsRelaxReview={
 market:"se",facilityId:"rorholmsbadet",sectionId:"rorholmsbadet",key:"relaxArea",available:true,
 destination:["Rörholmsbadet","Rörholmsbadet Camping","0360","Rörholmsbadet","Ängsbacksvägen 1","outdoor",false],
 website:rorholmsRelaxArticle,url:rorholmsRelaxArticle,checkedAt:"2027-01-02T09:07:45.487Z",validTo:"2027-05-31",
 digest:rorholmsRelaxDigest,proof:"Här kan du njuta av soliga dagar, svalkande dopp och en härlig stund vid vår utomhuspool.",
 guidance:"Rörholmsbadets aktuella, officiella bild visar särskilda solstolar vid den avgränsade utomhuspoolens trädäck. Tierps kommun bekräftar att badet ligger vid den namngivna campingen. Kontrollera årets säsongsöppning och tillgång; ingen garanti för ledig stol eller avgift."
};
export function verifyRorholmsRelaxPages(operator,municipal){
 const $=load(operator),path=new URL(rorholmsRelaxPhoto).pathname,
  photo=$("img[src]").filter((_,n)=>$(n).attr("src")===path);
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||photo.length!==1||photo.closest(hidden).length||
    photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Rörholmsbadet photo attribution changed");
 const a=nordicPageFingerprint(operator,rorholmsRelaxArticle),m=nordicPageFingerprint(municipal,rorholmsRelaxMunicipal);
 if(a.title!=="Rörholmsbadet Camping"||a.canonical!==rorholmsRelaxArticle||a.headings.length!==1||a.headings[0]!=="Simbassäng"||
   !a.text.includes(rorholmsRelaxReview.proof)||!a.text.includes("På Rörholmsbadet Camping hittar du en badanläggning för hela familjen.")||
   m.canonical!==rorholmsRelaxMunicipal||!m.text.includes("Badet ligger i anslutning till Rörholmsbadets camping.")||
   !m.text.includes("Rörholmsbadet är privatägt.")||!m.text.includes("Ängsbacksvägen 1, 815 76 Söderfors"))
    throw Error("Rörholmsbadet physical pool identity changed");
 return a.text;
}
export async function readRorholmsRelax(url,fetchOfficial,fetchImpl=fetch){
 if(url!==rorholmsRelaxArticle)throw Error("Wrong Rörholmsbadet photo publisher");
 const [operator,municipal]=await Promise.all([fetchOfficial(url),fetchOfficial(rorholmsRelaxMunicipal)]);
 const text=verifyRorholmsRelaxPages(operator,municipal);
 const r=await fetchSourceResponse(rorholmsRelaxPhoto,{redirect:"error",headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==rorholmsRelaxPhoto||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")||
    (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==304780)){await r.body?.cancel();throw Error("Rörholmsbadet photograph unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==304780||digest!==rorholmsRelaxDigest)throw Error("Rörholmsbadet photograph changed");
 return {digest,text};
}
export const ansiaRelaxArticle="https://www.ansiabadpark.se/";
export const ansiaRelaxIndependent="https://visitlycksele.se/ansia-badpark/";
export const ansiaRelaxMap="https://www.ansiabadpark.se/uploads/1/3/4/7/134783736/karta-fr-n-folder-utan-grill_orig.jpg";
export const ansiaRelaxDigest="820759416e8719a37dce3749a539e827c9ca426873a529feda8d39526389ef2a";
// The current official map explicitly labels a separate SOLDECK immediately
// adjacent to the wave pool, distinct from the ordinary grass and restaurant
// seating. This is a dedicated outdoor sun-rest space, not evidence of
// loungers, covered seating or indoor spa access. Independent DMO identifies
// this exact waterpark and its separate nearby campground/hotel.
export const ansiaRelaxReview={
 market:"se",facilityId:"ansia-badpark",sectionId:"ansia-badpark",key:"relaxArea",available:true,
 destination:["Ansia Badpark","Lycksele kommun","2481","Ansia Badpark","Sorselevägen 1","outdoor",false],
 website:ansiaRelaxArticle,url:ansiaRelaxArticle,checkedAt:"2027-01-02T09:25:39.726Z",validTo:"2027-05-31",
 digest:ansiaRelaxDigest,proof:"Välkommen till Ansia Badpark",
 guidance:"Ansia Badparks aktuella officiella anläggningskarta markerar ett särskilt soldäck direkt vid vågbassängen. Detta är en avsedd sol- och viloyta i själva utebadet, inte den närliggande campingens relax. Solstolar, tak och lediga platser är inte bekräftade. Kontrollera årets säsong och tillgång."
};
export function verifyAnsiaRelaxPages(operator,independent){
 const $=load(operator),path=new URL(ansiaRelaxMap).pathname,
  map=$("img[src]").filter((_,n)=>$(n).attr("src")===path);
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||map.length!==1||map.attr("alt")!=="Ansia Badpark Karta"||map.closest(hidden).length||
  map.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Ansia Badpark map binding changed");
 const a=nordicPageFingerprint(operator,ansiaRelaxArticle),d=nordicPageFingerprint(independent,ansiaRelaxIndependent);
 if(a.title!=="Start"||!a.text.includes(ansiaRelaxReview.proof)||!a.text.includes("På Ansia Badpark finns många spännande attraktioner och bassänger.")||
  d.canonical!==ansiaRelaxIndependent||d.title!=="Ansia Badpark – Visit Lycksele"||!d.text.includes("Sorselevägen 1, Lycksele")||
  !d.text.includes("Badparken ligger inom gångavstånd från såväl First camp Ansia som Hotell Lappland"))throw Error("Ansia Badpark exact site identity changed");
 return a.text;
}
export async function readAnsiaRelax(url,fetchOfficial,fetchImpl=fetch){
 if(url!==ansiaRelaxArticle)throw Error("Wrong Ansia map publisher");
 const [operator,independent]=await Promise.all([fetchOfficial(ansiaRelaxArticle),fetchOfficial(ansiaRelaxIndependent)]);
 const text=verifyAnsiaRelaxPages(operator,independent);
 const r=await fetchSourceResponse(ansiaRelaxMap,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==ansiaRelaxMap||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
  (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==130372)){await r.body?.cancel();throw Error("Ansia Badpark map unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==130372||digest!==ansiaRelaxDigest)throw Error("Ansia Badpark map changed");
 return {digest,text};
}
export const ramselePhotoArticle="https://www.ramselecamping.net/";
export const ramselePhotoIndependent="https://www.hogakusten.com/sv/ramsele-camping";
export const ramselePoolPhoto="https://www.ramselecamping.net/images/gallery-pool.webp";
export const ramselePoolAerial="https://www.ramselecamping.net/images/hero-river-camping.webp";
export const ramseleAerialDigest="fe5bac7da684bac1ae124f077799825b13fa4a926916baaf41f6bae6e5a19169";
export const ramselePhotoDigest="ae1d7b319ff7f23aad03c804fb01f974bc008b5a348aa5b4fa2f10bbc45cbb7d";
const ramseleCommon={
 market:"se",facilityId:"ramsele-tempererade-bad",sectionId:"ramsele-tempererade-bad",
 destination:["Ramsele tempererade bad","Ramsele Camping","2283","Ramsele tempererade bad","Kyrkvägen 24","outdoor",false],
 website:ramselePhotoArticle,url:ramselePhotoArticle,checkedAt:"2027-01-02T09:33:43.255Z",validTo:"2027-05-31",
 digest:ramselePhotoDigest,proof:"två tempererade pooler och aktiviteter för hela familjen."
};
// Exact operator photography, not a generic illustration: front-on image
// shows real reclining loungers and both pools, and the separately linked
// whole venue aerial confirms the complete perimeter and only small slide.
// A current regional DMO confirms both ordinary outdoor pools.
export const ramselePhotoReviews=[
 {...ramseleCommon,key:"relaxArea",available:true,guidance:"Ramsele Campings aktuella officiella fotografi från det avgränsade poolområdet visar särskilda solstolar intill utebassängen, skilda från vanliga bänkar och picknickbord. Höga Kusten bekräftar samma campingbad. Ingen garanti för ledig stol eller årets säsongsöppning."},
 {...ramseleCommon,key:"divingTower",available:false,guidance:"Ramsele Campings aktuella officiella bilder visar de två ordinarie utomhusbassängerna och hela poolområdet med en liten vattenrutschbana men inget fast upphöjt hopptorn. Den separata vedeldade badtunnan och Faxälvens vattenmiljö omfattas inte. Kontrollera årets säsong och tillgång."}
];
export function verifyRamselePhotoPages(operator,independent){
 const $=load(operator),path=new URL(ramselePoolPhoto).pathname,
  photo=$("img[src]").filter((_,n)=>$(n).attr("src")===path),
  aerial=$("img[src]").filter((_,n)=>$(n).attr("src")===new URL(ramselePoolAerial).pathname);
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 const invisible=node=>node.closest(hidden).length||node.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""));
 if($("base,head meta[http-equiv=refresh i]").length||photo.length!==2||aerial.length!==2||
  !["Ramsele Camping vid Faxälven","Flygvy över Ramsele Camping, poolerna och Faxälven"].every(alt=>aerial.filter((_,el)=>$(el).attr("alt")===alt&&!invisible($(el))).length===1)||
  !["Poolområdet på Ramsele Camping","De två tempererade poolerna på Ramsele Camping"].every(alt=>photo.filter((_,el)=>$(el).attr("alt")===alt&&!invisible($(el))).length===1))throw Error("Ramsele pool photograph binding changed");
 const a=nordicPageFingerprint(operator,ramselePhotoArticle),d=nordicPageFingerprint(independent,ramselePhotoIndependent);
 if(a.title!=="Ramsele Camping | Stugor och camping vid Faxälven"||a.canonical!==ramselePhotoArticle||!a.text.includes(ramseleCommon.proof)||
  d.title!=="Ramsele Camping | Höga Kusten"||d.canonical!==ramselePhotoIndependent||
  !d.text.includes("Kyrkvägen, 880 40 Ramsele")||!d.text.includes("Vid utomhuspoolen finns en barnpool"))throw Error("Ramsele pool identity changed");
 return a.text;
}
export async function readRamselePhoto(url,fetchOfficial,fetchImpl=fetch){
 if(url!==ramselePhotoArticle)throw Error("Wrong Ramsele photograph publisher");
 const [operator,independent]=await Promise.all([fetchOfficial(ramselePhotoArticle),fetchOfficial(ramselePhotoIndependent)]);
 const text=verifyRamselePhotoPages(operator,independent);
 const r=await fetchSourceResponse(ramselePoolPhoto,{redirect:"error",headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==ramselePoolPhoto||r.headers.has("refresh")||!/^(?:image\/webp|application\/octet-stream)(?:;|$)/iu.test(r.headers.get("content-type")??"")||
  (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==523736)){await r.body?.cancel();throw Error("Ramsele pool photograph unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==523736||digest!==ramselePhotoDigest||Buffer.from(bytes.subarray(0,4)).toString("ascii")!=="RIFF"||Buffer.from(bytes.subarray(8,12)).toString("ascii")!=="WEBP")throw Error("Ramsele pool photograph changed");
 // The exact origin currently serves these WebP files as octet-stream.
 // Require bytes, content type, magic and both reviewed hashes before reuse.
 const ar=await fetchSourceResponse(ramselePoolAerial,{redirect:"error",headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(ar.status!==200||ar.redirected||ar.url!==ramselePoolAerial||ar.headers.has("refresh")||!/^(?:image\/webp|application\/octet-stream)(?:;|$)/iu.test(ar.headers.get("content-type")??"")||
  (ar.headers.has("content-length")&&Number(ar.headers.get("content-length"))!==1011296)){await ar.body?.cancel();throw Error("Ramsele pool aerial unavailable or changed");}
 const aerialBytes=await readSourceResponse(ar,"bytes"),aerialDigest=createHash("sha256").update(aerialBytes).digest("hex");
 if(aerialBytes.byteLength!==1011296||aerialDigest!==ramseleAerialDigest||Buffer.from(aerialBytes.subarray(0,4)).toString("ascii")!=="RIFF"||Buffer.from(aerialBytes.subarray(8,12)).toString("ascii")!=="WEBP")throw Error("Ramsele pool aerial changed");
 return {digest,text};
}
export const grodisPhotoArticle="https://www.bjorkbacken.se/sv/vattenlekpark-grodis-i-vimmerby";
export const grodisPhotoIndependent="https://www.vimmerby.com/se-gora/bjorkbackens-aventyrsgolf-och-vattenlekplats/";
export const grodisAerial="https://www.bjorkbacken.se/sites/cb_bjorkbacken/files/styles/slide_large/public/Bj%C3%B6rkbacken%20Dr%C3%B6nare%20%281%20av%206%292.jpg.webp";
export const grodisPhotoDigest="300b47159bf98bdd1c1e6af651d6512458c170441f5553d1be152a52047001bd";
const grodisCommon={
 market:"se",facilityId:"vattenlekpark-grodis",sectionId:"vattenlekpark-grodis",
 destination:["Vattenlekpark Grodis","Björkbacken","0884","Vattenlekpark Grodis","Traktorgatan 3","outdoor",false],
 website:grodisPhotoArticle,url:grodisPhotoArticle,checkedAt:"2027-01-02T10:05:00.000Z",validTo:"2027-05-31",
 digest:grodisPhotoDigest,proof:"fyra tempererade pooler med ett djup mellan 30 cm och 1 meter"
};
// Owner's linked aerial shows all four shallow basins, their waterplay
// fixtures and dozens of dedicated reclining loungers across the grass.
// Separate current independent DMO corroborates all four small basins.
// The coffee-cup waterplay is not a classified spa/hot tub.
export const grodisPhotoReviews=[
 {...grodisCommon,key:"divingTower",available:false,guidance:"Grodis fyra dokumenterade pooler är 0,30–1 meter djupa. Operatörens flygbild visar alla fyra och lekutrustningen utan fast upphöjt hopptorn. Vattenlekställningar och rutschkanor är inte hopptorn. Kontrollera årets säsong och badregler."},
 {...grodisCommon,key:"relaxArea",available:true,guidance:"Björkbackens aktuella flygbild av Vattenlekpark Grodis visar en stor gräsyta med särskilda solstolar runt de fyra utomhuspoolerna. Detta avser en anordnad yta för vila i solen inne på vattenlekparkens område, inte hotellets separata spa eller restaurang. Ingen garanti för ledig stol eller öppettider."}
];
export function verifyGrodisPhotoPages(operator,independent){
 const $=load(operator),path=new URL(grodisAerial).pathname;
 const photo=$("main img[src]").filter((_,n)=>{try{return new URL($(n).attr("src"),grodisPhotoArticle).pathname===path;}catch{return false;}});
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||photo.length!==1||photo.attr("alt")!=="Drönarbild av poolområdet på Björkbacken"||photo.closest(hidden).length||
  photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Grodis photo binding changed");
 const a=nordicPageFingerprint(operator,grodisPhotoArticle),d=nordicPageFingerprint(independent,grodisPhotoIndependent);
 if(a.title!=="Vattenlekpark Grodis i Vimmerby | Lek & bad för hela familjen | Björkbacken"||a.canonical!==grodisPhotoArticle||!a.text.includes(grodisCommon.proof)||
  d.canonical!==grodisPhotoIndependent||d.title!=="Björkbackens Äventyrsgolf och Vattenlekplats - Vimmerby Turistbyrå"||!d.text.includes("fyra mindre tempererade bassänger."))throw Error("Grodis exact site identity changed");
 return a.text;
}
export async function readGrodisPhoto(url,fetchOfficial,fetchImpl=fetch){
 if(url!==grodisPhotoArticle)throw Error("Wrong Grodis photograph publisher");
 const [operator,independent]=await Promise.all([fetchOfficial(grodisPhotoArticle),fetchOfficial(grodisPhotoIndependent)]);
 const text=verifyGrodisPhotoPages(operator,independent);
 const r=await fetchSourceResponse(grodisAerial,{redirect:"error",headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==grodisAerial||r.headers.has("refresh")||!/^(?:image\/webp|application\/octet-stream)(?:;|$)/iu.test(r.headers.get("content-type")??"")||
  (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==164214)){await r.body?.cancel();throw Error("Grodis aerial unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==164214||digest!==grodisPhotoDigest||Buffer.from(bytes.subarray(0,4)).toString("ascii")!=="RIFF"||Buffer.from(bytes.subarray(8,12)).toString("ascii")!=="WEBP")throw Error("Grodis photograph changed");
 return {digest,text};
}
export const solvikenPhotoArticle="https://www.hoganas.se/besok--upplev/badplatser-och-strander/har-kan-du-bada.html#SolvikeniMolle";
export const solvikenPhotoIndependent="https://www.naturkartan.se/en/skane-lan/solviken-i-molle";
export const solvikenAerial="https://uploads.naturkartan-cdn.se/cb060a90550f05f6324f000a54c948bc.jpg";
export const solvikenPhotoDigest="e79c1579b8632075195a0ddf567fefd6c0fb01f41d29283d2215872bc6bc69fb";
const solvikenCommon={
 market:"se",facilityId:"solvikens-barnbassang",sectionId:"solvikens-barnbassang",
 destination:["Solvikens barnbassäng","Mölle By- och Kulturförening","1284","Solvikens barnbassäng","Norra Strandvägen","outdoor",false],
 website:solvikenPhotoArticle,url:solvikenPhotoArticle,checkedAt:"2027-01-02T10:36:29.909Z",validTo:"2027-05-31",
 digest:solvikenPhotoDigest,proof:"Bassängen är endast 0,5 meter djup och är ej uppvärmd."
};
// Exact current local municipality describes one shallow unheated child-only
// basin, and distinctly identifies the community operator and natural sea
// bathing. Naturkartan's named, currently visible whole-bay aerial shows
// the complete rectangular basin perimeter without a tower or second tub,
// and no building/gym/sauna at the bare pool site. Reviewed through the
// current public image search; bytes pinned below. Independent exact
// firsthand https://beachkind.se/en/blogs/beachkind-stories/strander
// 2027-01-02T10:35:55.034Z normalized SHA256
// 458a06680f2e23073317f4c986eeca5c3523af43b877cf755c705f21ff6f5b70
// corroborates separate kiddie pool, cold outdoor shower and playground.
export const solvikenPhotoReviews=[
 {...solvikenCommon,key:"divingTower",available:false,guidance:"Höganäs kommun beskriver Solvikens barnbassäng som en ouppvärmd utomhusbassäng, endast för barn och 0,5 meter djup. Den publicerade översiktsbilden av hela badområdet visar en enda grund barnbassäng utan fast hopptorn. Uppgiften avser inte den separata havsbadplatsens brygga eller klippor."},
 {...solvikenCommon,key:"hotTub",available:false,guidance:"Den dokumenterade Solvikens barnbassäng är en vanlig grund ouppvärmd bassäng för barn. Kommunens beskrivning och Naturkartans översiktsbild anger inte någon separat bubbelpool inom själva barnbassängens badområde. Andra anläggningar i Mölle omfattas inte."},
 {...solvikenCommon,key:"gym",available:false,guidance:"Solvikens barnbassäng är en liten separat grund utomhusbassäng vid stranden. Kommunens aktuella anläggningsbeskrivning och hela områdets översiktsbild visar ingen egen utrustad träningslokal eller gym inom själva barnbassängens badområde. Uppgiften avser inte Mölles övriga träningsanläggningar."},
 {...solvikenCommon,key:"sauna",available:false,guidance:"Kommunens aktuella beskrivning av Solvikens barnbassäng och Naturkartans kompletta översiktsbild visar en grund ouppvärmd utomhusbassäng direkt vid strand och lekplats, utan en egen bastuanläggning i poolområdet. Uppgiften avser inte separata bastur i Mölle eller resten av Kullaberg."}
];
export function verifySolvikenPhotoPages(operator,independent){
 const $=load(independent),path=new URL(solvikenAerial).pathname;
 const images=$(".slideshow:not(.is-in-modal) .slideshow--media img[src]").filter((_,n)=>{try{return new URL($(n).attr("src"),solvikenPhotoIndependent).pathname===path&&new URL($(n).attr("src"),solvikenPhotoIndependent).origin===new URL(solvikenAerial).origin;}catch{return false;}});
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 if($("base,head meta[http-equiv=refresh i]").length||images.length!==1||images.closest(hidden).length||
  images.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Solviken aerial attribution changed");
 const a=nordicPageFingerprint(operator,solvikenPhotoArticle),d=nordicPageFingerprint(independent,solvikenPhotoIndependent),q=load(operator);
 const title=q('[id="SolvikeniMolle"]');
 if(title.length!==1||a.canonical!==solvikenPhotoArticle.split("#")[0]||a.title!=="Här kan du bada – Höganäs kommun"||
    a.digest!=="eae783418e415a656ebf8daffc2887f7b3eaa18f0ee0cdb0cb851351b000b84c"||
    !["Solvikens badplats sköts av Höganäs kommun, och bassängen sköts av Mölle Byaförening som också har en daglig tillsyn av den.","Bassängen som enbart är för barn",solvikenCommon.proof].every(p=>a.text.includes(p))||
    d.title!=="Solviken — Naturkartan"||d.canonical!==""||
    !["Solviken beach is a lovely rocky beach right at the foot of Kullaberg","for the little ones there is an outdoor pool (open 10-20) to play in","Address Norra Strandvägen"].every(p=>d.text.includes(p)))throw Error("Solviken exact child basin identity changed");
 return a.text;
}
export async function readSolvikenPhoto(url,fetchOfficial,fetchImpl=fetch){
 if(url!==solvikenPhotoArticle)throw Error("Wrong Solviken photograph publisher");
 const [operator,independent]=await Promise.all([fetchOfficial(solvikenPhotoArticle),fetchOfficial(solvikenPhotoIndependent)]);
 const text=verifySolvikenPhotoPages(operator,independent);
 const r=await fetchSourceResponse(solvikenAerial,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==solvikenAerial||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
  (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==2282062)){await r.body?.cancel();throw Error("Solviken aerial unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=verifiedSolvikenAerialBytes(bytes);
 return {digest,text};
}
export function verifiedSolvikenAerialBytes(bytes){
 const digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==2282062||digest!==solvikenPhotoDigest||bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff)throw Error("Solviken aerial changed");
 return digest;
}
export const arildPoolArticle153="https://arild.se/bassangen/";
export const arildPoolIndependent153="https://www.hssim.com/start/?ID=606510";
export const arildPoolPhoto153="https://www-static.arild.se/wp-content/uploads/2020/06/AB_Bassangen_1200x300px_NY_2.jpg";
export const arildPoolPhotoDigest153="379bced44a70eb6f229d94a6e840ef22d985382ddae6a0ef98f69a78d913ba94";
const arildCommon153={
 market:"se",facilityId:"arilds-utebassang",sectionId:"arilds-utebassang",
 destination:["Arilds utebassäng","Arilds Byalag","1284","Arilds utebassäng","Badstigen","outdoor",false],
 website:arildPoolArticle153,url:arildPoolArticle153,checkedAt:"2027-01-02T10:49:26.167Z",validTo:"2027-05-31",
 digest:arildPoolPhotoDigest153,proof:"Dagsbiljett kan också lösas i hamnkiosken."
};
// The currently published owner header image shows the ordinary rectangular
// pool, its 0.8/1.6 m depth marks and ordinary pool boundaries, not the
// natural Klötet shore. The official current swimming school independently
// distinguishes this outdoor basin from nearby Badhuset and natural shore.
// Owner's day ticket outlet in the harbour is explicitly off-site.
export const arildPoolReviews153=[
 {...arildCommon153,key:"divingTower",available:false,guidance:"Arilds Byalags aktuella bild av den vanliga rektangulära utebassängen visar djupmarkeringarna 0,8 och 1,6 meter och ingen fast upphöjd hoppplattform vid bassängen. Helsingborgs Simsällskap bekräftar samma bassäng vid Klötet, skild från naturbadet. Uppgiften avser inte hoppregler eller klippbadet."},
 {...arildCommon153,key:"cafe",available:false,guidance:"Arilds Byalag anger att dagsbiljett kan lösas i hamnkiosken; från hamnen går man vidare till den avgränsade utebassängen via Badstigen. Det dokumenterade poolområdet har ingen egen kaféservering. Hamnens kiosk och andra serveringar i Arild är separata och påverkas inte."}
];
export function verifyArildPhotoPages153(operator,independent){
 const $=load(operator),target=$("#brxe-qxzzgg"),stylesheet=$('style[id="bricks-dynamic-data-inline-css"]'),meta=$('head meta[name="twitter:image"]');
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
 const css=stylesheet.text(),rules=[...css.matchAll(/#brxe-qxzzgg\s*\{([^}]*)\}/gu)];
 const background=rules.length===1?rules[0][1].match(/background-image\s*:\s*url\("([^"]+)"\)/u)?.[1]:undefined;
 if($("base,head meta[http-equiv=refresh i]").length||target.length!==1||stylesheet.length!==1||meta.length!==1||
    background!==arildPoolPhoto153||meta.attr("content")!==arildPoolPhoto153||target.closest(hidden).length||
    target.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Arild pool image binding changed");
 const a=nordicPageFingerprint(operator,arildPoolArticle153),d=nordicPageFingerprint(independent,arildPoolIndependent153);
 if(a.title!=="Bassängen – arild.se"||a.canonical!==arildPoolArticle153||
    a.digest!=="c887f6ae4e7777a889e265eb553dd7caa40d75130c6bd80861e054c57fdec746"||
    !a.text.includes(arildCommon153.proof)||!a.text.includes("Badstigen till Klötet.")||
    d.title!=="Helsingborgs Simsällskap — Sommarsimskola"||d.canonical!==arildPoolIndependent153||
    !d.text.includes('Simskolan i Arild bedrivs i samarbete med Arilds byalag, i utomhusbassängen som ligger vid Klötet mellan Lockens grund och kommunala badplatsen "Badhuset".')||
    !d.text.includes("Bassängen är endast uppvärmd av solens strålar"))throw Error("Arild exact pool identity changed");
 return a.text;
}
export async function readArildPhoto153(url,fetchOfficial,fetchImpl=fetch){
 if(url!==arildPoolArticle153)throw Error("Wrong Arild photograph publisher");
 const [operator,independent]=await Promise.all([fetchOfficial(arildPoolArticle153),fetchOfficial(arildPoolIndependent153)]);
 const text=verifyArildPhotoPages153(operator,independent);
 const r=await fetchSourceResponse(arildPoolPhoto153,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==arildPoolPhoto153||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
  (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==182977)){await r.body?.cancel();throw Error("Arild photograph unavailable or changed");}
 const bytes=await readSourceResponse(r,"bytes"),digest=verifiedArildPhotoBytes153(bytes);
 return {digest,text};
}
export function verifiedArildPhotoBytes153(bytes){
 const digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==182977||digest!==arildPoolPhotoDigest153||bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff)throw Error("Arild photograph changed");
 return digest;
}

export const sonjasRelaxArticle154="https://sonjascamping.se/bad/";
export const sonjasRelaxPool154="https://sonjascamping.se/pool/";
export const sonjasRelaxIndependent154="https://www.oland.se/sonjas-camping-stugor";
export const sonjasRelaxPhoto154="https://sonjascamping.se/wp-content/uploads/2023/12/002.jpg";
export const sonjasRelaxDigest154="b53d665fb3bdd35a9e95dc7b9689506509435eed487035da71c8f5cd82ef1b59";
// The exact currently linked complete photo shows a row of reclining
// loungers on the grass behind the centre pool, distinct from the restaurant
// tables on the left. Both outdoor basins and the deck are in frame.
export const sonjasRelaxReview154={
 market:"se",facilityId:"sonjas-camping-pool",sectionId:"sonjas-camping-pool",key:"relaxArea",available:true,
 destination:["Sonjas Campings pool","Sonjas Camping & Stugor","0885","Sonjas Campings pool","John Emils gata 43","outdoor",false],
 website:sonjasRelaxPool154,url:sonjasRelaxArticle154,checkedAt:"2027-01-02T11:25:13.824Z",validTo:"2027-05-31",
 digest:sonjasRelaxDigest154,proof:"ett poolområde på campingen där du också hittar en babypool för de minsta.",
 guidance:"Sonjas Campings officiella bild visar en särskild rad liggstolar på gräsytan vid den stora bassängen, skild från restaurangens bord. Den egna poolinformationen och regionala besöksorganisationen bekräftar samma poolområde. Avser utemiljön vid badet; ledig stol eller inomhusrelax garanteras inte."
};
export function verifySonjasRelaxPages154(operator,pool,independent){
 const $=load(operator),photo=$('.entry-content .gallery.galleryid-150 a[href="'+sonjasRelaxPhoto154+'"] img[src="'+sonjasRelaxPhoto154+'"]');
 const invisible=node=>node.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||
  node.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""));
 if(photo.length!==1||invisible(photo))throw Error("Changed Sonjas photo gallery binding");
 const a=nordicPageFingerprint(operator,sonjasRelaxArticle154),b=nordicPageFingerprint(pool,sonjasRelaxPool154),c=nordicPageFingerprint(independent,sonjasRelaxIndependent154);
 if(a.title!=="Sol & Bad - Sonjas Camping - En familjecamping på norra Öland"||a.canonical!==sonjasRelaxArticle154||!a.text.includes(sonjasRelaxReview154.proof)||
    b.title!=="Pool & Bad på Norra Öland | Sonjas Camping & Stugor"||b.canonical!==sonjasRelaxPool154||!b.text.includes("hela området inhägnat med passage från receptionen.")||
    c.title!=="Sonjas Camping & Stugor | Öland"||c.canonical!==sonjasRelaxIndependent154||!c.text.includes("pool, jacuzzi, tvättstuga"))
 throw Error("Changed Sonjas exact pool identity");
 return a.text;
}
export async function readSonjasRelax154(url,fetchOfficial,fetchImpl=fetch){
 if(url!==sonjasRelaxArticle154)throw Error("Wrong Sonjas pool photo URL");
 const [operator,pool,independent]=await Promise.all([fetchOfficial(url),fetchOfficial(sonjasRelaxPool154),fetchOfficial(sonjasRelaxIndependent154)]);
 const text=verifySonjasRelaxPages154(operator,pool,independent);
 const r=await fetchSourceResponse(sonjasRelaxPhoto154,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==sonjasRelaxPhoto154||r.headers.has("refresh")||
  !/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||
  (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==272199)){await r.body?.cancel();throw Error("Sonjas pool photograph unavailable");}
 const bytes=await readSourceResponse(r,"bytes"),digest=verifiedSonjasRelaxBytes154(bytes);
 return {digest,text};
}
export function verifiedSonjasRelaxBytes154(bytes){
 const digest=createHash("sha256").update(bytes).digest("hex");
 if(bytes.byteLength!==272199||digest!==sonjasRelaxDigest154||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)
 throw Error("Changed Sonjas pool photograph");
 return digest;
}
const photoReviews=[...currentPhotoSeatingReviews160,...norrtaljeSeatingReviews160,...indoorSeatingPhotoReviews158,...vindelnPlanReviews157,...haggardsPoolReviews155,sonjasRelaxReview154,...arildPoolReviews153,...solvikenPhotoReviews,...grodisPhotoReviews,helsingborgTowerReview,kramforsRelaxReview,siljansnasRelaxReview,vitaSandarRelaxReview,molleRelaxReview,...tosselillaMapReviews,rorholmsRelaxReview,ansiaRelaxReview,...ramselePhotoReviews];
const amenities=reviewedFilterArticles(photoReviews,(article,url)=>{
 const review=photoReviews.find(r=>r.url===url);
 if(!review||article?.digest!==review.digest||typeof article.text!=="string")throw Error("Unverified Swedish photo review");
 return article;
},"swedishAmenities");
export const swedishPhotoAmenityPages=amenities.pages;
export function refreshSwedishPhotoAmenities(facilities,previousSections,fetchOfficial,trySource,stamp,today) {
 return amenities.refreshSweden(facilities,previousSections,url=>isCurrentPhotoSeating160(url)?readCurrentPhotoSeating160(url,fetchOfficial):isNorrtaljeSeating160(url)?readNorrtaljeSeating160(url,fetchOfficial):isIndoorSeatingPhoto158(url)?readIndoorSeatingPhoto158(url,fetchOfficial):url===vindelnArticle157?readVindelnPlan157(url,fetchOfficial):url===haggardsPhotoArticle155?readHaggardsPool155(url,fetchOfficial):url===sonjasRelaxArticle154?readSonjasRelax154(url,fetchOfficial):url===arildPoolArticle153?readArildPhoto153(url,fetchOfficial):url===solvikenPhotoArticle?readSolvikenPhoto(url,fetchOfficial):url===grodisPhotoArticle?readGrodisPhoto(url,fetchOfficial):url===ramselePhotoArticle?readRamselePhoto(url,fetchOfficial):url===ansiaRelaxArticle?readAnsiaRelax(url,fetchOfficial):url===rorholmsRelaxArticle?readRorholmsRelax(url,fetchOfficial):url===tosselillaMapArticle?readTosselillaMap(url,fetchOfficial):url===kramforsRelaxArticle?readKramforsRelax(url,fetchOfficial):url===siljansnasRelaxArticle?readSiljansnasRelax(url,fetchOfficial):url===vitaSandarRelaxArticle?readVitaSandarRelax(url,fetchOfficial):url===molleRelaxArticle?readMolleRelax(url,fetchOfficial):readHelsingborgTower(url,fetchOfficial),trySource,stamp,today);
}
