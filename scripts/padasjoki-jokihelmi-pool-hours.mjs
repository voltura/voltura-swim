import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { swimmingLength } from "../src/model.ts";

export const jokihelmiUrl="https://www.padasjoki.fi/hyvinvointi-ja-kulttuuri/vapaa-aika-ja-liikunta/uimahalli-jokihelmi";
export const jokihelmiAccordionUrl="https://www.padasjoki.fi/content/cache/autoptimize/js/autoptimize_single_799386ac3437686f4630cb398d3cfbe7.js?ver=1766060325";
const accordionDigest="e01371a5acc328c2bd8e496f08352cb2b7491ed2b8b1d4ccf0129a46f9069a31";
const accordionSetupDigest="705f859fc8745b7184366885373ba067b4a07b8b1652307117855abca787435e";
export const jokihelmiId="fi-padasjoen-uimahalli-jokihelmi";
const lipas="https://api.lipas.fi/v1/sports-places/505931";
const point=[61.3511436961415,25.281539141917];
const from="2026-12-11", through="2027-01-31";
const clock=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki"});
const name="Padasjoen uimahalli Jokihelmi";
const gallery=[
  ["Kunnan kuva: uintiallas ja harjoitusvälineet","https://www.padasjoki.fi/media/20230608_110437-scaled.jpg"],
  ["Kunnan kuva: uimahallin allasnäkymä","https://www.padasjoki.fi/media/20220302_105516-scaled.jpg"],
];
const norms=text=>text.replace(/\s+/gu," ").trim();
const shaBytes=data=>createHash("sha256").update(data).digest("hex");
const sha=data=>shaBytes(JSON.stringify(data));
const fail=scope=>{throw new Error("Jokihelmi: "+scope+" muuttunut; tarkista lähde uudelleen");};
const cssRevision="7814bbf366ee8793a111355d28861025123450d0d0d30d1c705ec8112e0bd83e";
// Both complete projections have been independently reviewed previously,
// with identical public dates, hours, prices and panel dependencies. On
// Dec 31 at 20:24 UTC the official page reverted to the earlier exact
// projection. A third complete edition was verified twice at 21:21 UTC
// with identical visible public dates, hours, prices, identity, CSS and
// exact accordion binary. A fourth complete projection was reviewed twice
// at 22:25 UTC after Finnish midnight; public prices and the holiday and
// ordinary programmes remain unchanged. Accept these known editions only.
const reviewedProjections=new Set([
  "76faeda545b8e330fff393499e1238651de3f5a38ff88a937d7a44a61b187822",
  "b9700ad53aec867ae7b8e9a6c45480e221bc9624f7909a2520f27a327268a438",
  "4afab17483ae02bcf3b46655ea776fd05ace1c0b4c35c363c995e747d7e36f9e",
  "4958f5c32b35bfcca4e9330882a92184c4944b9ee929bb2ce0d7719a28e96993",
]);
export const isReviewedJokihelmiProjection=digest=>reviewedProjections.has(digest);
const closedUi = tag=>tag.is("script,style,noscript,template,iframe,[hidden],[inert],[aria-hidden=true i],.hidden,.d-none")||
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:!important)?\s*(?:;|$)/iu.test(tag.attr("style")??"");
export function jokihelmiProjection(html) {
  const $=load(html??""), root=$("body > #page.site"), main=root.find("> .site-content > main.site-main");
  const article=main.find("article.article-content"), canonical=$('head > link[rel~=canonical i]'), og=$('head > meta[property="og:url"]');
  const footer=root.children("footer#colophon.site-footer"), header=root.children("header.site-header");
  const bodyClass="wp-singular page-template-default page page-id-2096 page-child parent-pageid-403 wp-theme-padasjoki";
  if(root.length!==1||main.length!==1||$("main").length!==1||article.length!==1||header.length!==1||footer.length!==1||
    canonical.length!==1||canonical.attr("href")!==jokihelmiUrl||og.length!==1||og.attr("content")!==jokihelmiUrl||
    $("head > title").length!==1||norms($("head > title").text())!=="Uimahalli Jokihelmi - Padasjoki"||
    $("base,meta[http-equiv=refresh i],meta[http-equiv=content-security-policy i]").length||$("html").attr("class")||$("body").attr("class")!==bodyClass||
    article.parents().add(article).toArray().some(x=>closedUi($(x))||$(x).attr("style")!==undefined)||
    main.find("h1").length!==1||norms(main.find("h1").text())!=="Uimahalli Jokihelmi")fail("sivun tunniste");
  // Bind the sole browser-tested expansion handler and its initialization
  // context. Never execute municipal code in the collector.
  const runtime=$("#scripts-js"), setup=$("#scripts-js-extra");
  if(runtime.length!==1||setup.length!==1||runtime.parent().get(0)!==$("body").get(0)||
    !runtime.is("script")||!setup.is("script")||setup.next().get(0)!==runtime.get(0)||
    runtime.attr("src")!==jokihelmiAccordionUrl||Object.keys(runtime.attr()).length!==2||
    $('script[src="'+jokihelmiAccordionUrl+'"]').length!==1||
    Object.keys(setup.attr()).length!==1||shaBytes(setup.text())!==accordionSetupDigest)
    fail("paneelien toiminnallisuus");
  const styles=$("link").filter((_,e)=>/(?:^|\s)stylesheet(?:\s|$)/iu.test(e.attribs.rel??"")||e.attribs.as?.toLowerCase()==="style");
  const css={links:styles.toArray().map(e=>Object.entries(e.attribs).sort()),
    styles:$("style").toArray().map(e=>[Object.entries(e.attribs).sort(),norms($(e).text())])};
  if(sha(css)!==cssRevision)fail("tyylitiedostot");
  // This operator publishes ordinary hours and tariffs in accessible,
  // user-expandable panels. Only their exact collapsed state is exempt from
  // the hidden check; any independently hidden schedule/content still fails.
  const panelIds=["aukioloajat","aikuiset","lapset-4-17v-ja-padasjokelaiset-elakelaiset",
    "kuntosali","ohjaus-ja-tilausuinnit"];
  const accordionRoot=article.find(".accordion");
  const inlineEvent=node=>Object.keys(node.attribs??{}).some(key=>/^on/i.test(key));
  if(accordionRoot.length!==1||main.find(".accordion").length!==1||
    !accordionRoot.is('div[class="accordion"][data-allow-toggle=""]')||
    Object.keys(accordionRoot.attr()).length!==2||
    accordionRoot.parents().add(accordionRoot).add(accordionRoot.find("*")).toArray().some(inlineEvent))
    fail("paneelien toiminnallisuus");
  const panels=accordionRoot.find("> .accordion-item > .accordion-panel").toArray();
  if(panels.length!==panelIds.length||main.find(".accordion-panel,.accordion-trigger").length!==panelIds.length*2)
    fail("aukiolo- ja hintapaneelit");
  for(const [i,panel] of panels.entries()){
    const id=panelIds[i], tag=$(panel), item=tag.parent(), trigger=item.find("> h3 > button.accordion-trigger");
    if(!item.is('div[class="accordion-item"]')||Object.keys(item.attr()).length!==1||
      trigger.length!==1||Object.keys(trigger.parent().attr()).length||
      trigger.attr("class")!=="accordion-trigger"||Object.keys(trigger.attr()).length!==4)
      fail("paneelien toiminnallisuus");
    if(tag.attr("id")!==id||tag.attr("class")!=="accordion-panel"||tag.attr("role")!=="region"||
      tag.attr("aria-labelledby")!=="accordion-"+id||tag.attr("hidden")===undefined||
      tag.is("[inert],[aria-hidden=true i],[style]")||tag.parents().toArray().some(e=>closedUi($(e)))||
      trigger.length!==1||trigger.attr("id")!=="accordion-"+id||trigger.attr("aria-controls")!==id||
      trigger.attr("aria-expanded")!=="false"||trigger.is("[disabled],[aria-disabled=true i]")||
      trigger.parents().add(trigger).toArray().some(e=>closedUi($(e)))||
      main.find('[id="'+id+'"],[id="accordion-'+id+'"]').length!==2)fail("aukiolo- ja hintapaneelit");
  }
  const expandedOnClick=new Set(panels), bits=[];
  function read(node, output=bits) {
    if(node.type==="text"){const t=norms(node.data);if(t)output.push(t);return;}
    const tag=$(node);
    if(expandedOnClick.has(node))output.push(["expandable",tag.attr("id")]);
    else if(closedUi(tag))return;
    if(tag.is("a[href]"))output.push(["link",new URL(tag.attr("href"),jokihelmiUrl).href]);
    // Posters can carry operational text in a graphic (including a CSS
    // background) with no text node. Bind visible presentation metadata;
    // it is source evidence only, not a request to render/fetch the media.
    const presentation=["aria-label","aria-description","style","data-src","data-srcset","data-background","data-background-image"]
      .filter(key=>tag.attr(key)!==undefined).map(key=>[key,norms(tag.attr(key))]);
    if(presentation.length)output.push(["presentation",node.name,presentation]);
    if(tag.is("img,source,video,audio,object,embed"))output.push(["media",node.name,
      ...["src","srcset","alt","title","poster","data"].map(key=>tag.attr(key)??"")]);
    for(const child of node.children??[])read(child,output);
  }
  read(main.get(0));
  for (const [region,excluded] of [
    [$("body"),"#page,.skip-link,#top"],[root,"header.site-header,footer.site-footer,.site-content"],
    [main.parent(),"main.site-main"],[header,".header-top,.header-bottom"],[footer,".container,.footer-bottom"],
  ]) {
    if(closedUi(region))continue;
    for(const node of region.contents().toArray())if(!$(node).is(excluded))read(node);
  }
  // An authored alert inside the responsive navigation/footer is relevant
  // even when normal navigation and shared site chrome remain unbound.
  for(const node of $("body [role=alert i],body [role=status i],body [aria-live=polite i],body [aria-live=assertive i]").toArray()) {
    if($(node).parents().toArray().some(n=>closedUi($(n))&&!$(n).is("nav[aria-hidden=true i]")))continue;
    const alert=[];
    read(node,alert);
    if(alert.length)bits.push(["notice",alert]);
  }
  return sha(bits);
}
async function exactResponse(url,accept,fetchImpl) {
  const response=await fetchSourceResponse(url,{headers:{accept},signal:AbortSignal.timeout(12000)},(u,o)=>{
    if(u.href!==url)fail("uudelleenohjaus");
    return fetchImpl(u.href,o);
  });
  if(response.url!==url||response.redirected||response.status!==200||response.headers.has("refresh")||
    response.headers.has("content-security-policy")||
    response.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!==accept){
    await response.body?.cancel();
    fail("virallinen sivu");
  }
  return readSourceResponse(response,accept==="text/html"?"text":"bytes");
}
async function exactPage({fetchImpl}) {
  const html=await exactResponse(jokihelmiUrl,"text/html",fetchImpl);
  if(!isReviewedJokihelmiProjection(jokihelmiProjection(html)))fail("kunnan ilmoitus");
  const accordion=await exactResponse(jokihelmiAccordionUrl,"application/javascript",fetchImpl);
  if(shaBytes(accordion)!==accordionDigest)fail("paneelien toiminnallisuus");
  return html;
}
const w=(start,end)=>({start,end});
const week=[[w(840,1170)],[w(390,570),w(840,1170)],[w(840,1170)],[w(390,570),w(840,1170)],[],[w(840,1050)],[w(840,1050)]];
const ranges=[
  ["2026-12-23","2026-12-26",[]],["2026-12-27","2026-12-30",null],
  ["2026-12-31","2027-01-01",[]],["2027-01-02","2027-01-05",null],
  ["2027-01-06","2027-01-06",[w(840,1050)]],
];
const cutoffNote="Allastilat sulkeutuvat 30 minuuttia ennen hallin sulkemista. Perjantait ovat tilausuintia varten. Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu.";
function schedule(source, validTo=through) {
  const boundaries={validFrom:from,validTo,source};
  // Conditions for entry and private hires are detail metadata; attaching
  // them to the ordinary swimming group suppresses the compact timetable.
  const swim={kind:"swim",label:"Yleisuinti",facilityOnly:true,week,...boundaries,notes:[]};
  const entry={kind:"entry",label:"Sisäänpääsy",week:week.map(row=>row.length?null:[]),...boundaries,notes:[cutoffNote]};
  const exceptions=ranges.flatMap(([from,to,row])=>[swim,entry].map(({kind,label})=>({
    kind,label,from,to,...(row===null||kind==="entry"&&row.length?{unconfirmed:true}:{intervals:row}),
  })));
  return {hours:[swim,entry],exceptions};
}
const general=[
  cutoffNote,
  "Sunnuntaisin järjestetään ohjattua vauva- ja perheuintia, johon ilmoittaudutaan ennakkoon. Tämä ei ole tavallinen yleisövuoro.",
  "Perjantait ovat yksityisiä tilausuinteja. Kuntosalin henkilökohtainen kulkukoodi ei anna pääsyä uimahalliin sen aukioloaikojen ulkopuolella.",
];
const poolFacts=[
  "Kunnan mukaan hallissa on kolme allasta: pääallas, terapia-allas ja liukumäellä varustettu lastenallas. Kunnan allaskuvaus ja LIPASin allasrivit eroavat toisistaan.",
  "Pääaltaan neljä rataa ovat 16,67 m. Kaksi on ensisijaisesti uimareille ja kaksi vesijuoksuun tai muuhun vesiliikuntaan. Vapaita ratoja ei taata.",
  "Kunta ilmoittaa terapia-altaalle mitat 5 × 12 m ja noin 30 °C veden sekä hierontapisteet.",
];
const discrepancy="Terapia-altaalle kirjattu LIPAS-lämpötila on 32 °C; ero kunnan noin 30 °C kuvaukseen on ratkaisematta.";
function matchesBasins(s){
  const legacy=s.pools;
  return legacy.length===2&&legacy.some(p=>p.name==="Pääallas"&&p.length===16.67&&swimmingLength(p)===16.67&&!p.restricted&&(p.quantity??1)===1)&&
    legacy.some(p=>p.name==="Allas 2"&&p.length===12&&swimmingLength(p)===12&&!p.restricted&&(p.quantity??1)===1);
}
function visit(s,source){
  const fields={}, sources={}, old=s.sources.visit, own=old?.url===jokihelmiUrl&&old.checkedAt===s.sources.hours.checkedAt;
  const previous=s.visit??{notes:[],links:[]}, basins=matchesBasins(s);
  if(!old||own) {
    const links=[...previous.links];
    for(const [title,url] of [["Kunnan aukioloajat, hinnat ja kuvagalleria",jokihelmiUrl],...gallery])
      if(!links.some(link=>link.url===url))links.push({title,url});
    const conflicting=basins&&s.pools.some(p=>p.name==="Allas 2"&&p.temperature===32&&p.temperatureSource?.url===lipas);
    const notes=[...previous.notes.filter(n=>!own||!poolFacts.includes(n)&&n!==discrepancy),...general,
      ...(basins?poolFacts:[]),...(conflicting?[discrepancy]:[])];
    fields.visit={...previous,notes:[...new Set(notes)],links};
    sources.visit=source;
  }
  const offer={...source,title:"Kertauinti",scope:"Yleisuinti",
    prices:["Aikuinen 5,00 €","Aikuinen arkisin klo 14–16: 4,00 €","4–17-vuotiaat ja padasjokelaiset eläkeläiset 2,00 €"],
    terms:["Ohjausmaksu 3,00 € koskee ohjausta. Tilausuinnit ja kuntosali hinnoitellaan erikseen."]};
  const offers=s.admission??[];
  if(!offers.length||offers.length===1&&same({...offers[0],checkedAt:source.checkedAt},offer)&&
    Date.parse(offers[0].checkedAt)<=Date.parse(source.checkedAt))fields.admission=[offer];
  const amenities={...s.amenities};
  for(const key of ["gym","classes","babysim"]){
    const pre=amenities[key];
    if(pre?.available==null||pre.available===true&&pre.source?.url===source.url&&
      Date.parse(pre.source.checkedAt)<=Date.parse(source.checkedAt))amenities[key]={available:true,source};
  }
  fields.amenities=amenities;
  return {fields,sources};
}
export const jokihelmiPool={
  id:jokihelmiId,url:jokihelmiUrl,fetch:exactPage,
  matches(f,s){
    return f.id===jokihelmiId&&f.name===name&&f.operator==="Padasjoki"&&f.municipality==="Padasjoki"&&f.municipalityCode==="576"&&
      !f.upcoming&&f.sections.length===1&&s.id===jokihelmiId&&s.name===name&&s.environment==="indoor"&&!s.reservationOnly&&
      s.address==="Tammitie 7, 17500 Padasjoki"&&s.location?.length===2&&s.location.every(Number.isFinite)&&
      point.every((x,i)=>Math.abs(x-s.location[i])<=0.00025)&&s.sources.facts?.url===lipas&&
      [lipas,jokihelmiUrl].includes(s.website)&&[lipas,jokihelmiUrl].includes(s.sources.hours?.url);
  },
  parse(html,source,id){
    const dt=new Date(source?.checkedAt??""), date=Number.isFinite(dt.getTime())?clock.format(dt):"";
    if(id!==jokihelmiId||source?.url!==jokihelmiUrl||date<from||date>through)fail("tarkistusjakso");
    if(!isReviewedJokihelmiProjection(jokihelmiProjection(html)))fail("kunnan ilmoitus");
    return schedule(source);
  },
  ownsPrevious(section,parsed,now){
    if(section.closure||section.holidays.length||section.sources.hoursSupplement)return false;
    const source=section.sources.hours;
    if(!section.hours.length&&!section.exceptions.length&&source.url===lipas&&!source.checkedAt)return true;
    if(source.url!==jokihelmiUrl||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>now.getTime())return false;
    const own=schedule(source);
    const previousOwn=own.hours.map(h=>({...h,notes:h.kind==="swim"?[cutoffNote]:[]}));
    // The existing published holiday review ends 10 January. Accept that
    // exact whole programme, not an arbitrary earlier validity interval.
    const shortEdition=schedule(source,"2027-01-10").hours;
    return (same(section.hours,own.hours)||same(section.hours,previousOwn)||same(section.hours,shortEdition))&&
      same(section.exceptions,own.exceptions)&&parsed.hours.every(x=>x.source.url===jokihelmiUrl);
  },
  visitor:visit,
};
