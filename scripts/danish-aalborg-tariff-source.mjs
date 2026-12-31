import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
export const aalborgTariffUrl="https://www.aalborg.dk/media/4a1on1wk/budget-2027-30_bind-1.pdf";
const index="https://www.aalborg.dk/om-kommunen/oekonomi-og-statistik/budget-i-aalborg-kommune/";
const plain=s=>s.replace(/\s+/gu," ").trim();
export function verifyAalborgBudgetLink(html){
 const $=load(html),links=$("main a[href]").filter((_,n)=>{
   const a=$(n);
   try{return plain(a.text()).replace(/\s+/gu,"")==="Sebudget2027-2030Bind12,23MB"&&
       new URL(a.attr("href"),index).href===aalborgTariffUrl&&!a.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
       ![a,...a.parents().toArray().map(n=>$(n))].some(x=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(x.attr("style")??""))}catch{return false;}
 });
 if(links.length!==1||$("head meta[http-equiv=refresh i]").length)throw Error("Aalborg current adopted budget link changed");
}
export async function readAalborgTariffDocument(url,fetchImpl){
 if(url!==aalborgTariffUrl)throw Error("Wrong Aalborg budget source");
 verifyAalborgBudgetLink(await fetchNordicSource(index,{fetchImpl}));
 return readNordicVisitorDocument(url,fetchImpl);
}
