import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

export const hvidovreTariffUrl="https://cdn.hvidovre.dk/hvidovrekommune/Media/639322455994024591/alle-takster_2027_tilg.pdf";
const budgetUrl="https://www.hvidovre.dk/om-kommunen/noegletal-og-oekonomi/budget";
const linkPath="/Media/639322455994024591/alle-takster_2027_tilg.pdf";
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const plain=s=>s.replace(/\s+/gu," ").trim();
export function verifyHvidovreTariffLink(html) {
  const $=load(html);
  const a=$("a[href]").filter((_,n)=>plain($(n).text())==="Budget 2027 - Takster"&&$(n).attr("href")===linkPath);
  const section=a.closest(".section");
  const title=section.find("h2").filter((_,n)=>plain($(n).text())==="Budget 2027-2030");
  const approved=section.find("a[href]").filter((_,n)=>plain($(n).text())==="Budgetvedtagelse - opdateret finansieringsoversigt, drift og anlæg");
  const visible=e=>!e.closest(hidden).length&&!e.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??""));
  if($("head title").length!==1||plain($("head title").text())!=="Budget | Hvidovre Kommune"||
      $("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==budgetUrl||
      $("base,head meta[http-equiv=refresh i]").length||a.length!==1||title.length!==1||
      approved.length!==1||!visible(a)||!visible(title)||!visible(approved))
    throw Error("Hvidovre adopted tariff link changed");
}
export async function readHvidovreTariff(url,fetchImpl=fetch) {
  if(url!==hvidovreTariffUrl)throw Error("Wrong Hvidovre tariff document");
  // The council's linked Media URI currently resolves to the same official
  // CDN and exact document. Check the named published link first.
  verifyHvidovreTariffLink(await fetchNordicSource(budgetUrl,{fetchImpl}));
  return readNordicVisitorDocument(url,fetchImpl);
}
