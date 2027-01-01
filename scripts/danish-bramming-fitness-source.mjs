import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const brammingFitnessUrl="https://www.brammingfitness.dk/regler-for-medlemskab/";
const membershipProof="Fitness og hold medlemskab: Med dette medlemskab køber du i en afgrænset tidsperiode retten til frit at benytte fitnesscentret inden for gældende åbningstider.";
const addressProof="Bramming Fitness Idræts Allé 10 6740 Bramming";
const normalize=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const fail=()=>{throw Error("Bramming Fitness membership article or exact venue changed");};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],s,del,strike,template,noscript";
const invisible=style=>/(?:^|;)\s*(?:display\s*:\s*none\b|visibility\s*:\s*(?:hidden|collapse)\b|opacity\s*:\s*0(?:\.0+)?\s*(?:;|$)|text-decoration(?:-line)?\s*:[^;]*\bline-through\b)/iu.test(style??"");
function visible($,n){return !n.closest(hidden).length&&!n.parents().addBack().toArray().some(el=>invisible($(el).attr("style")));}

// The Avia page has a decorative "main" containing only the page heading;
// the actual visible membership rules sit in a named sibling section. Do
// not broaden the generic article collector or infer membership from nav.
export function brammingFitnessArticle(html,url) {
  if(url!==brammingFitnessUrl)fail();
  const identity=nordicPageFingerprint(html,url);
  if(identity.canonical!==url||identity.title!=="Regler for medlemskab – Bramming Fitness"||
      identity.headings.length!==2||identity.headings[0]!=="Regler for medlemskab"||identity.headings[1]!=="Regler for medlemsskab")fail();
  const $=load(html);
  const article=$("#av_section_2 .post-entry-37 > .entry-content-wrapper > .flex_column .avia_textblock");
  const contact=$("#footer #text-5 .textwidget");
  if(article.length!==1||contact.length!==1||!visible($,article)||!visible($,contact)||
      article.find(hidden).length||article.find("[style]").toArray().some(el=>invisible($(el).attr("style"))))fail();
  if(article.find("p").length!==2||!normalize(article.text()).includes(membershipProof))fail();
  const visibleContact=contact.clone();
  visibleContact.find(hidden+",script,style,svg,nav").remove();
  visibleContact.find("[style]").filter((_,el)=>invisible($(el).attr("style"))).remove();
  const contactText=normalize(visibleContact.find("br").replaceWith(" ").end().text());
  if(!contactText.includes(addressProof))fail();
  const projected=load("<!doctype html><html><head></head><body><main></main></body></html>");
  projected("head").append($("head > title").first()).append($("head link[rel~=canonical]").first());
  projected("main").append($("<h1>").text(identity.headings[1])).append(article);
  projected("main").append($("<p>").text(addressProof));
  return nordicPageFingerprint(projected.html(),url);
}
