import { createHash } from "node:crypto";
import { load } from "cheerio";
import { isDeepStrictEqual as equal } from "node:util";
import { bornholmEdition } from "./bornholm-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const lyngenHoursUrl="https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller";
export const lyngenRulesUrl="https://www.lyngen.kommune.no/artikler/2025/q1/2025-02-05-trivselsregler-i-bassenget";
const names=["Eidebakken svømmehall","Lenangen svømmehall"];
const ids=["no-eidebakken-svommehall","no-lenangen-svommehall"];
const from="2026-12-07";
export const lyngenThrough="2026-12-20";
const historic="2026-12-07T19:37:28.047Z";
const notes=[
  "Barn under 10 år og personer som ikke kan svømme må være sammen med en svømmedyktig person på minst 18 år (maks tre per ledsager).",
  "Bleiebarn bruker egnet badetruse. Langt hår må settes opp. Foto og mobil er ikke tillatt i badeanlegget eller garderobene.",
];
const prices=["Voksne 70 NOK; barn under 16 år gratis; ungdom 17–25 år og pensjonister 50 NOK; familie 170 NOK.",
  "Voksenklippekort 650 NOK. Personlig årskort: voksen 3 500 NOK; ungdom 17–25 år 2 500 NOK."];
const terms=["Pris for 16-åringer og priser fra 2027 er ikke oppgitt i denne prislisten."];
const proof=["06617cd02853c7b348c62ec16e6aaf9160b3504cc86f60d032f027ede85ef198","b090428bf9469f1f642fc12d2ad1a90995f45c220f381c811584b9f1594a8614","57d5042ce2414afce070747a62dbe62998709a2dc4a2d2d59e0ebd8eee4bf213"];
const rulesDigest="cbcc17dc41e04ebb00f6063c958923935b235f6bcf0a27345002730a27a9aa79";
const norm=x=>x.replace(/\s+/gu," ").trim();
const fail=message=>{throw Error("Lyngen: "+message);};
const canon=url=>new URL(url).pathname;
const clock=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});

function fingerprint(root) {
  // Sitevision emits fresh random presentation IDs/classes and CSS per fetch.
  // Keep the canonical main and surrounding body. Normalize only the observed
  // Sitevision cache keys and validated collapse links, not visibility attributes.
  const $=load(root);
  const localId = /^sv_[A-Za-z0-9_-]{21}$/u;
  const collapse = href => href?.startsWith("#") && localId.test(href.slice(1)) &&
    $("div.env-collapse[id]").toArray().filter(e=>e.attribs.id===href.slice(1)).length===1;
  const styles=$("style").toArray().map(e=>norm($(e).text()).replace(/#sv_[A-Za-z0-9_-]{21}\b/gu,"#reviewed-dynamic-id"));
  const links=$("head link[rel~=stylesheet i]").toArray().map(e=>(e.attribs.href??"")
    .replace(/^(\/2\.33a2660519545e0ea9147f0a\/)\d{13}(\/(?:sitevision-responsive-grids|sitevision-spacing)\.css\?)/u,"$1cache$2")
    .replace(/^(\/2\.33a2660519545e0ea9147f0a\/)\d+\/\d+(\/print\/slim\/SiteVision\.css)$/u,"$1cache$2")
    .replace(/^(\/2\.33a2660519545e0ea9147f0a\/91\.33a2660519545e0ea9148358\/)\d{13}(\/0\/sv-template-asset\.css)$/u,"$1cache$2"));
  $("script,style,template,svg").remove();
  return createHash("sha256").update(JSON.stringify([styles,links,norm($("body").text()),
    $("body *").toArray().map(e=>[e.name,e.attribs.class??"", e.attribs.role==="button"&&collapse(e.attribs.href)?"#reviewed-collapse":(e.attribs.href??""),...["src","srcset","data-src","data","alt","style","role","aria-hidden"].map(k=>e.attribs[k]??""),
      Object.hasOwn(e.attribs,"hidden"), e.name==="details"&&Object.hasOwn(e.attribs,"open")])])).digest("hex");
}

async function fetchExact(url,fetchImpl) {
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(9000)},(u,o)=>{
    if(u.href!==url)fail("municipal source redirected");
    return fetchImpl(u.href,o);
  });
  if(r.url!==url||r.status!==200||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();
    fail("municipal source unavailable");
  }
  return readSourceResponse(r,"text");
}

// Shared structural evidence is independent of the two timetable bodies.
// A changed body invalidates only its own venue. A conflict outside a table
// is shared unless a visible standalone alert names exactly one venue.
function inspectLyngenHours(html) {
  const $=load(html), document=bornholmEdition(html);
  if(norm(document.title)!=="Svømmehaller - Lyngen kommune" ||document.canonical!==canon(lyngenHoursUrl)||document.malformed)fail("hours page identity changed");
  const area=$("main article > .pagecontent").filter((_,e)=>$(e).find("h1").length===1);
  const matches=area.find(".sv-text-portlet-content").filter((_,e)=>$(e).children("h2").toArray().some(n=>norm($(n).text())==="Åpningstider"));
  const heading=area.find("h1"), tables=matches.children("table");
  if(area.length!==1||heading.length!==1||norm(heading.text())!=="Svømmehallene i Lyngen"||matches.length!==1||tables.length!==2)fail("hours venue boundaries changed");
  if($("main a[href]").toArray().filter(e=>norm($(e).text())==="TRIVSELSREGLER I BASSENGET"&&$(e).attr("href")===canon(lyngenRulesUrl)).length!==1)fail("linked municipal rules changed");
  const blocked=[false,false];
  $("main aside[role=alert]").each((_,e)=>{
    const el=$(e), titles=el.children("h2,h3,h4");
    if(titles.length!==1||el.parents("table,[hidden],[aria-hidden=true]").length||el.is("[hidden],[aria-hidden=true]"))return;
    const t=norm(titles.text()), body=norm(el.text());
    const ix=names.findIndex(name=>t.toLocaleLowerCase("nb").startsWith(name.toLocaleLowerCase("nb"))&&
      (t.length===name.length||/^\p{Punctuation}/u.test(t.slice(name.length).trim())));
    if(ix<0||new RegExp((ix===0?"lenangen":"eidebakken")+"|begge|alle svømmehall|andre svømmehall|hele kommunen","iu").test(body))return;
    blocked[ix]=true;
    el.remove();
  });
  const digests=tables.toArray().map(e=>fingerprint($.html(e)));
  tables.replaceWith("<div data-lyngen-timetable></div>");
  return {digests:[fingerprint($.html()),...digests],blocked};
}

export async function collectLyngenEvidence(fetchImpl) {
  const [html,rules]=await Promise.all([fetchExact(lyngenHoursUrl,fetchImpl),fetchExact(lyngenRulesUrl,fetchImpl)]);
  const x=inspectLyngenHours(html), y=bornholmEdition(rules);
  if(x.digests[0]!==proof[0]||fingerprint(rules)!==rulesDigest||y.canonical!==canon(lyngenRulesUrl)||
    norm(y.title)!=="TRIVSELSREGLER I BASSENGET - Lyngen kommune"||y.malformed)fail("shared timetable notice, tariff or visitor rules changed");
  return ids.map((_,i)=>!x.blocked[i]&&x.digests[i+1]===proof[i+1]);
}
const r=(start,end)=>({start,end});
const e=[...[0,1,2,3].map(()=>[r(1020,1260)]),[],[r(660,840)],[]];
const family=[[r(1020,1140)],[],[],[r(1020,1140)],[r(1020,1200)],[],[]];
const adult=()=>({...r(1140,1200),restricted:true});
const grown=[[adult()],[],[],[adult()],[],[],[]];
const legacyLen=[[r(1020,1140),adult()],[],[],[r(1020,1140),adult()],[r(1020,1200)],[],[]];

function programmes(i,source,legacy=false){
  const period={validFrom:from,validTo:lyngenThrough,source,notes:[]};
  const swim=(label,week)=>({kind:"swim",label,week,...period,facilityOnly:true});
  if(legacy)return [{kind:"swim",label:"Publikumsbading",week:i===0?e:legacyLen,...period}];
  return [...(i===0?[swim("Svømming for alle",e)]:[swim("Familiesvømming",family),swim("Voksensvømming",grown)]),
    {kind:"entry",label:"Siste innslipp er ikke bekreftet",week:Array(7).fill(null),...period,
      notes:["Kommunens tider gjelder det navngitte svømmeprogrammet. Siste innslipp og separat sluttid i vannet er ikke oppgitt."]}];
}
export function identifyLyngenVenue(market,facility,section,checkedAt) {
  const i=ids.indexOf(facility.id), time=Date.parse(checkedAt);
  if(market!=="no"||i<0||!Number.isFinite(time)||clock.format(time)<"2026-12-11"||clock.format(time)>lyngenThrough)return undefined;
  if(facility.name!==names[i]||facility.operator!=="Lyngen kommune"||facility.municipality!=="Lyngen - Ivgu - Yykeä"||
      facility.municipalityCode!=="5536"||facility.directory!==lyngenHoursUrl||facility.upcoming||facility.hotel||
      facility.sections.length!==1||section?.id!==ids[i]||section.name!==names[i]||section.website!==lyngenHoursUrl||
      section.environment!=="indoor"||section.address||section.location||section.closure||section.memberSwimming||
      section.reservationOnly||section.statusRequired||section.outdoorStatusRequired||section.pools.length||
      section.holidays.length||section.exceptions.length||section.notices.length)return undefined;
  const old=section.sources.hours;
  if(old.url!==lyngenHoursUrl||!(Date.parse(old.checkedAt)<=time)||
    !(old.checkedAt===historic&&equal(section.hours,programmes(i,old,true))||equal(section.hours,programmes(i,old))))return undefined;
  return i;
}
export function applyLyngenEdition(i,evidence,section,checkedAt) {
  if(evidence[i]!==true)fail("venue timetable or explicit notice changed");
  const source={url:lyngenHoursUrl,checkedAt};
  section.hours=programmes(i,source);
  section.sources.hours=source;
  if(!section.admission?.length) section.admission=[{...source,title:"Bassengpriser 2026",scope:"Publikumsbading i Lyngen",prices,terms}];
  const visit=section.visit;
  if(visit?.notes.length===0&&equal(visit.links,[{title:"Åpningstider og adgang",url:lyngenHoursUrl}])&&!section.sources.visit) {
    section.visit={notes,links:[...visit.links,{title:"Trivselsregler i bassenget",url:lyngenRulesUrl}]};
    section.sources.visit={url:lyngenRulesUrl,checkedAt};
  }
}
