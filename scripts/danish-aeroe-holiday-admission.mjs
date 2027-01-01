import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const aeroeHolidayAdmissionUrl="https://www.visitaeroe.dk/aeroe/explore/ferieaabent-i-aeroe-svoemmehal-gdk1140605";
const title="Ferieåbent i Ærø Svømmehal";
const dates=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"].map((day,i)=>[`${15+i} Februar 2027`,day,"10:00 AM–02:00 PM"]);
const norm=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template,s,del,strike,noscript";
const obscured=node=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test(node.attr("style")??"");
const fail=()=>{throw Error("Ærø holiday event or admission scope changed");};

// The current named event has a public button opening its dates drawer. The
// closed drawer is intentionally aria-hidden; never read unrelated hidden DOM.
// Bind the exact trigger, neighbouring dialog, heading, seven date/time rows
// and the visible price/venue text without executing its client scripts.
export function aeroeHolidayAdmissionFingerprint(html,url){
  if(url!==aeroeHolidayAdmissionUrl)fail();
  const article=nordicPageFingerprint(html,url),$=load(html);
  if(article.canonical!==url||article.title!==title||article.headings.length!==1||article.headings[0]!==title||
    !article.text.includes("Markgade 1 5960 Marstal")||!article.text.includes("Indgang koster 36 kr. pr. person")||
    !article.text.includes("Børn under 12 år har kun adgang i følge med voksen."))fail();
  const button=$("button").filter((_,n)=>norm($(n).text())==="Datoer og tider");
  if(button.length!==1||button.attr("type")!=="button"||button.closest(hidden).length||[button,...button.parents().toArray().map(n=>$(n))].some(obscured))fail();
  const dialog=button.parent().children("div[role=dialog]");
  if(dialog.length!==1||dialog.attr("aria-hidden")!=="true"||dialog.is("[hidden],template")||dialog.attr("inert")!==""||obscured(dialog)||
    !dialog.attr("class")?.includes("translate-y-[110%]")||dialog.find("h2").length!==1||norm(dialog.find("h2").text())!=="Datoer og tider")fail();
  const rows=dialog.find(".divide-y.divide-grey-2 > div");
  if(rows.length!==dates.length)fail();
  const data=rows.toArray().map(n=>{const row=$(n),left=row.children().first(),right=row.children().last(),fields=left.children();
    if(row.children().length!==2||fields.length!==2||!fields.toArray().every(n=>n.tagName==="span")||row.find(hidden).length||row.is(hidden)||
      row.parentsUntil(dialog).toArray().some(n=>$(n).is(hidden)||obscured($(n)))||
      [row,...row.find("[style]").toArray().map(n=>$(n))].some(obscured))fail();
    return [norm(fields.first().text()),norm(fields.last().text()),norm(right.text())];});
  if(JSON.stringify(data)!==JSON.stringify(dates))fail();
  return {...article,text:article.text+" "+data.map(r=>r.join(" ")).join(" "),digest:createHash("sha256").update(JSON.stringify([article.digest,data])).digest("hex")};
}
