import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const flamingoSportLaneUrl="https://www.flamingospa.fi/tutustu-kylpylaan/vesipuisto/";
const modalId="modal-sporttiallas";
const triggerMarker="FI-FLAMINGO-SPORT-LANE-TRIGGER",modalMarker="FI-FLAMINGO-SPORT-LANE-MODAL";
// The clearly visible Sporttiallas card opens its exact inline dialog.
// Never treat arbitrary hidden content, another attraction or a duplicated
// stale card as evidence. Width 2.5 m describes the swim lane, not the pool.
export function flamingoSportLaneFingerprint(html,url) {
  if(url!==flamingoSportLaneUrl)throw Error("Wrong Flamingo waterpark source");
  const $=load(html);
  const control=$('a[data-id="modal-sporttiallas"]'), modal=$('[id="modal-sporttiallas"]');
  const hidden=node=>$(node).parents().add(node).toArray().some(el=>$(el).is("[hidden],[inert],[aria-hidden=true i]")||
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(el).attr("style")??""));
  if(control.length!==1||!control.is(".js-open-inline-modal")||control.attr("href")!=="#"||hidden(control[0])||
    control.attr("aria-disabled")==="true"||control.find("h2,h3,h4").filter((_,el)=>$(el).text().trim()==="Sporttiallas").length!==1||
    modal.length!==1||modal.attr("aria-hidden")!=="true"||!modal.is(".c-modal--attraction.c-modal--inline")||
    modal.is("[hidden],[inert]")||modal.find("h2").length!==1||modal.find("h2").text().trim()!=="Sporttiallas"||
    modal.attr("id")!==modalId)throw Error("Flamingo Sporttiallas card or dialog changed");
  control.append(" "+triggerMarker+" ");
  modal.removeAttr("aria-hidden").prepend(" "+modalMarker+" ");
  const exact=modal.find("p").filter((_,el)=>!hidden(el)&&
    $(el).text().replace(/\s+/gu," ").trim().includes("Kuntouimareille löytyy (2,5 m x 25 m) kuntouintirata"));
  if(exact.length!==1)throw Error("Flamingo Sporttiallas lane is not visible in its paired dialog");
  const article=nordicPageFingerprint($.html(),url);
  if([triggerMarker,modalMarker].some(x=>article.text.split(x).length!==2)||
    !article.text.includes("Kuntouimareille löytyy (2,5 m x 25 m) kuntouintirata"))
    throw Error("Flamingo sport lane disappeared or changed");
  return article;
}

const prior=[
  {name:"Sporttiallas",kind:"leisure"},
  {name:"Geysir ja Jaguzzi -porealtaat",kind:"leisure"},
  {name:"Attraktioallas",kind:"leisure"},
  {name:"Lastenallas",kind:"leisure"},
  {name:"Vastavirta-allas",kind:"leisure"},
  {name:"Hyppyallas",kind:"diving"},
];
const next=[{...prior[0],swimLength:25},...prior.slice(1)];
const geometryKeys=["name","kind","length","width","depth","depthMaximum","depthApproximate","swimLength","quantity","restricted"];
const geometryOf=pool=>Object.fromEntries(geometryKeys.filter(key=>pool[key]!==undefined).map(key=>[key,pool[key]]));
export const flamingoSportLanePriorAt="2026-12-30T04:22:06.545Z";

export function recordFlamingoSportLane(section,entry,source,rechecked) {
  const priorSource=section.sources?.poolMeasurements;
  if(section.id!=="fi-flamingo-spa-vesipuisto"||section.website!=="https://www.flamingospa.fi/en/"||
    section.environment!=="indoor"||section.address!=="Tasetie 8, 01510 Vantaa"||section.reservationOnly||
    source.url!==flamingoSportLaneUrl||entry.url!==flamingoSportLaneUrl||
    !(Date.parse(source.checkedAt)>=Date.parse(entry.checkedAt))||section.poolCount!==undefined||
    priorSource?.url!==flamingoSportLaneUrl||!(Date.parse(priorSource.checkedAt)>=Date.parse(flamingoSportLanePriorAt))||
    !(Date.parse(priorSource.checkedAt)<=Date.parse(source.checkedAt))||!Array.isArray(section.pools))return false;
  const before=section.pools.map(geometryOf);
  if(!same(before,prior)&&!(rechecked&&Date.parse(priorSource.checkedAt)>=Date.parse(entry.checkedAt)&&same(before,next)))return false;
  section.pools[0].swimLength=25;
  section.sources.poolMeasurements=source;
  return true;
}
