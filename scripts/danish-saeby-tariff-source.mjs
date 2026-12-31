import {createHash} from "node:crypto";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const saebyTariffUrl="https://saebysvoemmebad.dk/priser/";
const directory="https://www-static.saebysvoemmebad.dk/wp-content/uploads/2026/12/";
export const saebyPosterNames=[
  "Design_B_Master_1_Priser_2027_Godkendt-1",
  "Design_B_Master_Praktiske_oplysninger_2027_Godkendt",
];
const altNames=["Design_B_Master_1_Priser_2027_Godkendt",saebyPosterNames[1]];
const posterUrl=name=>directory+name+"-scaled.png";
const srcset=name=>["-scaled.png 2037w","-1280x1810.png 1280w","-980x1386.png 980w","-480x679.png 480w"].map(s=>directory+name+s).join(", ");
const hash=b=>createHash("sha256").update(b).digest("hex");
const hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike";
export function saebyTariffArticle(html) {
  const $=load(html),p=reviewedArticleFingerprint(html,saebyTariffUrl);
  if(p.title!=="Priser – Sæby Svømmebad & Wellness"||p.canonical!==saebyTariffUrl||
    $("base,head meta[http-equiv=refresh i]").length||
    $("article").length!==1||
    !p.text.startsWith("Priser & Betalingsløsninger Gælder fra 1. januar 2027"))
    throw Error("Sæby tariff article changed");
  for(const [i,name] of saebyPosterNames.entries()){
    const img=$("article img").filter((_,e)=>$(e).attr("src")===posterUrl(name));
    if(img.length!==1||img.attr("alt")!==altNames[i]||img.attr("srcset")!==srcset(name)||
       img.is("[data-src],[data-srcset]")||img.closest(hidden).length||
       img.parents().addBack().toArray().some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(e).attr("style")??"")))
      throw Error("Sæby tariff poster link changed");
  }
  return p.digest;
}

export async function readSaebyTariff(url,fetchImpl=fetch){
  if(url!==saebyTariffUrl)throw Error("Wrong Sæby tariff article");
  const article=saebyTariffArticle(await fetchNordicSource(url,{fetchImpl}));
  const hashes=[];
  for(const [i,name] of saebyPosterNames.entries()){
    const target=posterUrl(name);
    const response=await fetchSourceResponse(target,{redirect:"error",headers:{accept:"image/png"},signal:AbortSignal.timeout(12000)},fetchImpl);
    if(response.status!==200||response.redirected||response.url!==target||response.headers.has("refresh")||
      !/^image\/png(?:;|$)/iu.test(response.headers.get("content-type")??"")){
        await response.body?.cancel();throw Error("Sæby tariff poster unavailable");
    }
    const bytes=await readSourceResponse(response,"bytes");
    if(bytes.length!==[872301,1579612][i])throw Error("Sæby tariff poster changed");
    hashes.push(hash(bytes));
  }
  return Buffer.from(JSON.stringify([article,...hashes]));
}
