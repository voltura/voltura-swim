import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const earthLagoonEnglishUrl="https://www.earthlagoon.is/";
export const earthLagoonNativeUrl="https://www.earthlagoon.is/is";
const hiddenMarker=(node,device)=>["","true"].includes(node.attribs?.[`data-hidden-on-${device}`]);
// Reviewed desktop, iPhone and iPad operator pages 2027-01-01. The old
// general from-price is a responsive Duda copy that is hidden in every
// viewport by the combined ancestor/element markers (empty attribute also
// computed display:none). Only remove that exact isolated text widget.
export function earthLagoonVisiblePriceFingerprint(html,url) {
  const expected=url===earthLagoonEnglishUrl?"From 7.400 ISK for adults":url===earthLagoonNativeUrl?"Frá 7.400 kr. fyrir fullorðna":null;
  if(!expected)throw Error("Wrong Earth Lagoon price page");
  const $=load(html);
  if($("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==url||$(".dmContent").length!==1)throw Error("Changed Earth Lagoon price page identity");
  const old=$("span").filter((_,node)=>$(node).text().trim()===expected);
  if(old.length>1)throw Error("Ambiguous legacy Earth Lagoon price copies");
  if(old.length){
    const node=old[0],ancestors=[node,...old.parents().toArray()];
    const widget=old.closest('[data-auto="flex-element-widget-wrapper"]');
    if(widget.length!==1||widget.text().trim()!==expected||!
      ["desktop","mobile","tablet"].every(device=>ancestors.some(parent=>hiddenMarker(parent,device))))throw Error("Legacy Earth Lagoon price not hidden in all layouts");
    widget.remove();
  }
  const result=nordicPageFingerprint($.html(),url);
  if(/7[.,]400/u.test(result.text))throw Error("Additional Earth Lagoon price requiring review");
  return result;
}
