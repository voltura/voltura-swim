import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const bskSeasonUrl="https://www.bskswim.dk/";
export const bskSeasonPoster="https://www.bskswim.dk/wp-content/uploads/2026/12/saeson-foraar-2027.png";
export const bskSeasonDigest="89e1da74461ef42dc88a0cd63d08164a380a09b87a0b93bbd26340b1fa409352";

// The club publishes its spring 2027 programme as a linked image on
// its own homepage. Do not infer the contents from a filename or an old
// programme: only this reviewed poster, visible and identically linked,
// may renew the baby swimming observation.
export function verifyBskSeasonLink(html) {
  const $=load(html);
  const title=$("head title");
  const poster=$("img[src]").filter((_,e)=>$(e).attr("src")===bskSeasonPoster);
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
  const visiblyLinked=e=>!e.closest(hidden).length &&
    !e.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??""));
  const link=$("a[href]").filter((_,n)=>$(n).text().trim()==="Sæsonplan" &&
    $(n).attr("href")==="https://www.bskswim.dk/holdinformation/");
  if(title.length!==1||title.text().trim()!=="Blåvandshuk Svømme Klub"||
      $("base,head meta[http-equiv=refresh i]").length||
      poster.length!==1||poster.attr("width")!=="2317"||poster.attr("height")!=="1603"||
      poster.is("[srcset],[data-src],[data-srcset]")||poster.parent("a").attr("href")!==bskSeasonPoster||
      !poster.closest("li#block-18.widget_media_image").length||!visiblyLinked(poster)||
      link.length!==1||!visiblyLinked(link)) throw Error("BSK spring programme changed");
}

export async function readBskSeason(url,fetchImpl=fetch) {
  if(url!==bskSeasonUrl)throw Error("Wrong BSK programme");
  verifyBskSeasonLink(await fetchNordicSource(url,{fetchImpl}));
  const r=await fetchSourceResponse(bskSeasonPoster,{redirect:"error",headers:{accept:"image/png"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.redirected||r.url!==bskSeasonPoster||r.headers.has("refresh")||
      !/^image\/png(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("BSK spring programme unavailable");
  }
  const bytes=await readSourceResponse(r,"bytes");
  if(bytes.length!==488342)throw Error("BSK spring programme changed");
  return bytes;
}
