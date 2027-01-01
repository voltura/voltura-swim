import {createHash} from "node:crypto";
import {load} from "cheerio";

// Normal public interaction verified 1 Jan 2027: the single visible
// Further references control opens .refPop, with the exact Agerskov h3/p.
// This is a separate projection from the Jesperhus geometry on the same
// source URL. Preserve shared raw HTML cache and prior geometry digest.
export const agerskovSupplierUrl="https://www.aqua-teknik.dk/en-uk/markets/swimming-facilities/";
const title="Swimming Facilities | AQUA-TEKNIK A/S",name="Agerskov Ungdomsskole";
export const agerskovSupplierProof="Levering og montering af bassinudstyr samt handicaptrappe.";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],s,del,strike,template";
const invisible=e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)|line-through/iu.test(e.attr("style")??"");
function digest(text){return createHash("sha256").update(JSON.stringify([agerskovSupplierUrl,title,text])).digest("hex");}
export const agerskovSupplierDigest=digest(name+" "+agerskovSupplierProof);
export function agerskovSupplierFingerprint(html,url){
  if(url!==agerskovSupplierUrl||typeof html!=="string"||html.length>2_000_000)throw Error("Wrong Agerskov contractor source");
  const $=load(html),t=$("head > title"),h1=$("h1"),trigger=$("div.backRef"),modal=$("div.refPop"),wrapper=modal.children("div.refPopWrap");
  const h=wrapper.children("h3").filter((_,e)=>norm($(e).text())===name),p=h.next("p");
  const visible=e=>e.length===1&&!e.closest(hidden).length&&!e.find(hidden).length&&
    !e.parents().addBack().toArray().some(n=>invisible($(n)))&&!e.find("[style]").toArray().some(n=>invisible($(n)));
  if(t.length!==1||norm(t.text())!==title||$("base,head meta[http-equiv=refresh i]").length||h1.length!==1||norm(h1.text())!=="Swimming Facilities"||
      !visible(trigger)||norm(trigger.text())!=="Further references"||modal.length!==1||wrapper.length!==1||
      !visible(h)||!visible(p)||norm(p.text())!==agerskovSupplierProof||p.next().is("p,ul,ol"))
    throw Error("Changed Agerskov contractor public reference");
  const text=name+" "+agerskovSupplierProof;
  return {text,title,headings:[name],canonical:"",digest:digest(text)};
}
