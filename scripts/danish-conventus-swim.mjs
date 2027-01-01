import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const parent = "https://www.toerring-if.dk/svomning/";
export const toerringConventusPage = parent + "#tilmeld";
export const toerringConventusScript = "https://www.conventus.dk/dataudv/www/holdoversigt_ny.php?foreningsid=2438&afdelingsid=8608&handelsbetingelser=1&reservationer=vis&skjul_nyt_medlem=0&skjul_allerede_medlem=0&raekkefoelge=alfabetisk&sprog_=auto&vis_adresse=0&knap_placering=horisontal&highlight=pris&start=periode;ledige_pladser&info=tid_sted;alder;betaling;tilmelding;tilmeld_aabner_om;ledere;om_holdet";
export const toerringVenueWitness = "https://www.hedenstederne.dk/lokalomraader/toerring";
const venueProof="Tørring Idrætsforening er byens største forening og tilbyder et bredt udvalg af aktiviteter som fodbold, håndbold, triatlon, gymnastik, badminton, svømning, cykling, triatlon og padel. Træningen foregår i og omkring Gudenåcenteret, der rummer hal, svømmehal, fitness og udendørs padelcenter, multibaneanlæg og boldbaner, som benyttes flittigt året rundt.";
const courseTitle = "Svøm. 26/27 Babysvøm 0 - 24 mdr Mandag 16.00-16.30";
const normalize = text => text.normalize("NFC").replace(/[\u00ad\u200b\u200e\u200f\u2060]/gu,"").replace(/\s+/gu," ").trim();
const fail = () => { throw Error("Tørring's public Conventus programme changed; re-review the venue and course"); };
const invisible=style=>/(?:^|;)\s*(?:display\s*:\s*none\b|visibility\s*:\s*(?:hidden|collapse)\b|opacity\s*:\s*0(?:\.0+)?\s*(?:;|$)|text-decoration(?:-line)?\s*:[^;]*\bline-through\b)/iu.test(style??"");
const visible = ($, node) => !node.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template,noscript").length &&
  !node.parents().addBack().toArray().some(el => invisible($(el).attr("style")));

// The provider embeds a public, fixed registration panel at its "Tilmelding"
// anchor. The municipality independently pairs that organisation's swimming
// activity with Gudenåcenteret. A generic Conventus club id is not enough.
function verifyParent(html) {
  const article = nordicPageFingerprint(html,parent);
  if(article.canonical!==parent||article.title!=="Svømning - Tørring if"||
    !article.text.includes("Svømme Sæson 2026/2027")||!article.text.includes("Uge 1: Opstart af undervisning igen")) fail();
  const $ = load(html);
  const anchor = $("#tilmeld");
  const section = anchor.closest(".et_pb_section");
  const embedded = section.find("script[src]").filter((_, node) => /(?:^|\/)holdoversigt_ny\.php(?:\?|$)/u.test($(node).attr("src")??""));
  if(anchor.length!==1||section.length!==1||!visible($,anchor)||embedded.length!==1||
    !visible($,embedded)||new URL(embedded.attr("src"),parent).href!==toerringConventusScript) fail();
  return article;
}

// Never execute the third-party script or retain its raw text. Read only the
// one initial, literal document.write HTML string with the observed apostrophe
// escape. Multiple writes, non-literals or changed escaping fail closed.
// The remainder contains transient JS state and is not a trusted data source.
function readCourse(script) {
  if(typeof script!=="string"||script.length>200000||[...script.matchAll(/document\.write\s*\(/gu)].length!==1) fail();
  const literal=/^document\.write\('((?:[^'\\]|\\')*)'\);/u.exec(script);
  if(!literal) fail();
  const $ = load(literal[1].replace(/\\'/gu,"'"));
  const text = node => normalize(node.text());
  const rows = $(".conventus > .panel.panel-default").filter((_,node) =>
    text($(node).children(".panel-heading").find("h3.panel-title > span.pull-left"))===courseTitle);
  if(rows.length!==1||!visible($,rows)) fail();
  const title=rows.children(".panel-heading").find("h3.panel-title > span.pull-left"),
    price=rows.children(".panel-heading").find("h3.panel-title > span.pull-right");
  const bodies=rows.children(".panel-body"), start=bodies.first(), details=bodies.last();
  const startFields=start.find(".fields_start > .field"), infoButton=start.find("button.info-knap"), join=start.find("button.tilmeld-knap");
  if(title.length!==1||price.length!==1||!visible($,title)||!visible($,price)||
    bodies.length!==2||!visible($,start)||startFields.length!==2||!visible($,startFields)||
    infoButton.length!==1||join.length!==1||!visible($,infoButton)||!visible($,join)||text(infoButton)!=="Info"||
    infoButton.attr("type")!=="button"||join.attr("type")!=="button") fail();
  const panelId=details.attr("id")??"";
  if(!/^fields_info_[0-9]{7}_[a-f0-9]{14}_[0-9]{8}$/u.test(panelId)||$("[id]").filter((_,n)=>$(n).attr("id")===panelId).length!==1||
    infoButton.attr("onclick")!=="inv_dis('"+panelId+"')"||
    !/^display:\s*none;\s*background-color:\s*rgb\(243, 243, 243\);$/u.test(details.attr("style")??"")||
    details.is("[hidden],[inert],[aria-hidden=true i]")) fail();
  const fields=details.children(".fields_info").children(".field");
  if(fields.length!==8||details.children(".fields_info").length!==1||fields.find("[hidden],[inert],[aria-hidden=true i],s,del,strike,template,noscript,script").length||
    fields.toArray().some(n=>$(n).is("[hidden],[inert],[aria-hidden=true i]")||$(n).attr("style")!==undefined)||
    fields.find("[style]").toArray().some(n=>invisible($(n).attr("style")))) fail();
  const describe=node=>normalize($(node).clone().find("br").replaceWith(" ").end().text());
  const fieldTexts=fields.toArray().map(describe);
  // Only ignore the count of vacant places, not capacity or programme state.
  // Never promise a vacancy based on a dated review.
  const available=text(startFields.eq(1)), spots=/^Available spots: (\d{1,4}) out of ([1-9]\d{0,3})$/u.exec(available);
  if(!spots||Number(spots[1])>Number(spots[2])) fail();
  const textParts=[text(title),text(price),text(startFields.eq(0)), "Available spots: – out of "+spots[2],text(infoButton),text(join),...fieldTexts];
  if(!textParts.includes("Age: 0 - 24 måneder")||!textParts.includes("Mondays at 16:00 - 16:30")||
    !fieldTexts.some(t=>t.startsWith("Babysvømning: Undervisning foregår i ca. 31 graders varmt vand sammen med mor/far eller bedsteforældre."))) fail();
  return textParts;
}

export function toerringConventusArticle(html,script,municipalHtml) {
  const parentArticle=verifyParent(html);
  const venue=nordicPageFingerprint(municipalHtml,toerringVenueWitness);
  if(venue.canonical!==toerringVenueWitness||!venue.title.startsWith("Tørring |")||!venue.text.includes(venueProof)) fail();
  const course=readCourse(script);
  return {digest:createHash("sha256").update(JSON.stringify([toerringConventusPage,toerringConventusScript,toerringVenueWitness,
    parentArticle.digest,venueProof,course])).digest("hex"),text:course.join(" ")};
}

// All three reads use the existing bounded shared HTML downloader. Check budget
// before every extra source; do not renew if any witness is unavailable.
export async function readToerringConventus(download, canStart) {
  const html=await download(parent);
  verifyParent(html);
  if(canStart&&!canStart()) throw Error("Tørring supplementary programme budget reached");
  const script=await download(toerringConventusScript);
  if(canStart&&!canStart()) throw Error("Tørring supplementary venue witness budget reached");
  const municipal=await download(toerringVenueWitness);
  return toerringConventusArticle(html,script,municipal);
}
