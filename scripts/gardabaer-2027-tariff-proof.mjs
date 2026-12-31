import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const base="https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/";
const identities=new Map([
 [base+"alftaneslaug","Álftaneslaug"],
 [base+"asgardslaug","Ásgarðslaug"],
 [base+"urridaholtslaug","Urriðaholtslaug"],
]);
const normalize=s=>s.normalize("NFC").replace(/[\u00ad\u200b\u200e\u200f\u2060]/gu,"").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template,script,style,noscript,s,del,strike";

// The municipality's ordinary pages contain a daily opening-hours label
// which changes even when the annual public price table does not. This
// is an exact tariff-section fingerprint, not a timetable/access claim.
export function gardabaer2027TariffDigest(html,url) {
  const name=identities.get(url);
  if(!name)throw Error("Unknown Garðabær tariff identity");
  const article=nordicPageFingerprint(html,url),$=load(html);
  if(article.canonical!==url||article.title!==name+" - Garðabær"||
    article.headings.length!==1||article.headings[0]!==name||$("main").length!==1||
    $("head link[rel~=canonical i]").length!==1||$("head base").length)
    throw Error("Changed Garðabær named tariff article");
  const invisible=node=>node.is(hidden)||/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)|text-decoration(?:-line)?\s*:[^;]*\bline-through/iu.test(node.attr("style")??"");
  const visible=node=>![node,...node.parents().toArray().map(n=>$(n)),...node.find("*").toArray().map(n=>$(n))].some(invisible);
  const title=$("main h2,main h3").filter((_,e)=>normalize($(e).text())==="Gjaldskrá");
  const section=title.closest("section");
  const candidates=$("table").filter((_,e)=>normalize($(e).text()).includes("Stakt gjald í sundlaug"));
  const table=section.find("table"),wrapper=table.parent(),conditions=wrapper.next("p"),terms=conditions.next("ul"),content=wrapper.parent();
  if(title.length!==1||section.length!==1||section.find("h2,h3").length!==1||
    candidates.length!==1||table.length!==1||table[0]!==candidates[0]||
    wrapper.length!==1||wrapper.children().length!==1||conditions.length!==1||
    normalize(conditions.text())!=="Forsendur og skýringar"||terms.length!==1||
    content.children().length!==3||normalize(section.text())!==normalize(title.text()+content.text())||!visible(title)||!visible(content)||!visible(section))
    throw Error("Missing, hidden or ambiguous Garðabær tariff section");
  const rows=table.find("tr").map((_,row)=>[$(row).children("th,td").map((_,cell)=>normalize($(cell).text())).get()]).get();
  const eligibility=terms.children("li").map((_,node)=>normalize($(node).text())).get();
  if(rows.length!==9||rows.some(row=>row.length!==3)||eligibility.length!==2||
    terms.children().length!==2||table.find("[rowspan],[colspan]").length)throw Error("Changed Garðabær tariff layout");
  return createHash("sha256").update(JSON.stringify([url,name,rows,eligibility])).digest("hex");
}
