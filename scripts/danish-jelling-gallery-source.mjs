import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const jellingGalleryArticle="https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/jelling-friluftsbad/";
const articleDigest="dc991ca79fe679162c6a69b002a06900a4b8ebe4532e54789fdac15a4c31c2f4";
export const jellingGalleryReviews=[
 {field:"sauna",url:"https://www.vejle.dk/media/ojadzpcc/jelling-friluftsbad-9.jpg?width=480&height=270&v=1dbaa0ccd709ac0&rmode=crop&autoorient=true&format=webp&quality=80",
  digest:"102e13e691532a84b9645c35d2ae8775e99c054368c1c015a6ef5c641e43e74a",bytes:53416,
  proof:"Vejle Kommunes aktuelle billedgalleri for Jelling Friluftsbad viser en fritstående udendørs tøndesauna ved anlægget."},
 {field:"divingTower",url:"https://www.vejle.dk/media/l3jptig1/jelling-friluftsbad-4.jpg?rxy=0.5025039384227484%2C0.69810795770729&width=480&height=270&v=1dbaa0ccd61cdb0&rmode=crop&autoorient=true&format=webp&quality=80",
  digest:"7bb617e39b54d03ea9ee5acf24625327bcba8ff958a2538bf73edd98c530d13e",bytes:36558,
  proof:"Vejle Kommunes aktuelle billedgalleri for Jelling Friluftsbad viser et fast udspringstårn med faste platforme i to niveauer."},
];
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function inspectJellingGallery(html,url){
 const observation=jellingGalleryReviews.find(r=>r.url===url);
 if(!observation)throw Error("Wrong Jelling pool gallery image URL");
 const p=nordicPageFingerprint(html,jellingGalleryArticle),$=load(html);
 const exactPath=new URL(url).pathname+new URL(url).search;
 const visible=$("main .c-stack-swiper__item picture source").filter((_,n)=>{
  const srcset=($(n).attr("srcset")??"").split(",").map(s=>s.trim());
  return srcset.filter(s=>s===exactPath+" 480w").length===1&&!$(n).closest(hidden).length&&
   !$(n).parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??""))&&
   $(n).closest("picture").find("img").toArray().some(image=>!$(image).closest(hidden).length&&
    new URL($(image).attr("src")??"",jellingGalleryArticle).pathname===new URL(url).pathname);
 });
 if(p.canonical!==jellingGalleryArticle||p.title!=="Jelling Friluftsbad - Vejle Kommune"||
    p.headings.length!==1||p.headings[0]!=="Jelling Friluftsbad"||$("base").length||visible.length!==1)throw Error("Changed Jelling public pool gallery");
 return p.digest;
}

export async function readJellingGallery(url,fetchImpl=fetch){
 const observation=jellingGalleryReviews.find(r=>r.url===url);
 if(!observation)throw Error("Wrong Jelling pool gallery image URL");
 if(inspectJellingGallery(await fetchNordicSource(jellingGalleryArticle,{fetchImpl,retries:0}),url)!==articleDigest)throw Error("Changed Jelling pool article");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Jelling gallery image unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Jelling gallery image");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>observation.bytes){await reader.cancel();throw Error("Changed Jelling gallery image size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==observation.bytes)throw Error("Changed Jelling gallery image size");
 return Buffer.concat(chunks,total);
}
