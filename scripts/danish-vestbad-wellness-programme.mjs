import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const vestbadWellnessBaby="https://vestbad.halbooking.dk/newlook/proc_liste.asp?kategori=1505";
export const vestbadWellnessClasses="https://vestbad.halbooking.dk/newlook/proc_liste.asp?kategori=1504";
const place="Wellness: Lille varmtvands - bassin";
const terms=["13-01-2027 - 17-03-2027","15-01-2027 - 19-03-2027"];
const expected=new Map([
 [vestbadWellnessBaby,["Muslinger 2-5 mdr","Krabber 6-12 mdr"].flatMap(name=>terms.map(term=>[name,term]))],
 [vestbadWellnessClasses,[["Blæksprutter 2-3 år",terms[0]]]],
]);
const norm=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
const safe=node=>node.length===1&&!node.closest("[hidden],[inert],[disabled],[aria-hidden=true i],s,del,strike,template").length&&
 !node.parents().addBack().toArray().some(el=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)|text-decoration(?:-line)?\s*:[^;]*\bline-through/iu.test(el.attribs?.style??""));
const claim=([name,term])=>[name,term,place].join(" | ");
export const vestbadWellnessBabyProof=expected.get(vestbadWellnessBaby).map(claim).join(" ");
export const vestbadWellnessClassesProof=expected.get(vestbadWellnessClasses).map(claim).join(" ");

// Only the exact public booking category, course, period and directly paired
// map-marker location are used. Exclude staff names, vacancies, fee and
// booking controls. A different basin, hidden row or cancelled term cannot
// refresh a reviewed programme. The course title and its
// location are read from the same visible desktop row, not nearby rows.
export function vestbadWellnessProgrammeArticle(html,url){
 const rows=expected.get(url);
 if(!rows)throw Error("Wrong Vestbad wellness programme");
 const $=load(html),header=$("h1");
 if($("head > title").length!==1||norm($("head > title").text())!=="Vestbad"||
  !safe(header)||norm(header.text())!=="Forløb"||$("base,head link[rel=canonical],meta[http-equiv=refresh i]").length)
  throw Error("Changed Vestbad booking identity");
 const found=new Set();
 $("table.table.liste.table-striped > tbody.infinite-container.waypoint > tr.infinite-item").each((_,el)=>{
  const row=$(el),title=row.children("td.liste_wide.min992").not(".holdfarve,.holdbillede,.holdinfo,.knapper").children("span.strong");
  const info=row.children("td.liste_wide.min992.holdinfo"),marker=info.children("i.fa-map-marker");
  if(![row,title,info,marker].every(safe)||title.find("[hidden],[inert],[aria-hidden=true i],s,del,strike,template,[style]").length||
   /(?:aflyst|aflyses|annulleret|cancelled)/iu.test(row.text()))return;
  const next=marker.get(0)?.nextSibling;
  if(next?.type!=="text"||norm(next.data)!==place)return;
  // Span text is concatenated without whitespace by Halbooking's <br>s.
  const text=norm(title.text());
  for(const entry of rows){
   const [name,term]=entry;
   if(text===name+term+"(Samlet tilmelding til 8 dage)"||
      text===name+" "+term+" (Samlet tilmelding til 8 dage)")found.add(claim(entry));
  }
 });
 if(!rows.every(entry=>found.has(claim(entry))))throw Error("Missing exact Vestbad wellness programme term");
 const projected=load("<title>Vestbad</title><main><h1>Forløb</h1></main>");
 for(const entry of rows)projected("main").append(projected("<p>").text(claim(entry)));
 return nordicPageFingerprint(projected.html(),url);
}
