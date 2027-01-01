import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const alhedeConventusPage="https://www.kkik.dk/Tilmelding---kontingent";
export const alhedeConventusScript="https://www.conventus.dk/dataudv/www/gruppeaktiviteter.php?foreningsid=2350&gruppe=62846&arranger=1";
const title="SVØ - Lille Bassin - Far/Mor & Barn 2026/27";
const description="På dette hold er der vandtilvænning gennem leg og øvelser. Derudover lærer børnene, at modtage en kollektiv besked og fastholdes i aktiviteten. Vi svømmer på tirsdage i Alhedehallernes svømmehal i Frederiks.";
const age="Deltagere: 0 - 3 år",date="D. 01.09 - 16.03 - kl. 17:00 - 17:40",price="Pris: 550 kr.";
export const alhedeConventusProof=[title,description,price,date,age].join(" ");
const fail=()=>{throw Error("Changed Alhede public Conventus course; review venue and term");};
const norm=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const visible=($,n)=>!n.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,noscript").length&&
  !n.parents().addBack().toArray().some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(e).attr("style")??""));
function verifyParent(html){
  const a=nordicPageFingerprint(html,alhedeConventusPage),$=load(html);
  const embed=$("table.elmrawhtml#Page_Layout_Elm4758461_Content script[src]").filter((_,e)=>$(e).attr("src")===alhedeConventusScript);
  if(a.canonical!==""||a.title!=="Tilmelding / kontingent - Svømmeklub - Afdelinger - kkik2023"||
      !a.headings.includes("Karup Kølvrå Idrætsklub")||!a.headings.includes("Tilmelding / kontingent Svømmeklub")||
      $("base").length||embed.length!==1||!visible($,embed)||$("script[src]").filter((_,e)=>$(e).attr("src")===alhedeConventusScript).length!==1)fail();
  return a.title;
}
function readCourse(script){
  // One outer literal write. The literal includes scripts for the public UI;
  // parse as static markup, never execute anything or retain transient state.
  if(typeof script!=="string"||script.length>200000)fail();
  const m=/^document\.write\(\u0027((?:[^\u0027\\]|\\[\u0027"])*?)\u0027\);\s*$/u.exec(script);
  if(!m)fail();
  const $=load(m[1].replace(/\\([\u0027"])/gu,"$1"));
  const rows=$(".con_activity").filter((_,e)=>norm($(e).find(".con_activity_description > .short > h2").text())===title);
  if(rows.length!==1||!visible($,rows))fail();
  const inner=rows.children(".con_activity_inner"),details=inner.children(".con_activity_description"),short=details.children(".short"),long=details.children(".long"),info=inner.children(".con_activity_info"),advanced=inner.children(".con_activity_advanced_info");
  const buttons=info.children(".con_activity_btns"),ib=buttons.children("button.con_btn_info"),join=buttons.children("button.con_btn_register");
  const fields=[short,long,info,advanced,join,buttons];
  if(inner.length!==1||details.length!==1||ib.length!==1||ib.attr("disabled")!=="disabled"||ib.attr("aria-controls")!==long.attr("id")+" "+advanced.attr("id")||ib.attr("aria-expanded")!=="false"||!/^long_[0-9]+$/u.test(long.attr("id")??"")||!/^advanced_[0-9]+$/u.test(advanced.attr("id")??"")||$("[id]").filter((_,e)=>$(e).attr("id")===long.attr("id")).length!==1||$("[id]").filter((_,e)=>$(e).attr("id")===advanced.attr("id")).length!==1||!visible($,ib.clone().removeAttr("disabled"))||rows.attr("data-date")!=="01-09-2026/16-03-2027"||rows.attr("data-age")!=="0-3"||fields.some(n=>n.length!==1||!visible($,n))||norm(long.children("h2").text())!==title||
      norm(long.children("p").text())!==description||norm(info.children(".con_activity_price").text())!==price||
      norm(info.children(".con_activity_where").text())!==date||norm(ib.text())!=="Info"||norm(join.text())!=="Tilmeld"||
      !norm(advanced.text()).includes(age)||[short,long,info,advanced].some(node=>node.find("[hidden],[inert],[aria-hidden=true i],s,del,strike,template,noscript").length||
      node.find("[style]").toArray().some(e=>!visible($,$(e)))))fail();
  // Exact term and named facility, not general enrolment count or contact data.
  const ui=$("script").last().text();
  const link=/^document\.write\(unescape\(\u0027%3Cscript src="(https:\/\/www\.conventus\.dk\/js\/gruppeaktiviteter\/gruppeaktiviteter\.js\?updated=[0-9]{10})"%3E%3C\/script%3E\u0027\)\);$/u.exec(ui);
  if(!link)fail();
  return {text:alhedeConventusProof,ui:link[1]};
}
function verifyUI(ui){
  // The Info control is initially disabled until this public JS initializes.
  // Verify exact enabling and the two public panel-show instructions, never execute.
  if(typeof ui!=="string"||ui.length>200000||!ui.includes(".con_btn_info\").prop(\"disabled\",!1)")||
    !ui.includes(".con_activity_description\").find(\".long\").show()")||
    !ui.includes(".con_activity_info\").siblings(\".con_activity_advanced_info\").show()"))fail();
}
export function alhedeConventusArticle(html,script,ui){
  const parent=verifyParent(html),{text}=readCourse(script);verifyUI(ui);
  return {digest:createHash("sha256").update(JSON.stringify([alhedeConventusPage,alhedeConventusScript,parent,text])).digest("hex"),text};
}
export async function readAlhedeConventus(download,canStart){
  const html=await download(alhedeConventusPage);verifyParent(html);
  if(canStart&&!canStart())throw Error("Alhede supplementary programme budget reached");
  const script=await download(alhedeConventusScript);const {ui}=readCourse(script);
  if(canStart&&!canStart())throw Error("Alhede supplementary public UI budget reached");
  const uiScript=await download(ui);
  if(createHash("sha256").update(uiScript).digest("hex")!=="06606c4d68ed6ba915f8b66c9ff061d93e60298c0cea25a9d5e00fb6a4bf4fa3")throw Error("Changed Alhede public UI script");
  return alhedeConventusArticle(html,script,uiScript);
}
