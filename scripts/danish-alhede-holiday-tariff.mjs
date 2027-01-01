import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
export const alhedeHolidayPost="https://alhede-hallerne.dk/julens-aabningstider-i-svoemmehallen/";
export const alhedeHolidayPoster="https://alhede-hallerne.dk/wp-content/uploads/2026/11/Julens-aabningstider-i-svoemmehallen.jpg";
export const alhedeHolidayDigest="a5676de16545d00cc955d097bc7325b8d4ce9954fc8ac495a44d71597701e4cc";
export const alhedeHolidayFrom="2027-01-01T23:00:00Z",alhedeHolidayUntil="2027-01-03T23:00:00Z";
const postDigest="d2036b6fb3d3f36ec3aaef315d3a07bfed93ff6c6f43e6f2c1efbb35fc742af3";
const norm=t=>t.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template,noscript";
const obscured=n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\D|$)/iu.test(n.attr("style")??"");
export function inspectAlhedeHolidayPost(html){
 const $=load(html),a=$("article#post-125404, article.post-125404"),heading=$("h1"),img=a.find(".fl-post-content .wp-block-image > img").filter((_,e)=>$(e).attr("src")===alhedeHolidayPoster.replace("https:","http:"));
 if($("head title").length!==1||norm($("head title").text())!=="Julens åbningstider i svømmehallen – Alhedens Idræts- og Kulturcenter"||
  $("base,head meta[http-equiv=refresh i]").length||a.length!==1||heading.length!==1||norm(heading.text())!=="Julens åbningstider i svømmehallen"||
  img.length!==1||!img.attr("srcset")?.split(",").map(x=>norm(x)).includes(alhedeHolidayPoster+" 1200w")||
  [heading,img].some(n=>n.closest(hidden).length||[n,...n.parents().toArray().map(e=>$(e))].some(obscured)))throw Error("Changed Alhede holiday article or poster link");
 return reviewedArticleFingerprint(html,alhedeHolidayPost).digest;
}
export async function readAlhedeHolidayPoster(url,fetchImpl){
 if(url!==alhedeHolidayPoster)throw Error("Unexpected Alhede holiday tariff source");
 const html=await fetchNordicSource(alhedeHolidayPost,{fetchImpl,retries:0});
 if(inspectAlhedeHolidayPost(html)!==postDigest)throw Error("Changed Alhede holiday article");
 const response=await fetchSourceResponse(url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},(destination,options)=>{
  if(destination.href!==url)throw Error("Alhede holiday poster redirected");
  return fetchImpl(destination.href,options);
 });
 if(response.status!==200||response.url!==url||response.redirected||response.headers.has("refresh")||!/^image\/jpeg\b/iu.test(response.headers.get("content-type")??"")||Number(response.headers.get("content-length"))>1024*1024){await response.body?.cancel();throw Error("Alhede holiday poster unavailable");}
 const data=await readSourceResponse(response,"bytes");
 if(data.length>1024*1024)throw Error("Alhede holiday poster too large");
 // Image bytes are used transiently for the existing digest verifier only.
 // No raw image, unrelated poster content or personal material is retained.
 return data;
}
