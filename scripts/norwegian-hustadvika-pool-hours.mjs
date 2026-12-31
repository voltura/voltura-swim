import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const base="https://hustadvika.kommune.no";
const hub=base+"/tjenester/helse-og-omsorg/friskliv-og-aktivitet/basseng/";
const legacyRoot=base+"/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller/";
const priorAt="2026-12-08T14:28:35.238Z";
const from="2026-12-11", through="2027-01-17";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const normalize=text=>text.replace(/\s+/gu," ").trim();
const fail=scope=>{throw new Error("Hustadvika: "+scope+" changed; re-review");};
export const hustadvikaSources = {hub,e:hub+"elnesvagen-svommehall/",i:legacyRoot+"eide-svommehall/"};
const witness={
  hub:["Basseng","6c8bf0061a0b45bf8b4cb530884cc9f69be1cbf8b4a8b397a3590f0752998987"],
  e:["Elnesvågen svømmehall","ce629bc0e509bb15519765eb1837f2f1295af066f77a69755cff0e00da113fa0"],
  i:["Eide svømmehall","b32a06394b17ba2a3cf76ba3246176812dfaa7e6660240deb908ce2e31d5a9b1"],
};
function invisible(tag) {
  return tag.is("script,style,noscript,template,iframe,[hidden],[inert],[aria-hidden=true i],.hidden") ||
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:!important)?\s*(?:;|$)/iu.test(tag.attr("style")??"");
}
// Same reviewed inline CSS and exact stylesheet/preload references on all
// three authority pages. Unreviewed styling can hide retained old text.
const trustedStyles=new Set([
  "edcf5980d4e07d306c37f76f8b8d7d0504cb59d41254f92c117ca900f71d6606",
  // Municipal CMS v18.1.5143: exact new styles on all three pages.
  "cadb7a398dd85192a093d19000ccf1e7ef952445fd623e7af5925b212139a6d5",
]);
function headProof($,url,edition) {
  const canon=$('link[rel~=canonical i]'), baseTag=$("base");
  if ($("head > title").length!==1||normalize($("head > title").text())!==edition[0]+" - Hustadvika kommune"||
      $('meta[http-equiv="refresh" i]').length||canon.length>1||
      canon.length===1&&(!canon.attr("href")?.trim()||new URL(canon.attr("href"),url).href!==url)||
      baseTag.length!==1||baseTag.attr("href")!=="/"||baseTag.attr("target")) fail("head identity or redirect");
  const stylesheet=$("link").filter((_,e)=>/(?:^|\s)stylesheet(?:\s|$)/iu.test(e.attribs.rel??"")||e.attribs.as?.toLowerCase()==="style");
  const css={links:stylesheet.toArray().map(e=>Object.entries(e.attribs).sort()),
    styles:$("style").toArray().map(e=>[Object.entries(e.attribs).sort(),normalize($(e).text())])};
  if(!trustedStyles.has(createHash("sha256").update(JSON.stringify(css)).digest("hex"))) fail("unreviewed style evidence");
}
export async function fetchHustadvikaExact(url,fetchImpl) {
  const response=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)},(requested,options)=>{
    if(requested.href!==url)fail("transport redirect");
    return fetchImpl(requested.href,options);
  });
  if(response.url!==url||response.status!==200||response.redirected||response.headers.has("refresh")||!/^text\/html\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();
    fail("authority response");
  }
  return readSourceResponse(response,"text");
}
export function hustadvikaProof(key,html) {
  const url=hustadvikaSources[key], edition=witness[key];
  if (!edition) fail("authority");
  const $=load(html??""), form=$("body > form#aspnetForm"), main=form.children("main.main");
  headProof($,url,edition);
  const header=form.children("header.header"), footer=form.children("footer.footer");
  const headerChrome=header.children(".header-inner"), footerChrome=footer.children(".footer-inner");
  const footerTop=footer.children(".back-to-top-button-wrapper");
  if (form.length!==1||main.length!==1||$("main").length!==1||header.length!==1||footer.length!==1||
    headerChrome.length!==1||footerChrome.length!==1||footerTop.length!==1||
    form.attr("action")!==new URL(url).pathname||main.find("h1").length!==1||normalize(main.find("h1").text())!==edition[0]||
    main.parents().add(main).toArray().some(node=>invisible($(node))||$(node).attr("style")!==undefined)||
    $("html").attr("class")||$("body").attr("class")||main.attr("class")!=="main"||
    form.attr("class")!=="no-script page-form "+(key==="hub"?"transportpage":"subpage")) fail("editorial identity and placement");
  const bits=[];
  function read(node, output=bits) {
    if (node.type==="text") {const text=normalize(node.data);if(text)output.push(text);return;}
    const tag=$(node);
    if(invisible(tag))return;
    if(tag.is("a[href]")) {
      const href=tag.attr("href");
      // Bind editorial href-only changes too: the named venue anchors and
      // any linked rules must still point to the exact reviewed authorities.
      output.push(["link",new URL(href,url).href]);
    }
    for(const child of node.children??[])read(child,output);
  }
  read(main.get(0));
  for (const n of form.contents().toArray()) {
    if (!$(n).is("header.header,main.main,footer.footer,nav#mainMenuContainer,#opacity-layer")) read(n);
  }
  for (const n of $("body").contents().toArray()) {
    if (!$(n).is("#aspnetForm,cc-event-bus-component,cc-cookie-manager-component,.cookie-notice,.cms-direkteredigering-login-bar")) read(n);
  }
  for(const [part,chrome] of [[header,[headerChrome]],[footer,[footerTop,footerChrome]]]) {
    if(invisible(part))continue;
    for(const n of part.contents().toArray()) {
      if(!chrome.some(block=>n===block.get(0)))read(n);
    }
  }
  // Body-wide explicit authored alerts may be inside otherwise excluded
  // navigation/chrome. Do not bind ordinary menu prose or hidden alerts.
  for(const explicit of $("body [role=alert],body [role=status]").toArray()) {
    if($(explicit).parents().toArray().some(node=>{
      const tag=$(node);
      // The exact desktop/mobile toggle marks this navigation aria-hidden
      // in the raw response. Operator alerts there must still be considered.
      if(tag.is("nav#mainMenuContainer[aria-hidden=true i]")) return invisible(tag.clone().removeAttr("aria-hidden"));
      return invisible(tag);
    }))continue;
    const alert=[];
    read(explicit,alert);
    if(alert.length)bits.push(["notice",alert]);
  }
  return createHash("sha256").update(JSON.stringify(bits)).digest("hex");
}

// Scheduled independent tariff review must respect the same verified
// source identity and visibility as the primary municipal edition.
export function requireHustadvikaArticle(url,html) {
  const key=["e","i"].find(key=>hustadvikaSources[key]===url);
  if(key&&hustadvikaProof(key,html)!==witness[key][1])fail("municipal source evidence");
}

const slot=(start,end,note,restricted=false)=>({start,end,note,...(restricted&&{restricted:true})});
const range=(from,to,closed)=>({from,to,...(closed?{intervals:[]}:{unconfirmed:true})});
const specs={
 e:{id:"no-elnesvagen-svommehall",operator:"Hustadvika kommune",name:"Elnesvågen svømmehall",
    address:"Bøen 18",position:[62.854335,7.155789],site:legacyRoot+"elnesvagen-svommehall/",
    week:[[],[],[slot(1140,1215,"Damesvømming",true)],[],[slot(1080,1140,"Fellessvømming")],
      [slot(600,660,"Småbarn og baby",true),slot(840,930,"Familiebading")],[]],
    dates:[range("2026-12-14","2026-12-27",true),range("2026-12-28","2027-01-03",false)],
    oldWeek:[[],[],[slot(1140,1215,"Damesvømming")],[],[slot(960,1020,"Vanngym i ekstra varmt vann"),slot(1080,1140,"Fellessvømming")],
      [slot(600,660,"Småbarn og baby"),slot(840,930,"Familiebading")],[]],
    oldTo:"2027-03-19",
    oldDates:[range("2026-12-14","2026-12-27",true),range("2026-12-28","2027-01-03",false)],
    notes:["Bassenget ligger i første etasje på Fræna ungdomsskole, og Hustadvika svømmeklubb driver tilbudet. Trinnfri tilgang og bassengheis er ikke bekreftet.",
      "Barn som ikke kan svømme må følges av foreldre. Bleiebarn må bruke badebleie.",
      "Badehette er påbudt; ta med egen eller kjøp en til 100 kr. Vanngym i ekstra oppvarmet vann er et eget fredagstilbud, ikke ordinær svømmetid.",
      "Kommunen oppgir stengt i uke 51 og 52. Uke 53 er ikke bekreftet. Siste innslipp og opprop fra vannet er ikke oppgitt."],
    prices:["Voksen 80 kr","Barn eller student 60 kr"],
    terms:["Badehette er påbudt. Hvis du ikke har egen, kan den kjøpes for 100 kr.","Vanngym med svømming er et eget tilbud til 100 kr."]},
 i:{id:"no-eide-svommehall",operator:"Eide Helselag",name:"Eide svømmehall",
    address:"Myravegen 35, 6490 Eide",position:null,site:hustadvikaSources.i,
    week:[[],[],[slot(1140,1200,"Voksensvømming",true)],[],null,
      [slot(600,660,"Småbarn",true),slot(660,780,"Familiebading",true),slot(780,840,"Supersvøm, tilrettelagt svømming",true)],[]],
    dates:[range("2026-12-21","2027-01-03",false)],
    oldWeek:[[],[],[slot(1140,1200,"Voksensvømming")],[],[],
      [slot(600,660,"Småbarn"),slot(660,780,"Familiebading"),slot(780,840,"Tilrettelagt svømming")],[]],
    oldTo:"2027-04-30",
    oldDates:["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"].map(d=>range(d,d,false)),
    notes:["Onsdagsøkta er for voksne. Fredag er dagtrim et medlemskapstilbud; herresvømming er oppgitt fra kl. 15.15 uten sluttid.",
      "Garderobene åpner 15 minutter før økta. Dette er ikke siste innslipp; tidspunkt for siste innslipp og opprop fra vannet er ikke oppgitt.",
      "Barn som ikke kan svømme må følges av foresatte. Bleiebarn må bruke badebleie.",
      "Supersvøm er for personer med nedsatt funksjonsevne. Det er ikke en bekreftelse på bassengheis eller annen fysisk tilrettelegging. Badstue er tilgjengelig.",
      "Eides jule- og nyttårsprogram er ikke bekreftet."],
    prices:["Enkeltbillett 60 kr per person","Familie (4 eller flere) 200 kr"],
    terms:["Dagtrim er inkludert i Aktiv på Dagtid-medlemskapet."]},
};

export function matchesHustadvikaArticleSection(url,s) {
  const key=["e","i"].find(key=>hustadvikaSources[key]===url);
  if(!key)return true;
  const v=specs[key];
  return s.id===v.id&&s.name===v.name&&s.address===v.address&&s.website===v.site&&
    s.sources?.facts?.url===url&&
    (v.position?s.location?.length===2&&s.location.every(Number.isFinite)&&v.position.every((n,i)=>Math.abs(n-s.location[i])<=0.00025):s.location==null);
}

export function hustadvikaVenue(market,f,s) {
  if(market!=="no")return;
  return Object.keys(specs).find(key=>{
    const v=specs[key];
    return v.id===f.id&&v.name===f.name&&v.name===s.name&&v.operator===f.operator&&f.municipality==="Hustadvika"&&
      f.municipalityCode==="1579"&&!f.upcoming&&f.sections.length===1&&s.id===v.id&&s.environment==="indoor"&&
      s.address===v.address&&s.website===v.site&&s.sources.facts?.url===hustadvikaSources[key]&&
      (v.position ? s.location?.length===2&&s.location.every(Number.isFinite)&&v.position.every((n,i)=>Math.abs(n-s.location[i])<=0.00025) : s.location==null);
  });
}
function schedule(v,source,legacy=false) {
  const label="Publikumssvømming";
  const validFrom=legacy?"2026-12-07":from,validTo=legacy?v.oldTo:through;
  const swim={kind:"swim",label,week:legacy?v.oldWeek:v.week,notes:[],source,validFrom,validTo,...(!legacy&&{facilityOnly:true})};
  const entry={kind:"entry",label:"Innslipp",week:Array(7).fill(null),notes:[],source,validFrom,validTo};
  return {hours:legacy?[swim]:[swim,entry],exceptions:(legacy?v.oldDates:v.dates).flatMap(d=>
    legacy?[{...d,kind:"swim"}]:[{...d,kind:"swim",label},{...d,kind:"entry",label:entry.label}])};
}
function owns(v,section,source) {
  const prior=section.sources.hours;
  if(section.closure||section.holidays.length||section.sources.hoursSupplement||Date.parse(prior?.checkedAt)>Date.parse(source.checkedAt))return false;
  const initial=prior?.url===v.site&&prior.checkedAt===priorAt;
  const steady=prior?.url===source.url&&Number.isFinite(Date.parse(prior.checkedAt));
  if(!initial&&!steady)return false;
  const expect=schedule(v,prior,initial);
  return same(section.hours,expect.hours)&&same(section.exceptions,expect.exceptions);
}
export function applyHustadvika(key,html,hubHtml,section,checkedAt) {
  const v=specs[key], source={url:hustadvikaSources[key],checkedAt};
  const dt=new Date(checkedAt), today=Number.isFinite(dt.getTime())?day.format(dt):"";
  if(!v||today<from||today>through)fail("review edition");
  if(!owns(v,section,source))return false;
  if(hustadvikaProof("hub",hubHtml)!==witness.hub[1]||hustadvikaProof(key,html)!==witness[key][1])fail("municipal source evidence");
  // The pinned Elnesvågen programme explicitly lists swimming lessons and baby swimming.
  if(key==="e" && section.amenities) {
    for(const field of ["classes","babysim"]) {
      const current=section.amenities[field];
      if(current?.available==null && !current?.source) section.amenities[field]={available:true,source};
    }
  }
  const old=section.sources.visit, ownVisit=old?.url===source.url&&old.checkedAt===section.sources.hours.checkedAt;
  if(!old||ownVisit) {
    const visit=section.visit??{notes:[],links:[]},links=[...visit.links];
    if(!links.some(link=>link.url===source.url))links.push({title:"Kommunens bassengprogram og priser",url:source.url});
    section.visit={...visit,notes:[...new Set([...visit.notes,...v.notes])],links};
    section.sources={...section.sources,visit:source};
  }
  const offer={...source,title:"Publikumssvømming",scope:"Ordinær svømming",prices:v.prices,terms:v.terms};
  const offers=section.admission??[];
  if(!offers.length||offers.length===1&&same({...offers[0],checkedAt:source.checkedAt},offer)&&
    Date.parse(offers[0].checkedAt)<=Date.parse(checkedAt))section.admission=[offer];
  Object.assign(section,{...schedule(v,source),sources:{...section.sources,hours:source}});
  return true;
}
