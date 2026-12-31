import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";

export const kopavogurTicketUrl="https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar";
const norm=value=>value.replace(/\u00AD/gu,"").replace(/\s+/gu," ").trim();
const known=[
  ["Nánar um Kópavogslaug","kopavogslaug","Kópavogslaug","Borgarholtsbraut 17, 200 Kópavogur"],
  ["Nánar um Salalaug","salalaug","Salalaug - vetraropnun","Versalir 3, 201 Kópavogur"],
];
export function kopavogurTicketFingerprint(html) {
  const $=load(html), path=new URL(kopavogurTicketUrl).pathname;
  const visible=e=>isVisibleIcelandEvidence($,e)&&![e,...$(e).parents().toArray()].some(n=>$(n).is("s,del,strike")||/line-through/iu.test($(n).attr("style")??""));
  const canonical=$('head link[rel=canonical]');
  const heading=$("main h1").filter((_,e)=>norm($(e).text())==="Sundlaugar");
  if(canonical.length!==1||canonical.attr("href")!==kopavogurTicketUrl||heading.length!==1||!visible(heading[0])||
    $("head title").length!==1||norm($("head title").text())!=="Sundlaugar - Kópavogsbær") throw Error("Changed Kópavogur tariff identity");
  const result=$("<main>").append(heading.clone());
  for(const [label,slug,name,address] of known) {
    const link=$("main a").filter((_,e)=>norm($(e).text())===label&&$(e).attr("href")===path+"/"+slug);
    const card=link.parent().parent();
    const title=card.find("h2").filter((_,e)=>norm($(e).text())===name);
    const place=card.find("p").filter((_,e)=>norm($(e).text())===address);
    if(link.length!==1||title.length!==1||place.length!==1||![link[0],title[0],place[0]].every(visible))
      throw Error("Changed Kópavogur public pool card");
    // Do not fingerprint the card's live opening status. The named venue
    // heading, explicit linked operator page and postal address are stable.
    result.append(title.clone(),place.clone(),link.clone());
  }
  const tariff=$("main > section").filter((_,e)=>$(e).find("h2").toArray().some(n=>norm($(n).text())==="Gjaldskrá sundlauga í Kópavogi"));
  const title=tariff.find("h2");
  const main=tariff.find(".ygwzya_sectionContentMain");
  const intro=main.children(".ygwzya_sectionContentHeaderIntro");
  const body=main.children("._3WoRJW_richText");
  const effective=body.children("p").filter((_,e)=>norm($(e).text())==="Gjaldskráin tekur gildi 1. janúar 2027.");
  if(tariff.length!==1||title.length!==1||main.length!==1||body.length!==1||effective.length!==1||
    intro.length>1||intro.length&&!["Gildir frá 1. júlí 2026","Gildir frá 1. janúar 2027"].includes(norm(intro.text()))||
    ![tariff[0],...tariff.find("*").toArray()].every(visible)) throw Error("Changed Kópavogur tariff block");
  // Both municipal venue detail pages corroborate the specific Jan1 date.
  // The old July2026 intro still above the explicit 2027 tariff is stale;
  // allow its removal or correction, never another unknown effective date.
  result.append(title.clone(),body.clone());
  $("body").empty().append(result);
  return nordicPageFingerprint($.html(),kopavogurTicketUrl);
}
