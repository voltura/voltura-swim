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

const amenities=reviewedFilterArticles([helsingborgTowerReview],(article,url)=>{
  if(url!==helsingborgTowerArticle||article?.digest!==helsingborgTowerDigest||typeof article.text!=="string")throw Error("Unverified Helsingborg photo review");
  return article;
},"swedishAmenities");
export const swedishPhotoAmenityPages=amenities.pages;
export function refreshSwedishPhotoAmenities(facilities,previousSections,fetchOfficial,trySource,stamp,today) {
  return amenities.refreshSweden(facilities,previousSections,url=>readHelsingborgTower(url,fetchOfficial),trySource,stamp,today);
}
