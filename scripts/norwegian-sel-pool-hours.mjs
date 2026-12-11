import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";

export const selPoolsUrl="https://www.sel.kommune.no/tjenester/kultur-og-fritid/svommehaller/";
const url=selPoolsUrl;
const localDay=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from="2026-12-11";
export const selPoolsThrough="2027-01-10";
const records={
  h:{id:"no-heidal-svommehall",name:"Heidal svømmehall",address:"Heidalsvegen 1589, 2676 Heidal",location:[61.7509905,9.321412],length:12.5,temp:33,poolName:"12.5 m basseng"},
  o:{id:"no-otta-svommehall",name:"Otta svømmehall",address:"Skansen 5A, 2670 Otta",location:[61.7761934,9.5402637],length:25,temp:30,poolName:"25 m basseng"},
};
export function selPoolsVenue(market,facility,section) {
  const match=Object.entries(records).find(([,candidate])=>candidate.id===facility.id);
  if(!match) return undefined;
  const [id,expected]=match,pool=section.pools[0];
  if(market!=="no" || facility.sections.length!==1||section.id!==expected.id||section.name!==expected.name||facility.name!==expected.name||
      facility.operator!=="Sel kommune"||facility.municipality!=="Sel"||facility.municipalityCode!=="3437"||
      section.address!==expected.address||facility.directory!==url||section.website!==url||
      !isDeepStrictEqual(section.location,expected.location)||section.environment!=="indoor"||
      facility.hotel||facility.upcoming||section.reservationOnly||section.memberSwimming||section.statusRequired||section.outdoorStatusRequired||
      section.poolCount!==undefined||section.pools.length!==1||pool.name!==expected.poolName||pool.length!==expected.length||
      pool.swimLength!==undefined||pool.kind!=="lap"||pool.temperature!==expected.temp||pool.temperatureSource?.url!==url||
      pool.restricted||(pool.quantity!==undefined&&pool.quantity!==1)) return undefined;
  return id;
}

const hash=value=>createHash("sha256").update(value).digest("hex");
const clean=value=>value.replace(/\s+/gu," ").trim();
const splitText=node=>node?.type==="text"?node.data:(node?.children??[]).map(splitText).join(" ");
const title="h1,h2,h3,h4,h5,h6";
const blocks="article,aside,blockquote,caption,dd,div,dl,dt,figcaption,figure,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul,[role=alert]";
const media="img,picture source,iframe,embed,object,video";
const notice="aside,section,article,[role=alert],.message-block";
const venues={h:/\bheidal\b/iu,o:/\botta\b/iu};
const shared=/\b(?:begge|samtlige|(?:de|dei)\s+to|svømmehallene|symjehallane|badeanleggene|badene|bada|(?:den|det|dei|de)\s+andr\p{L}*|(?:det|dette)\s+samme\s+gjeld\p{L}*|gjeld\p{L}*\s+(?:også|òg)|kommunens\s+(?:svømmehall\p{L}*|badeanlegg\p{L}*|bad\p{L}*))\b/iu;
function stripHidden($) {
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style")??"")).remove();
}
export function selPoolsEvidence(html,id) {
  const $=load(html??"");
  stripHidden($);
  const owners={};
  if($("main article").length!==1||clean($("main h1").text())!=="Svømmehaller") throw Error("Sel official venue page identity changed");
  for(const key of ["h","o"]) {
    const found=$("main article .tekst > h2").filter((_,node)=>clean($(node).text())===records[key].name+":");
    if(found.length!==1) throw Error("Sel official venue section changed");
    owners[key]=found;
  }
  const content=owners.h.parent();
  if(content[0]!==owners.o.parent()[0]) throw Error("Sel official common programme moved");
  const marker=content.children("p").filter((_,node)=>clean($(node).text())==="Svømmehallene er stengt på følgende hellig- og høytidsdager:");
  if(marker.length!==1||marker.next("p").length!==1) throw Error("Sel official closure section changed");
  const ordered=content.children().toArray();
  const start={o:ordered.indexOf(owners.o[0]),h:ordered.indexOf(owners.h[0])},end=ordered.indexOf(marker[0]);
  if(!(start.o>=0&&start.o<start.h&&start.h<end)) throw Error("Sel official venue section order changed");
  const other=id==="h"?"o":"h";
  // A change clearly within the other venue can leave this venue's
  // verification running. Shared statements and unowned alert blocks stay.
  for(const element of ordered.slice(start[other],other==="o"?start.h:end)) {
    const item=$(element),full=clean(splitText(element));
    if(item.is(notice)||item.find(notice).length||shared.test(full)||venues[id].test(full)) continue;
    item.remove();
  }
  // Conditions for each venue's own season remain; the other dated season
  // line is isolated by its unique text subject, like an adjacent venue alert.
  marker.next("p").nextAll("p").filter((_,node)=>{
    const text=clean(splitText(node));
    return venues[other].test(text)&&!venues[id].test(text)&&!shared.test(text)&&
      /^\p{L}+ svømmehall er åpen f\.o\.m\./iu.test(text);
  }).remove();
  $("body aside,body section,[role=alert],.message-block").each((_,element)=>{
    const item=$(element);
    if(item.find("main,article,.tekst").length||item.children("h1").length) return;
    const full=clean(splitText(element));
    const named=clean(item.children(title).add(item.children("div,header").children(title)).toArray().map(splitText).join(" "));
    if(venues[other].test(named||full)&&!venues[id].test(full)&&!shared.test(full)) item.remove();
  });
  const active=x=>!$(x).closest("nav,footer").length||$(x).closest("[role=alert]").length>0;
  const direct=node=>clean($(node).contents().filter((_,x)=>x.type==="text"||
    (x.type==="tag"&&!$(x).is(blocks)&&!$(x).find(blocks).length)).text());
  const text=$("body").add($("body").find(blocks)).toArray().filter(active).map(direct).filter(Boolean);
  const pictures=$("body").find(media).toArray().filter(active)
    .map(node=>[node.name,...["src","srcset","data-src","data-srcset","poster","data","alt","aria-label"].map(k=>clean(node.attribs[k]??""))]);
  const links=$("main article a[href]").toArray().map(node=>[clean($(node).text()),$(node).attr("href")]);
  return JSON.stringify([text,pictures,links]);
}
const proof={
  h:"5602143e1278d99f12403872fe7444afe7e1449c09e98beedf53c0ac07e90991",
  o:"58b1842cfde70bfccdc6daacd152c98fe2fddbed854e2881c2cfdc434913da57",
};
function check(html,key) {
  if(typeof html!=="string"||hash(selPoolsEvidence(html,key))!==proof[key]) {
    throw Error("Reviewed Sel visible venue edition changed: "+key);
  }
}

const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const labels=["Publikumsbading – kommunens program","Siste innslipp ikke bekreftet"];
const ottaShared=[span(1050,1110,"Fellesbad"),span(1140,1200,"Fellesbad"),span(1200,1260,"Kun voksne over 18 år",true)];
const ordinary={
  h:[
    [span(1080,1140,"Fellesbad"),span(1200,1260,"Voksensvømming",true)],
    [span(1020,1080,"Barn opptil 8 år med foresatte",true),span(1080,1140,"Fellesbad"),span(1140,1200,"Fellesbad"),span(1200,1260,"Voksensvømming",true)],
    [],
    [span(1020,1080,"Fellesbad"),span(1080,1140,"Fellesbad"),span(1140,1200,"Voksensvømming",true)],
    [],[],[],
  ],
  o:[[],
    [span(990,1050,"Barn under 10 år med foresatte",true),...ottaShared],[],
    [span(990,1050,"Pensjonistsvømming",true),...ottaShared],[],[],[],
  ],
};
const legacy={
  h:[[span(1080,1140),span(1200,1260,undefined,true)],[],[],[],[],[],[]],
  o:[[],[span(990,1050,undefined,true),span(1050,1110),span(1140,1200),span(1200,1260,undefined,true)],[],[],[],[],[]],
};
const periods=[["2026-12-24","2026-12-26"],["2026-12-31","2027-01-01"]];
function programme(id,source) {
  const week=ordinary[id],base={validFrom:from,validTo:selPoolsThrough,source,notes:[]};
  return {hours:[
    {kind:"swim",label:labels[0],facilityOnly:true,week,...base},
    {kind:"entry",label:labels[1],week:week.map(row=>row.length===0?[]:null),...base},
  ],exceptions:periods.flatMap(([from,to])=>["swim","entry"].map((kind,i)=>({kind,label:labels[i],from,to,intervals:[]})))};
}
const newer=(time,source)=>Number.isFinite(Date.parse(time))&&!(Date.parse(source?.checkedAt??"")>=Date.parse(time));
const visitNotes={
  h:[
    "Innendørs basseng 12,5 m, dybde 0,90–1,55 m, 33 °C og badstue. Mandag kl. 19–20 er bassenget utleid, ikke fellesbad.",
    "Kommunens publiserte priser i desember 2026: voksen/pensjonist/ufør 77 kr, barn og ungdom (0–20 år) 21 kr. Betal med Vipps eller bankkort i hallen. Ledsagerbevis godtas; kommunen oppgir ikke prisvilkår for ledsager her.",
  ],
  o:[
    "Innendørs basseng 25 m, dybde 0,9–1,8 m, 30 °C og badstue. Tirsdag 16.30–17.30 er for barn under 10 år med foresatte; torsdag samme tid er for pensjonister.",
    "Kommunens publiserte priser i desember 2026: voksen/pensjonist/ufør 95 kr, barn og ungdom (0–20 år) 26 kr. Betal med Vipps eller bankkort i hallen. Ledsagerbevis godtas; kommunen oppgir ikke prisvilkår for ledsager her.",
  ],
};
export function applySelPools(id,html,section,checkedAt) {
  const day=localDay.format(new Date(checkedAt));
  if(day<from||day>selPoolsThrough) return false;
  check(html,id);
  const prior=section.sources.hours;
  if(!newer(checkedAt,prior)||section.closure||section.holidays.length||section.sources.hoursSupplement!==undefined||
    prior.url!==url||!Number.isFinite(Date.parse(prior.checkedAt))||
    !isDeepStrictEqual(prior,{url,checkedAt:prior.checkedAt})) return false;
  const owned=section.exceptions.filter(rule=>labels.includes(rule.label));
  const other=section.exceptions.filter(rule=>!labels.includes(rule.label));
  const current=programme(id,prior);
  // Migrate only the exact old public seed or our exact last programme.
  const seeded=[{label:"Publikumsbading",kind:"swim",week:legacy[id],validFrom:"2026-12-07",validTo:"2026-12-20",source:prior,notes:[]}];
  if((!isDeepStrictEqual(section.hours,current.hours)||!isDeepStrictEqual(owned,current.exceptions))&&
      (!isDeepStrictEqual(section.hours,seeded)||owned.length)) return false;
  if(other.some(rule=>rule.from<=selPoolsThrough&&rule.to>=from&&(!rule.kind||["swim","entry"].includes(rule.kind)))) return false;
  const source={url,checkedAt}, next=programme(id,source);
  section.hours=next.hours;
  section.exceptions=[...other,...next.exceptions];
  section.sources={...section.sources,hours:source};
  if(newer(checkedAt,section.sources.visit)) {
    const oldNotes=section.visit?.notes??[];
    // The seeded unqualified rental note described the Monday programme
    // alone. Do not let it imply a rental gap on the newly verified days.
    const kept=id==="h"?oldNotes.filter(note=>note!=="Bassenget er utleid mellom fellesbad og voksensvømming."):oldNotes;
    const notes=[...new Set([...kept,...visitNotes[id],
      "Siste innslipp og tid for oppstigning er ikke oppgitt. Skolebruk og utleie er ikke del av kommunens publikumsprogram."])];
    if(!isDeepStrictEqual(notes,oldNotes)) {
      section.visit={...section.visit,notes};
      section.sources={...section.sources,visit:source};
    }
  }
  return true;
}
