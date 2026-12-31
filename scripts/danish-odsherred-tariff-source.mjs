import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
export const odsherredTariffUrl="https://www.odsherred.dk/da/foelge-politik-og-udvikling/oekonomi-og-resultater/taksterbrugerbetalinger/";
const plain=s=>s.replace(/\s+/gu," ").trim();
const year="Takster/brugerbetalinger 2027";
const hidden="[hidden],[inert],[aria-hidden=true i],[aria-disabled=true i],[disabled],template";
const styledHidden=node=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(node.attr("style")??"");
export function odsherredTariffFingerprint(html,url=odsherredTariffUrl){
 const $=load(html),title=$("head title"),canonical=$("head link[rel=canonical]"),heading=$("h1");
 if(url!==odsherredTariffUrl||title.length!==1||plain(title.text())!=="Takster/brugerbetalinger - Odsherred Kommune"||
    canonical.length!==1||canonical.attr("href")!==url||heading.length!==1||plain(heading.text())!=="Takster/brugerbetalinger"||
    $("base,head meta[http-equiv=refresh i]").length)throw Error("Odsherred tariff page identity changed");
 const groups=$("main .c-accordion-group").filter((_,n)=>$(n).find("h2").toArray().filter(h=>plain($(h).text())===year).length===1);
 const group=groups.first(),controls=group.children("button.c-accordion-header[aria-controls]").filter((_,n)=>plain($(n).text())==="Svømmehaller");
 const panel=controls.next(".c-accordion-panel[role=region]"),target=controls.attr("aria-controls"),id=controls.attr("id");
 const count=v=>$("[id]").filter((_,n)=>$(n).attr("id")===v).length;
 if(groups.length!==1||controls.length!==1||!id||!target||count(id)!==1||count(target)!==1||
    panel.length!==1||panel.attr("id")!==target||panel.attr("style")!=="display:none;"||
    panel.is("[hidden],[inert],template")||controls.closest(hidden).length||
    [controls,...controls.parents().toArray().map(n=>$(n))].some(styledHidden))throw Error("Odsherred named 2027 swimming tariff panel changed");
 panel.removeAttr("style");
 const main=$("<main>").append($("<h2>").text(year),controls.clone(),panel.clone());
 $("body").empty().append(main);
 return nordicPageFingerprint($.html(),url);
}
