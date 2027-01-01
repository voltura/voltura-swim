import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const ado2027TariffUrl="https://adoarena.no/billetter/";
const heading="Gjeldende priser for året 2027";
const rows=[
  ["Enkeltbilletter","Man-Fre","Uti til lunsj! (hverdager kl.11-14)*","Helg/Ferie"],
  ["Småbarn (0-3 år)","55,-","30,-","55,-"],
  ["Barn (4-12 år)","90,-","45,-","100,-"],
  ["Ungdom (13-19 år)","100,-","50,-","110,-"],
  ["Voksen","185,-","90,-","215,-"],
  ["Familie (2+2)","420,-","210,-","470,-"],
];
const terms=["60 kr per ekstra barn på en familiebillett","Ledsagerbevis kan benyttes.",
  "Barn kan ikke gå i garderoben av motsatt kjønn fra om med skolealder (6 år og 1.klasse).",
  "*Gjelder ikke i skoleferier/på helligdager"];
const normal=x=>x.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const invisible=style=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test(style??"");

export function ado2027TariffProjection(html){
  const $=load(html),h=$("h1"),table=$("table").filter((_,e)=>normal($(e).find("thead tr th").first().text())==="Enkeltbilletter");
  const details=table.next(".prices-details");
  const visible=e=>!$(e).closest(hidden).length&&!$(e).parents().addBack().toArray().some(n=>invisible($(n).attr("style")));
  if(normal($("title").text())!=="Billetter og priser | AdO arena"||h.length!==1||normal(h.text())!==heading||!visible(h[0])||
    $("base,meta[http-equiv=refresh i]").length||table.length!==1||!visible(table[0])||table.closest(".prices-container").length!==1||
    details.length!==1||!visible(details[0])||table.find("thead").length!==1||table.find("tbody").length!==1||
    table.find("thead tr").length!==1||table.find("tbody tr").length!==5)throw Error("Changed AdO 2027 single-ticket table");
  const actual=table.find("tr").toArray().map(tr=>$(tr).children("th,td").toArray().map(e=>{
    if(!visible(e)||$(e).find(hidden).length||$(e).find("[style]").toArray().some(n=>invisible($(n).attr("style")))||
      $(e).attr("colspan")||$(e).attr("rowspan"))throw Error("Hidden or ambiguous AdO tariff cell");
    return normal($(e).text());
  }));
  const detail=details.find("p").toArray().map(e=>{
    if(!visible(e)||$(e).find(hidden).length)throw Error("Hidden AdO tariff terms");return normal($(e).text());
  });
  if(!same(actual,rows)||!same(detail,terms))throw Error("AdO admission rows or terms changed");
  // The weather/temperature/visitor telemetry and unrelated products on
  // this live page do not establish or alter the exact 2027 tariff.
  return {heading,rows:actual,terms:detail};
}
export async function readAdo2027Tariff(url,fetchImpl=fetch){
  if(url!==ado2027TariffUrl)throw Error("Wrong AdO tariff source");
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Unverified current AdO tariff source");
  }
  return new TextEncoder().encode(JSON.stringify(ado2027TariffProjection(await readSourceResponse(r,"text"))));
}
