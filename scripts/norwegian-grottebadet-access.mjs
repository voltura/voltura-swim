import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// The operator's facilities map renders this tooltip on hover of the
// Garderober spot. The server HTML contains the same public tooltip data;
// parse only that data object as JSON, never execute or copy the map script.
export const grottebadetAccessUrl="https://grottebadet.no/fasiliteter/";
const title="Garderober",spotId="rect-4822",mapId=3200;
const tooltipHash="e037faebe62d157d60b92cd0e44448146002613b8fdfdbea442b792cb0e801c1";
const proof="Handikapp-garderoben er utstyrt med to dusjer, stelle- og dusjbenk, krakk, håndtak i veggen samt rullestol som kan også benyttes i bassengområdet.";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const normal=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template";

export function grottebadetMapProjection(html) {
  const page=nordicPageFingerprint(html,grottebadetAccessUrl),$=load(html);
  if(page.canonical!==grottebadetAccessUrl||page.title!=="Fasiliteter - Grottebadet"||
    !page.headings.includes("Våre fasiliteter")||!$("body").hasClass("page-id-1023")||
    $("base,meta[http-equiv=refresh i]").length)throw Error("Changed Grottebadet facilities identity");
  const scripts=$("script").filter((_,e)=>$(e).text().includes("$('#image-map-pro-3200').imageMapPro(settings);"));
  const maps=$("#image-map-pro-3200");
  if(scripts.length!==1||maps.length!==2||maps.toArray().every(e=>$(e).closest(hidden).length))
    throw Error("Missing Grottebadet public interactive facilities map");
  const code=scripts.text(),match=/var settings = (\{[\s\S]+\});\s*\$\('#image-map-pro-3200'\)\.imageMapPro\(settings\);/u.exec(code);
  if(code.length>180000||!match)throw Error("Missing exact Grottebadet map JSON");
  const data=JSON.parse(match[1]),spots=data.spots;
  if(data.id!==mapId||data.general?.name!=="Fasiliteter"||data.general?.shortcode!=="fasiliteter"||
    !Array.isArray(spots)||spots.length!==17)throw Error("Changed Grottebadet map edition");
  const matches=spots.filter(s=>s.title===title);
  const target=matches[0];
  if(matches.length!==1||spots.indexOf(target)!==8||target.id!==spotId||target.type!=="poly"||
    !Array.isArray(target.points)||target.points.length<3||target.tooltip_content?.content_type!=="content-builder")
    throw Error("Missing exact Grottebadet changing-room public spot");
  const containers=target.tooltip_content.squares_settings?.containers,elements=containers?.[0]?.settings?.elements;
  if(containers?.length!==1||elements?.length!==2||!elements[0]?.options?.image||
    typeof elements[1]?.options?.text?.text!=="string")throw Error("Changed Grottebadet changing-room tooltip");
  const tooltip=load(elements[1].options.text.text);
  if(tooltip("br").length!==1||tooltip("body").children().not("br").length||tooltip("script,style,"+hidden).length)
    throw Error("Ambiguous Grottebadet visible tooltip content");
  const text=normal(tooltip.text());
  if(!text.startsWith("GARDEROBER")||!text.includes(proof))throw Error("Missing Grottebadet changing-room adaptations");
  return {mapId,spotId,title,tooltip:hash(text),proof};
}

export function grottebadetAccessEvidence(url,projection) {
  if(url!==grottebadetAccessUrl||projection?.mapId!==mapId||projection?.title!==title||
    projection?.spotId!==spotId||projection?.tooltip!==tooltipHash||projection?.proof!==proof)
    throw Error("Grottebadet reviewed public accessibility spot changed");
  return Buffer.from(JSON.stringify([url,mapId,spotId,title,tooltipHash,proof]));
}

export async function readGrottebadetAccess(url,fetchImpl=globalThis.fetch) {
  if(url!==grottebadetAccessUrl)throw Error("Wrong Grottebadet facilities source");
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Unverified Grottebadet facilities source");
  }
  return grottebadetAccessEvidence(url,grottebadetMapProjection(await readSourceResponse(r,"text")));
}
