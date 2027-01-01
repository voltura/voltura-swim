import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// The current operator named outdoor season-pool article contains a June
// 2024 owner photo visibly showing several chairs and tables on the pool
// terrace. The separate current ClubSyd visitor description corroborates
// that the badeland has rest seating and an outdoor terrace. Do not retain
// the picture or claim particular furniture is available every season.
export const slotsoebadetRestUrl="https://akturum.dk/slotssobadet/vinterbadning/";
export const slotsoebadetRestPhoto="https://akturum.dk/wp-content/uploads/2024/06/Slotssoebadet-aften-juni2024_%C2%A9FlyingOctober-500k-16-scaled-e1719068053156.jpg";
export const slotsoebadetRestDigest="dcdc60d1f288106f24ab97e733851437b9253ceac4b6e025f0785b9b34fd24e3";
const articleDigest="154d5996e3a6dc68d53f483253a0ec2fcfe9eaae76753ce3802cebf3580d406e";
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const title="Årstidsbassin - Slotssøbadet - Akturum";
export const slotsoebadetRestProof="Prøv vinterbadning i SlotssøBadet – benyt vores vildmarksbad på den udendørs terrasse.";

export function inspectSlotsoebadetRestGallery(html) {
  const whole=nordicPageFingerprint(html,slotsoebadetRestUrl),$=load(html),article=$("article.main_article");
  const hero=article.children(".subpage_hero"),body=article.children(".subpage_article_first");
  const photo=body.find(".subpage_article_image img[src]").filter((_,e)=>new URL($(e).attr("src"),slotsoebadetRestUrl).href===slotsoebadetRestPhoto);
  if(whole.canonical!==slotsoebadetRestUrl||whole.title!==title||$("base").length||article.length!==1||
      hero.length!==1||body.length!==1||article.children(".events").length!==1||article.children().length!==3||
      photo.length!==1||photo.closest(hidden).length||photo.parents().addBack().toArray()
        .some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??"")))throw Error("Changed Slotsøbadet terrace gallery identity");
  // Exclude only the clearly separate changing events strip, not any of
  // the named outdoor pool article, access wording or facility description.
  const project=load("<html><head><title></title><link rel=canonical></head><body><main></main></body></html>");
  project("title").text(title);project("link").attr("href",slotsoebadetRestUrl);
  for(const node of article.children(".subpage_hero,.subpage_article_first").toArray())project("main").append($.html(node));
  const page=nordicPageFingerprint(project.html(),slotsoebadetRestUrl);
  if(page.headings.length!==1||page.headings[0]!=="Årstidsbassin"||!page.text.includes(slotsoebadetRestProof)||
      !page.text.includes("Vinterbadning i Slotssøbadet er gratis ved køb af entrébillet."))throw Error("Changed Slotsøbadet public terrace access");
  return page.digest;
}

export async function readSlotsoebadetRest(url,fetchImpl=fetch) {
  if(url!==slotsoebadetRestUrl)throw Error("Wrong Slotsøbadet terrace evidence URL");
  if(inspectSlotsoebadetRestGallery(await fetchNordicSource(url,{fetchImpl,retries:0}))!==articleDigest)
    throw Error("Changed Slotsøbadet outdoor pool article; review scope");
  const r=await fetchSourceResponse(slotsoebadetRestPhoto,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.url!==slotsoebadetRestPhoto||r.redirected||r.headers.has("refresh")||
      !/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Slotsøbadet terrace photo unavailable");
  }
  const reader=r.body?.getReader(),chunks=[];let total=0;
  if(!reader)throw Error("Missing Slotsøbadet terrace photo");
  try{for(let item=await reader.read();!item.done;item=await reader.read()){
    total+=item.value.byteLength;
    if(total>353056){await reader.cancel();throw Error("Changed Slotsøbadet terrace photo size");}
    chunks.push(item.value);
  }}finally{reader.releaseLock();}
  if(total!==353056)throw Error("Changed Slotsøbadet terrace photo size");
  return Buffer.concat(chunks,total);
}
