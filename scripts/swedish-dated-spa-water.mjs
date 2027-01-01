import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="vana-spa-snackviken", name="Uppvärmda utomhuspooler";
const site="https://www.elite.se/vana-spa/sodertalje/vana-spa-snackviken/";
const current="https://www.elite.se/vana-spa/spa-utanfor-stockholm/";
const primary={
  url:"https://se.linkedin.com/posts/adastrabyelite_nu-%C3%A4r-sommars%C3%A4songen-%C3%B6ver-och-vi-p%C3%A5-vana-activity-7372888973867778048-9Ilg",
  author:"Ad Astra by Elite - Hotel, Spa & Resort",company:"/company/adastrabyelite",published:"2025-09-14T07:08:32.991Z",
  proofs:["vi på Vana Spa Snäckviken & Ad Astra by Elite - Hotel, Spa & Resort","38 grader i våra två utomhusbassänger"],
};
const corroboration={
  url:"https://se.linkedin.com/posts/elite-hotels-of-sweden-ab_elitehotels-activity-7425477419525996544-AmcZ",
  author:"Elite Hotels of Sweden AB",company:"/company/elite-hotels-of-sweden-ab",published:"2026-02-06T09:56:15.497Z",
  proofs:["Spa Manager på Vana Spa Snäckviken","utomhuspoolen som håller 38 grader året runt"],
};
// The latest explicit year-round statement is February 2026. A dated
// recommendation is not a permanent guarantee: require renewed review by
// its anniversary rather than perpetually restamping an old social post.
export const snackvikenWaterReviewBy="2027-02-06";
const note="Ad Astra angav 38 °C i sina två utomhusbassänger den 14 september 2025. Elite återgav spachefens uppgift om 38 °C året runt den 6 februari 2026. Detta är annonserad temperatur, inte en aktuell mätning; övriga poolers temperaturer är inte verifierade från dessa källor.";
const referenceLinks=[
  {title:"Ad Astras temperaturuppgift (14 september 2025)",url:primary.url},
  {title:"Elites uppgift om året-runt-temperatur (6 februari 2026)",url:corroboration.url},
  {title:"Aktuellt badutbud för Vana Spa Snäckviken",url:current},
];
const normal=v=>v.normalize("NFC").replace(/\s+/gu," ").trim();
const exact=(t,p)=>t.split(p).length===2;
function verifiedPost(html,rule){
  if(typeof html!=="string"||html.length>600_000)throw Error("Invalid reviewed public company post");
  const $=load(html);
  if($('head link[rel~="canonical" i]').length!==1||$('head link[rel~="canonical" i]').attr("href")!==rule.url||
     $("meta[http-equiv]").toArray().some(e=>$(e).attr("http-equiv").trim().toLowerCase()==="refresh"))
    throw Error("Wrong company post canonical identity");
  // Only authenticate this post's public metadata; ignore comments, image
  // objects, tracking attributes and all unrelated structured fields.
  const posts=$('script[type="application/ld+json"]').toArray().map(e=>{
    try{return JSON.parse($(e).text());}catch{return undefined;}
  }).filter(j=>j?.["@type"]==="SocialMediaPosting");
  const j=posts[0];
  const author=j?.author;
  const authorUrl=author?.url?new URL(author.url):undefined;
  if(posts.length!==1||j.datePublished!==rule.published||author?.name!==rule.author||
    authorUrl?.protocol!=="https:"||authorUrl.hostname!=="se.linkedin.com"||authorUrl.pathname!==rule.company||
    typeof j.articleBody!=="string"||!rule.proofs.every(p=>exact(normal(j.articleBody),p)))
    throw Error("Missing exact published company statement");
  $("script,style,noscript,template,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(e).attr("style"))).remove();
  const visible=$("p.attributed-text-segment-list__content").filter((_,e)=>rule.proofs.every(p=>exact(normal($(e).text()),p)));
  const card=visible.closest("article");
  if(visible.length!==1||card.length!==1||!card.find("a[href]").toArray().some(e=>{
      const href=$(e).attr("href"), text=normal($(e).text());
      if(text!==rule.author)return false;
      const link=new URL(href,rule.url);
      return link.protocol==="https:"&&link.hostname==="se.linkedin.com"&&link.pathname===rule.company;
  }))throw Error("Missing visible named company statement");
}
const postGuardErrors=new Set(["Invalid reviewed public company post","Wrong company post canonical identity","Missing exact published company statement","Missing visible named company statement"]);
function snackvikenPostProof(html,rule,label){
  try{verifiedPost(html,rule);}catch(error){
    const detail=postGuardErrors.has(error?.message)?error.message:"Unexpected reviewed public post shape";
    throw Error("Snäckviken "+label+": "+detail);
  }
}
export function verifiedSnackvikenWater(post,manager,operator){
  snackvikenPostProof(post,primary,"September 2025 post");
  snackvikenPostProof(manager,corroboration,"February 2026 year-round post");
  const a=nordicPageFingerprint(operator,current);
  if(a.canonical!==current||a.title!=="Spa utanför Stockholm | Elite Hotels"||
    a.headings.length!==1||a.headings[0]!=="Spa utanför Stockholm"||
    !exact(a.text,"Vana Spa Snäckviken är en lyxig oas som tar ditt välbefinnande till nya höjder.")||
    !exact(a.text,"Här kan du njuta av finsk bastu, hamam, ång- och torrbastu och inte minst tre exklusiva pooler, varav två är utomhus.")||
    !exact(a.text,"Oavsett om du besöker oss i bara några timmar eller väljer att stanna i något av våra fina hotellrum över natten erbjuder Vana Spa Snäckviken en rad behandlingar och aktiviteter som garanterat ger både kropp och sinne ny energi."))
    throw Error("Current operator no longer confirms same pool inventory and public day access");
  return 38;
}
const isPool=(p,n,count=1)=>p?.name===n&&p.kind==="leisure"&&(p.quantity??1)===count;
const fits=s=>s?.id===id&&s.name==="Vana Spa Snäckviken"&&s.website===site&&s.address==="Västra Mälarehamnen 9"&&
  s.pools?.length===3&&s.pools.filter(p=>isPool(p,name,2)).length===1&&s.pools.filter(p=>isPool(p,"Uppvärmd inomhuspool")).length===1&&s.pools.filter(p=>isPool(p,"Kallkälla")).length===1;
export function snackvikenWaterRoute(f,s,today){
  if(today<=snackvikenWaterReviewBy&&f.id===id&&f.name==="Vana Spa Snäckviken"&&f.operator==="Vana Spa by Elite Hotels"&&
    f.municipalityCode==="0181"&&f.sections.length===1&&fits(s))return primary.url;
}
export async function collectSnackvikenWater(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections[0];
  if(f.id!==id||f.name!=="Vana Spa Snäckviken"||f.operator!=="Vana Spa by Elite Hotels"||
    f.municipalityCode!=="0181"||f.sections.length!==1||!fits(s))return f;
  const target=s.pools.find(p=>isPool(p,name,2)), prior=fits(previous)?previous.pools.find(p=>isPool(p,name,2)):undefined;
  const owns=p=>p?.temperatureSource?.url===primary.url;
  const hasWater=p=>p&&(p.temperature!==undefined||p.temperatureApproximate!==undefined||p.temperatureRangeApproximate!==undefined||p.temperatureMinimum!==undefined||p.temperatureMinimumSource);
  const usable=p=>owns(p)&&Number.isFinite(Date.parse(p.temperatureSource.checkedAt))&&
    Date.parse(p.temperatureSource.checkedAt)<=Date.parse(stamp)&&p.temperatureApproximate===38&&
    p.temperature===undefined&&p.temperatureRangeApproximate===undefined&&!p.temperatureMinimumSource&&p.temperatureMinimum===undefined;
  if([target,prior].some(p=>p&&(p.temperatureSource&&!owns(p)||!p.temperatureSource&&hasWater(p)||owns(p)&&!usable(p))))return f;
  const visit=s.visit??{notes:[],links:[]},links=visit.links.filter(l=>!referenceLinks.some(x=>x.url===l.url&&x.title===l.title)),notes=visit.notes.filter(n=>n!==note);
  const retire=()=>{
    if(!owns(target))return f;
    const updated={...target};delete updated.temperatureApproximate;delete updated.temperatureSource;
    return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?updated:p),visit:{...visit,links,notes}}]};
  };
  if(!snackvikenWaterRoute(f,s,stamp.slice(0,10)))return retire();
  const old=[target,prior].find(usable);
  const recent=old&&Date.parse(stamp)-Date.parse(old.temperatureSource.checkedAt)<7*86400000;
  let verifiedMismatch=false;
  const live=recent?undefined:await trySource(primary.url,async()=>{
    const post=await fetchOfficial(primary.url),manager=await fetchOfficial(corroboration.url),operator=await fetchOfficial(current);
    try{return verifiedSnackvikenWater(post,manager,operator);}catch(error){
      verifiedMismatch=true;
      // Preserve source failure diagnostics without logging raw markup or
      // unreviewed parser exception details. A successfully read but changed
      // source still retires our previous claim, unlike transport failure.
      const known=error?.message==="Current operator no longer confirms same pool inventory and public day access"||
        ["September 2025 post","February 2026 year-round post"].some(label=>
          [...postGuardErrors,"Unexpected reviewed public post shape"].some(detail=>error?.message==="Snäckviken "+label+": "+detail));
      throw Error(known?error.message:"Snäckviken current reviewed operator proof shape changed");
    }
  });
  if(verifiedMismatch||live===null)return retire();
  const evidence=live?{url:primary.url,checkedAt:stamp}:old?.temperatureSource;
  if(!evidence)return f;
  for(const reference of referenceLinks)if(!links.some(l=>l.url===reference.url))links.push(reference);
  return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?{...p,temperatureApproximate:38,temperatureSource:evidence}:p),
    visit:{...visit,notes:[...notes,note],links}}]};
}

const mossebergId="mossebergs-kurort-spa",mossebergSite="https://mossebergskurort.se/spa/dagspa";
const mossebergInfo="https://mossebergskurort.se/hotell/hotellinformation",mossebergSpa="https://mossebergskurort.se/spa/oppettider";
const mossebergPool="Stora Blå, varmbassäng";
const mossebergNote="Kurorten anger 32 °C för varmvattenbassängen Stora Blå; detta är beskriven driftstemperatur, inte en aktuell temperaturmätning. Daggäster kan använda bassängen utanför reserverade tider.";
const mossebergLink={title:"Mössebergs Kurorts uppgift om varmvattenbassängens temperatur",url:mossebergInfo};
export function verifiedMossebergWater(info,spa){
  if(typeof info!=="string"||typeof spa!=="string"||info.length>500_000||spa.length>500_000)
    throw Error("Invalid Mösseberg pool pages");
  const a=nordicPageFingerprint(info,mossebergInfo),b=nordicPageFingerprint(spa,mossebergSpa);
  if(a.canonical&&a.canonical!==mossebergInfo||b.canonical&&b.canonical!==mossebergSpa||
    a.title!=="Hotellinformation / Mössebergs Kurort"||b.title!=="VÅRT SPA / Mössebergs Kurort"||
    a.headings.length!==1||a.headings[0]!=="HOTELLINFORMATION"||
    b.headings.length!==2||b.headings[0]!=="Öppettider"||b.headings[1]!=="KLIV IN I VÅR LUGNA VÄRLD"||
    !exact(a.text,"SPA: 32-gradig varmvattenbassäng, gym, torrbastu, ångbastu, två relaxrum, fotbad, varma källor både inomhus och utomhus.")||
    !exact(b.text,"Det Grunda, varmpool Det Djupa, varmpool Bergskällorna, varma utomhuskällor Stora Blå*, varmvattenbassäng")||
    !exact(b.text,"varmvattenbassäng")||!exact(b.text,"Övriga tider är poolen öppen för våra boende och daggäster."))
    throw Error("Mösseberg no longer identifies same main warm-water pool for day guests");
  return 32;
}
const fitsMosseberg=s=>s?.id===mossebergId&&s.name==="Mössebergs Kurort"&&s.website===mossebergSite&&
  s.address==="Mössebergsparken"&&s.environment==="mixed"&&s.pools?.length===4&&
  [mossebergPool,"Utomhuspooler","Det Grunda, varmpool","Det Djupa, varmpool"].every(n=>s.pools.filter(p=>isPool(p,n)).length===1);
export function mossebergWaterRoute(f,s){
  if(f.id===mossebergId&&f.name==="Mössebergs Kurort"&&f.operator==="Mössebergs Kurort"&&f.municipalityCode==="1499"&&
      f.sections.length===1&&fitsMosseberg(s))return mossebergInfo;
}
export async function collectMossebergWater(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections[0];
  if(!mossebergWaterRoute(f,s))return f;
  const target=s.pools.find(p=>isPool(p,mossebergPool)),prior=fitsMosseberg(previous)?previous.pools.find(p=>isPool(p,mossebergPool)):undefined;
  const owns=p=>p?.temperatureSource?.url===mossebergInfo;
  const hasWater=p=>p&&(p.temperature!==undefined||p.temperatureApproximate!==undefined||p.temperatureRangeApproximate!==undefined||p.temperatureMinimum!==undefined||p.temperatureMinimumSource);
  const usable=p=>owns(p)&&Number.isFinite(Date.parse(p.temperatureSource.checkedAt))&&
    Date.parse(p.temperatureSource.checkedAt)<=Date.parse(stamp)&&p.temperatureApproximate===32&&
    p.temperature===undefined&&p.temperatureRangeApproximate===undefined&&!p.temperatureMinimumSource&&p.temperatureMinimum===undefined;
  if([target,prior].some(p=>p&&(p.temperatureSource&&!owns(p)||!p.temperatureSource&&hasWater(p)||owns(p)&&!usable(p))))return f;
  const old=[target,prior].find(usable);
  const recent=old&&Date.parse(stamp)-Date.parse(old.temperatureSource.checkedAt)<7*86400000;
  const live=recent?undefined:await trySource(mossebergInfo,async()=>{
    const info=await fetchOfficial(mossebergInfo),spa=await fetchOfficial(mossebergSpa);
    try{return verifiedMossebergWater(info,spa);}catch{return null;}
  });
  const visit=s.visit??{notes:[],links:[]},links=visit.links.filter(l=>l.url!==mossebergInfo||l.title!==mossebergLink.title),notes=visit.notes.filter(n=>n!==mossebergNote);
  if(live===null){
    if(!owns(target))return f;
    const updated={...target};delete updated.temperatureApproximate;delete updated.temperatureSource;
    return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?updated:p),visit:{...visit,links,notes}}]};
  }
  const evidence=live?{url:mossebergInfo,checkedAt:stamp}:old?.temperatureSource;
  if(!evidence)return f;
  if(!links.some(l=>l.url===mossebergSpa))links.push({title:"Stora Blå för daggäster",url:mossebergSpa});
  if(!links.some(l=>l.url===mossebergInfo))links.push(mossebergLink);
  return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?{...p,temperatureApproximate:32,temperatureSource:evidence}:p),
    visit:{...visit,notes:[...notes,mossebergNote],links}}]};
}
