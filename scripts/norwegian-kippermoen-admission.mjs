import {createHash} from "node:crypto";
import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

const owner="https://kippermoen.no/";
const nav=owner+"scripts/nav.js?v=1774621153";
const navDigest="f82fadf70e276ed01929636ac235ba5c2ff547cbdc66ead4eeac22e8384da36c";
export const kippermoenAdmissionUrl=owner+"masters/nav/facility.html";
const poolArticle="/artikler/velkommen-til-våre-nyrenoverte-basseng";
const rows=["Enkeltbillett voksen 135,-","Honnør 105,-","Enkeltbillett ungdom 105,-","Enkeltbillett barn 65,-","Årskort 3750,-"];
const clean=e=>e.text().normalize("NFC").replace(/\s+/gu," ").trim();
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=s=>createHash("sha256").update(s).digest("hex");
function reject(){throw Error("Kippermoen current public ticket menu changed");}
const hidden=($,e)=>$(e).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length||
  [e,...$(e).parents().toArray()].some(n=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(n).attr("style")??""));

export function kippermoenAdmissionEvidence(url,parent,script,fragment){
  if(url!==kippermoenAdmissionUrl||hash(script)!==navDigest||
    !script.includes("$box.load('/masters/nav/' + tagName + '.html'")||
    !script.includes("const $targetSec = $targetElm.children('secunda')"))reject();
  const $=load(parent),control=$("nav#top facility");
  if($("head > title").length!==1||clean($("head > title"))!=="Kippermoen Idrettssanlegg"||
    $('head meta[property="og:url"]').length!==1||$('head meta[property="og:url"]').attr("content")!==owner||
    $('head meta[property="og:site_name"]').length!==1||$('head meta[property="og:site_name"]').attr("content")!=="Kippermoen idrettssenter"||
    $("head script[src]").filter((_,e)=>$(e).attr("src")===nav).length!==1||control.length!==1||
    clean(control)!=="Anlegget"||hidden($,control[0])||$("meta[http-equiv=refresh i],base[href],[role=alert]").length)reject();
  const c=load(fragment),menu=c("menyboks#facility");
  const heading=menu.find('elm > prima[alt="Svømmeanlegg"]'),panel=heading.parent(),body=panel.children("secunda");
  const group=panel.parent("groupinner").parent("group");
  if(menu.length!==1||menu.children("dragspel").length!==1||heading.length!==1||
     heading.children("txt").length!==1||clean(heading.children("txt"))!=="Svømmeanlegg"||hidden(c,heading[0])||
     group.length!==1||clean(group.children("grouptop"))!=="Innendørs"||
     panel[0]?.attribs.open!=="false"||body.length!==1||body.attr("style")!=="display:none"||
     body.children().length!==2||body.children("table.bullet").length!==1||body.children("buttons").length!==1||
     c("script,meta[http-equiv=refresh i],base[href],[role=alert]").length)reject();
  // This exact closed panel is revealed by the pinned public menu script.
  // Remove only its known accordion display state, never hidden rows.
  body.removeAttr("style");
  const table=body.children("table.bullet"),trs=table.children("tbody").children("tr");
  if(table.children().length!==1||trs.length!==rows.length||hidden(c,table[0]))reject();
  const actual=trs.toArray().map(e=>{
    const row=c(e),cell=row.children("td");
    if(row.children().length!==1||cell.length!==1||cell.children().length||hidden(c,e)||hidden(c,cell[0]))reject();
    return clean(cell);
  });
  const a=body.children("buttons").children("readmore");
  if(!equal(actual,rows)||a.length!==1||clean(a)!=="Les mer"||a.attr("a")!==poolArticle||
     a.attr("modal")!==poolArticle+"?modallink=1"||a.attr("tittel")!=="Svømmeanlegg"||hidden(c,a[0]))reject();
  return Buffer.from(JSON.stringify([url,owner,nav,navDigest,"Anlegget","Innendørs","Svømmeanlegg",poolArticle,actual]));
}
export async function readKippermoenAdmission(url,fetchImpl=globalThis.fetch,sharedDownload){
  if(url!==kippermoenAdmissionUrl)reject();
  async function get(u){
    const response=await fetchSourceResponse(u,{signal:AbortSignal.timeout(12000)},(destination,options)=>fetchImpl(destination.href,options));
    if(response.status!==200||response.url!==u||response.headers.has("refresh")||
      !(u===nav?/^(?:text|application)\/javascript(?:;|$)/iu:/^text\/html(?:;|$)/iu).test(response.headers.get("content-type")??"")){
      await response.body?.cancel();reject();
    }
    return readSourceResponse(response,"html");
  }
  // The parent is ordinary HTML and may already have been fetched for
  // the existing Kippermoen hours handler. Cache it under its own URL,
  // never under this composite fragment's Buffer result.
  const parent=sharedDownload?await sharedDownload(owner,get):await get(owner);
  const [script,fragment]=await Promise.all([get(nav),get(url)]);
  return kippermoenAdmissionEvidence(url,parent,script,fragment);
}
