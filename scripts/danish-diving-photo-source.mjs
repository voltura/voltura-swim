import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const humlehoejTowerUrl="https://www.visitsonderjylland.dk/turist/planlaeg-din-ferie/humlehoej-hallen-gdk611222";
export const humlehoejMunicipalUrl="https://sonderborg.dk/kultur/svoemmehal/";
export const humlehoejTowerPhoto="https://files.guidedanmark.org/files/462/462_309432.jpg";
export const humlehoejTowerDigest="b007878540c8d621adc679dc1240bad3d3c5ab1383bc8e9135410335a8a66d64";

// The municipality confirms a publicly operated pool with a five-metre
// diving position; its text does not distinguish platform from springboard.
// The destination's own gallery image actually shows the fixed concrete
// tower with separate ladders and rigid platforms. Verify both observations
// before renewing the manually reviewed physical feature.
export function verifyHumlehoejTowerPages(tourism,municipal) {
  const $=load(tourism),photo=$("img[src]").filter((_,e)=>$(e).attr("src")===humlehoejTowerPhoto);
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
  if($("title").text().trim()!=="Humlehøj Hallen"||$("base,head meta[http-equiv=refresh i]").length||
     photo.length!==1||photo.attr("alt")!=="Humlehøj Hallen"||photo.closest(hidden).length||
     photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""))) throw Error("Humlehøj tower photograph attribution changed");
  const tourismText=reviewedArticleFingerprint(tourism,humlehoejTowerUrl).text;
  const municipalText=reviewedArticleFingerprint(municipal,humlehoejMunicipalUrl).text;
  if(!tourismText.includes("Udspring 1,3 og 5 m.")||
     !municipalText.includes("Humlehøj Svømmehal er en offentlig svømmhal i Sønderborg")||
     !municipalText.includes("Bassin med baner og udspring på 1,3 og 5 m")||
     !municipalText.includes("Stråbjergvej 1 6400 Sønderborg"))throw Error("Humlehøj tower venue or diving offer changed");
}
export async function readHumlehoejTower(url,fetchImpl=fetch) {
  if(url!==humlehoejTowerUrl)throw Error("Wrong Humlehøj tower publisher");
  const [tourism,municipal]=await Promise.all([fetchNordicSource(url,{fetchImpl}),fetchNordicSource(humlehoejMunicipalUrl,{fetchImpl})]);
  verifyHumlehoejTowerPages(tourism,municipal);
  const r=await fetchSourceResponse(humlehoejTowerPhoto,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.redirected||r.url!==humlehoejTowerPhoto||r.headers.has("refresh")||
     !/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Humlehøj tower photograph unavailable");
  }
  const bytes=await readSourceResponse(r,"bytes");
  if(bytes.length!==96885)throw Error("Humlehøj tower photograph changed");
  return bytes;
}

export const fredericiaTowerArticle="https://www.fic.dk/da/svoem-leg/svoemmehal-sauna";
export const fredericiaTowerPhoto="https://www.fic.dk/sites/f-i-ctest.subsites.fredericia.dk/files/styles/os2web_image_paragraph/public/2025-09/1_0.png?itok=hMUP8M1_";
export const fredericiaTowerDigest="a42f38b8f9eee9d88d9a8b6c2b088828a85d9c9efba06ac96f7217acbce14ed7";

// The venue's own spring-pool photo resolves the otherwise generic 5m
// 'vippe' wording: the highest structure is a rigid, full-width platform
// fixed on the painted central tower; the lower green board is distinct.
export function verifyFredericiaTowerPage(html) {
  const $=load(html),photo=$("img[src]").filter((_,e)=>new URL($(e).attr("src"),fredericiaTowerArticle).href===fredericiaTowerPhoto);
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
  const article=reviewedArticleFingerprint(html,fredericiaTowerArticle).text;
  if($("base,head meta[http-equiv=refresh i]").length||photo.length!==1||
     photo.attr("alt")!=="Fredericia Svømmehal"||photo.closest(hidden).length||
     photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""))||
     !article.includes("Springbassin med 1, 3 og 5 meter vipper – 4,1 meter dybt for sikker springtræning"))
    throw Error("Fredericia spring pool or photo attribution changed");
}
export async function readFredericiaTower(url,fetchImpl=fetch) {
  if(url!==fredericiaTowerPhoto)throw Error("Wrong Fredericia tower photo");
  verifyFredericiaTowerPage(await fetchNordicSource(fredericiaTowerArticle,{fetchImpl}));
  const r=await fetchSourceResponse(url,{redirect:"error",headers:{accept:"image/png"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.redirected||r.url!==url||r.headers.has("refresh")||
     !/^image\/png(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Fredericia tower photograph unavailable");
  }
  const bytes=await readSourceResponse(r,"bytes");
  if(bytes.length!==717048)throw Error("Fredericia tower photograph changed");
  return bytes;
}
