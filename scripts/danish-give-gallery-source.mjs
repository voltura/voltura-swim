import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const giveGalleryArticle="https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/give-friluftsbad/";
const articleDigest="29a659f520557fcfb250dcce7ea4246eb75fe156f5d8e073adef820f6575029f";
export const giveGalleryReviews=[
 {field:"sauna",url:"https://www.vejle.dk/media/woueqfwc/give-friluftsbad-8.jpg?width=480&height=270&v=1dbaa0ccd6c06e0&rmode=crop&autoorient=true&format=webp&quality=80",
  digest:"f2b78ec3d82606529f62921c24c3e93f6e9bc8d57457b14ca8cdf4f9d3f1c069",bytes:38576,
  proof:"Vejle Kommunes aktuelle billedgalleri for Give Friluftsbad viser en fritstående udendørs tøndesauna ved anlægget."},
 {field:"relaxArea",url:"https://www.vejle.dk/media/tkmjps3f/give-friluftsbad-6.jpg?width=480&height=270&v=1dbaa0ccd75a3d0&rmode=crop&autoorient=true&format=webp&quality=80",
  digest:"a3ef6f3a1aade9c3919a0d9662f0f4a9dd94da38376b6fa332eebca67ada209c",bytes:59516,
  proof:"Vejle Kommunes aktuelle billedgalleri for Give Friluftsbad viser en indrettet terrasse ved bassinet med bænke, borde og parasoller."},
];
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function inspectGiveGallery(html,url){
 const observation=giveGalleryReviews.find(r=>r.url===url);
 if(!observation)throw Error("Wrong Give pool gallery image URL");
 const p=nordicPageFingerprint(html,giveGalleryArticle),$=load(html);
 const exactPath=new URL(url).pathname+new URL(url).search;
 const visible=$("main .c-stack-swiper__item picture source").filter((_,n)=>{
  const srcset=($(n).attr("srcset")??"").split(",").map(s=>s.trim());
  return srcset.filter(s=>s===exactPath+" 480w").length===1&&!$(n).closest(hidden).length&&
   !$(n).parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??""))&&
   $(n).closest("picture").find("img").toArray().some(image=>!$(image).closest(hidden).length&&
    new URL($(image).attr("src")??"",giveGalleryArticle).pathname===new URL(url).pathname);
 });
 if(p.canonical!==giveGalleryArticle||p.title!=="Give Friluftsbad - Vejle Kommune"||
    p.headings.length!==1||p.headings[0]!=="Give Friluftsbad"||$("base").length||visible.length!==1)throw Error("Changed Give public pool gallery");
 return p.digest;
}

export async function readGiveGallery(url,fetchImpl=fetch){
 const observation=giveGalleryReviews.find(r=>r.url===url);
 if(!observation)throw Error("Wrong Give pool gallery image URL");
 if(inspectGiveGallery(await fetchNordicSource(giveGalleryArticle,{fetchImpl,retries:0}),url)!==articleDigest)throw Error("Changed Give pool article");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Give gallery image unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Give gallery image");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>observation.bytes){await reader.cancel();throw Error("Changed Give gallery image size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==observation.bytes)throw Error("Changed Give gallery image size");
 return Buffer.concat(chunks,total);
}
