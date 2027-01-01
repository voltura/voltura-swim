import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// Public dated newspaper teaser, not the subscription article. The exact
// native public category page exposed the photo caption as a visible
// excerpt. Do not fetch the article body or any paywalled material.
export const munkeboPreviewUrl="https://kjavis.dk/category/munkebo/page/2/";
const newsUrl="https://kjavis.dk/saa-er-renoveringen-af-munkebo-svoemmehal-endelig-helt-faerdig/";
const heading="Så er renoveringen af Munkebo Svømmehal endelig helt færdig";
const date="2026-11-08T10:30:29+00:00";
export const munkeboAccessProof="handicap-omklædningsrum, som også kan bruges som familie-omklædningsrum, med skydedør direkte ud til det store bassin.";
const normalize=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],s,del,strike,template,noscript";
const invisible=style=>/(?:^|;)\s*(?:display\s*:\s*none\b|visibility\s*:\s*(?:hidden|collapse)\b|opacity\s*:\s*0(?:\.0+)?\s*(?:;|$)|text-decoration(?:-line)?\s*:[^;]*\bline-through\b)/iu.test(style??"");
function visible($,n){return !n.closest(hidden).length&&!n.parents().addBack().toArray().some(el=>invisible($(el).attr("style")));}
export function munkeboPreviewFingerprint(html,url){
  const fail=()=>{throw Error("Changed Munkebo public reopening caption");};
  if(url!==munkeboPreviewUrl)fail();
  const $=load(html);
  if($("base").length||$("meta[http-equiv]").toArray().some(n=>$(n).attr("http-equiv")?.toLowerCase().trim()==="refresh")||
     $("head > title").map((_,n)=>normalize($(n).text())).get().join("\n")!=="Munkebo | Kjerteminde Avis | Side 2\nMunkebo – Side 2 – Kjerteminde Avis"||
     $("head link[rel~=canonical]").length!==1||$("head link[rel~=canonical]").attr("href")!==url||
     $("h1").length!==1||normalize($("h1").text())!=="Munkebo")fail();
  const link=$("h3.td-module-title > a").filter((_,n)=>$(n).attr("href")===newsUrl);
  const card=link.closest(".td_module_wrap"),excerpt=card.find(".td-excerpt"),when=card.find("time");
  if(link.length!==1||card.length!==1||excerpt.length!==1||when.length!==1||
     !visible($,link)||!visible($,excerpt)||!visible($,when)||
     excerpt.find(hidden+",script,style").length||excerpt.find("[style]").toArray().some(n=>invisible($(n).attr("style")))||
     normalize(link.text())!==heading||when.attr("datetime")!==date||
     !normalize(excerpt.text()).includes(munkeboAccessProof))fail();
  const out=load("<!doctype html><html><head></head><body><main></main></body></html>");
  out("head").append(out("<title>").text(heading)).append(out("<link>").attr({rel:"canonical",href:url}));
  out("main").append(out("<h1>").text(heading)).append(out("<p>").text(date)).append(out("<p>").text(normalize(excerpt.text())));
  return nordicPageFingerprint(out.html(),url);
}
