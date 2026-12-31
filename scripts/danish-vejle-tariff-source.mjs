import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
export const vejleTariffUrl="https://www.vejle.dk/media/eq5fpisp/20-takster.pdf";
const index="https://www.vejle.dk/da/om-os/aabenhed-og-indblik/kommunens-oekonomi/budget-2027/";
const plain=s=>s.replace(/\s+/gu," ").trim();
export function verifyVejleBudgetLink(html){
 const $=load(html),heads=$("head title"),canon=$("head link[rel=canonical]"),h1=$("main h1");
 // The official adopted tariff link sits inside one publicly openable
 // named municipal accordion. Never include unrelated hidden panels.
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template";
 const control=$("main button.c-accordion-header[aria-controls]").filter((_,n)=>plain($(n).text())==="Budget 2027 opdelt i afsnit");
 const panel=control.next(".c-accordion-panel[role=region]");
 const target=control.attr("aria-controls"),cid=control.attr("id");
 const count=id=>$("[id]").filter((_,n)=>$(n).attr("id")===id).length;
 if(control.length!==1||panel.length!==1||!target||!cid||count(target)!==1||count(cid)!==1||
   panel.attr("id")!==target||panel.attr("style")!=="display:none;"||panel.is("[hidden],[inert],template")||
   control.closest(hidden).length||[control,...control.parents().toArray().map(n=>$(n))].some(e=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(e.attr("style")??"")))
     throw Error("Vejle budget tariff accordion changed");
 panel.removeAttr("style");
 const links=panel.find("a[href]").filter((_,n)=>{
   const a=$(n);
   try{const url=new URL(a.attr("href"),index);return plain(a.text())==="20. Takster"&&url.href===vejleTariffUrl&&
    !a.closest("[hidden],[inert],[aria-hidden=true i],[disabled],template,s,del,strike").length&&
    ![a,...a.parents().toArray().map(n=>$(n))].some(e=>/display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden)/iu.test(e.attr("style")??""))}catch{return false}
 });
 if(heads.length!==1||plain(heads.text())!=="Budget 2027 - Vejle Kommune"||canon.length!==1||canon.attr("href")!==index||
    h1.length!==1||plain(h1.text())!=="Budget 2027"||links.length!==1||$("head meta[http-equiv=refresh i]").length||
    !plain($("main").text()).includes("Budgettet for 2027-2030 er vedtaget af Byrådet 30. september 2026."))
   throw Error("Vejle 2027 adopted budget link or scope changed");
}
export async function readVejleTariffDocument(url,fetchImpl){
 if(url!==vejleTariffUrl)throw Error("Wrong Vejle tariff document");
 verifyVejleBudgetLink(await fetchNordicSource(index,{fetchImpl}));
 return readNordicVisitorDocument(url,fetchImpl);
}
