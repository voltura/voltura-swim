import {createHash} from "node:crypto";
import {load} from "cheerio";

const root="https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/svommehaller/";
export const taarnbyPriceUrls=[root+"kastrup-svommehal/priser/",root+"vestamager-svommehal/priser/"];
const plain=s=>s.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike,script,style";
const visible=($,node)=>node.length===1&&!node.closest(hidden).length&&!node.find(hidden).length&&
 ![node,...node.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(n.attr("style")??""));
const digest=text=>({text,digest:createHash("sha256").update(text).digest("hex")});

export function taarnbyPriceFingerprint(html,url){
 const i=taarnbyPriceUrls.indexOf(url);if(i<0)throw Error("Wrong Tårnby pool tariff");
 const $=load(html),component=$("main .js-gridcontentpage[data-model]"),title=["Kastrup Svømmehal","Vestamager Svømmehal"][i],id=[16177,16184][i];
 if(!visible($,component)||$("head title").length!==1||plain($("head title").text())!=="Priser"||
   $("head meta[http-equiv=refresh i]").length||$("base").length)throw Error("Changed Tårnby price page");
 // The public page's Vue component carries the article as MainContent.
 // Select only that public HTML and specific venue breadcrumb, never raw
 // embedded scripts, unrelated model attributes or contact metadata.
 const m=JSON.parse(component.attr("data-model")),path=new URL(url).pathname;
 const parent=path.slice(0,-"priser/".length);
 if(m.Headline!=="Priser"||m.Id!==id||m.CurrentPageId!==id||
   m.Breadcrumb?.at(-1)?.Url!==path||m.Breadcrumb?.at(-1)?.Name!=="Priser"||
   m.Breadcrumb?.at(-2)?.Url!==parent||m.Breadcrumb?.at(-2)?.Name!==title||
   typeof m.MainContent!=="string")throw Error("Changed Tårnby venue price model identity");
 const body=load(m.MainContent),content=body("body");
 if(!visible(body,content)||body("h2,h3,h4").map((_,n)=>plain(body(n).text())).get().join("|")!==
  "Børn|Voksne|Pensionister|Enkeltbillet|Klippekort|Årskort|Driftstop")throw Error("Changed Tårnby public price content");
 return digest(plain(content.text()));
}
