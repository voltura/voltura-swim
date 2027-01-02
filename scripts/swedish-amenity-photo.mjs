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
const photoReviews=[helsingborgTowerReview,kramforsRelaxReview,siljansnasRelaxReview];
const amenities=reviewedFilterArticles(photoReviews,(article,url)=>{
 const review=photoReviews.find(r=>r.url===url);
 if(!review||article?.digest!==review.digest||typeof article.text!=="string")throw Error("Unverified Swedish photo review");
 return article;
},"swedishAmenities");
export const swedishPhotoAmenityPages=amenities.pages;
export function refreshSwedishPhotoAmenities(facilities,previousSections,fetchOfficial,trySource,stamp,today) {
 return amenities.refreshSweden(facilities,previousSections,url=>url===kramforsRelaxArticle?readKramforsRelax(url,fetchOfficial):url===siljansnasRelaxArticle?readSiljansnasRelax(url,fetchOfficial):readHelsingborgTower(url,fetchOfficial),trySource,stamp,today);
}
