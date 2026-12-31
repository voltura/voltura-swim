import {createHash} from "node:crypto";
import {load} from "cheerio";
export const grenaaUrl="https://www.grenaaic.dk/";
const plain=s=>s.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template,script,style";
// The arena's titleless homepage contains one ordinary and one Christmas
// schedule anchor with the same ID. Require the exact two headings and
// adjacent published blocks, never the marketing or form data elsewhere.
export function grenaaProgrammeFingerprint(html){
  const $=load(html),rows=$('a[id="aabningstider-i-svoemmehallen"]').parent();
  const blocks=[rows.first(),rows.first().next(),rows.first().next().next(),
    rows.last(),rows.last().next(),rows.last().next().next()];
  const h1=$("h1");
  if(rows.length!==2||plain(h1.text())!=="Djurslands Bank GRENAA ARENA"||
    h1.length!==1||blocks.some(n=>n.length!==1||!n.hasClass("row")||n.closest(hidden).length||
      n.find(hidden).length||[n,...n.parents().toArray().map(e=>$(e))].some(el=>
        /display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(el.attr("style")??"")))||
    blocks[2].next()[0]!==blocks[3][0]||plain(blocks[0].text())!=="Åbningstider i svømmehal"||
    plain(blocks[3].text())!=="Juleferien"||!plain(blocks[5].text()).startsWith("Prisliste")||
    $("head meta[http-equiv=refresh i]").length)throw Error("Grenaa published pool timetable identity changed");
  const text=blocks.map(n=>plain(n.text())).join("\n");
  return {text,digest:createHash("sha256").update(text).digest("hex")};
}
