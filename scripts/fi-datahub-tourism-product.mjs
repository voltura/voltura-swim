import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const syotePuikkariUrl="https://syote.fi/tuotteet/virkistysuimala-puikkari/";
const hidden=($,node)=>$(node).is("[hidden],[inert],[aria-hidden=true i]")||
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style")??"");

// The public tourism listing embeds randomly selected unrelated products in a
// separate carousel. Review the exact published pool product and all its own
// conditions, excluding only that identified sibling list. Never execute JS.
export function syotePuikkariFingerprint(html,url){
  if(url!==syotePuikkariUrl||typeof html!=="string")throw Error("Wrong Syöte tourism product");
  const $=load(html),article=$("article#datahub-36181.dh_product.status-publish");
  if(article.length!==1||$("#datahub-36181").length!==1||
    article.parents().add(article).toArray().some(n=>hidden($,n))||
    article.find("> .container > header.entry-header > h1.entry-title").text().trim()!=="Virkistysuimala Puikkari"||
    article.find("> .container > .row > aside.col-md-4 .product--additional-details > .accessible").length!==1||
    article.find("> .container > .row > aside.col-md-4 .product--additional-details > .accessible").text().replace(/\s+/gu," ").trim()!=="Esteetön Kyllä")
    throw Error("Puikkari tourism product needs review");
  const related=article.find("> .container > section.additional-products.datahub-products");
  if(related.length!==1)throw Error("Unexpected Puikkari tourism product layout");
  related.remove();
  $("body").empty().append(article.toString());
  const proof=nordicPageFingerprint($.html(),url);
  if(proof.canonical!==url||proof.title!=="Virkistysuimala Puikkari - Syöte"||
    proof.headings.length!==1||proof.headings[0]!=="Virkistysuimala Puikkari"||
    !proof.text.includes("Esteetön Kyllä")||!proof.text.includes("Tuulimyllyntie 4")||
    !proof.text.includes("puikkari@pudasjarvi.fi"))throw Error("Puikkari tourism article changed");
  return proof;
}
