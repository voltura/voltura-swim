import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript,script,style,[style*='display:none' i],[style*='display: none' i]";
const normal=x=>x.replace(/\s+/gu," ").trim();
const vansbroOwner="https://www.vansbro.se/uppleva-och-gora/medborgarhuset.html";
const gocoProof="https://bragroup.se/projekt/goco-active-lab";
const bollnasAward="https://bollnas.se/arkiv/nyheter/nyhetsarkiv/arkiverade-nyheter/2025-11-03-ny-hyresgast-klar-for-cafeet-i-bollnas-sporthall";
const rules={
  "medley-goco":{name:"GoCo Active",operator:"Medley",code:"1481",municipality:"Mölndal",address:"Kärragatan 1E",website:"https://www.medley.se/goco/",building:"https://goco.se/services/eat-drink/",source:"https://www.flavourmarket.se/flavourcaf%C3%A9",award:gocoProof,awardLabel:"Byggentreprenörens färdigställda projekt (2026)",label:"Flavour Café i GoCo Active Lab",note:"Flavour Café finns i GoCo Active Lab, samma byggnad som badet, men har separat besöksadress Kärragatan 1C (Medley 1E). Caféet är en egen verksamhet; servering vid bassängen eller inkludering i badentrén är inte bekräftad."},
  "vansbro-simhall":{name:"Vansbro simhall",operator:"Vansbro kommun",code:"2021",address:"Norra Allégatan 30",website:"https://www.vansbro.se/uppleva-och-gora/idrott-och-motion/simhall-och-gym.html",building:vansbroOwner,source:"https://www.vansbro.se/stod-och-omsorg/funktionsvariation/cafe-unikum.html",label:"Café Unikum i Medborgarhuset",note:"Café Unikum finns på Medborgarhusets entréplan, i samma byggnad som simhallen. Caféet drivs separat av kommunens Aktivitetscentrum; ingen servering vid bassängen eller inkludering i badentrén är bekräftad."},
  "vilhelmina-simhall":{name:"Vilhelmina simhall",operator:"Vilhelmina kommun",code:"2462",address:"Tingsgatan 8",website:"https://www.vilhelmina.se/uppleva-och-gora/simhallen/",source:"https://vilhelminafolketshus.se/index.php/kafeteria",label:"Folkets Hus – kafeteria",note:"Folkets Hus har en separat kafeteria i samma byggnad som simhallen. Se dess aktuella utbud och öppettider; servering vid bassängen eller inkludering i badentrén är inte bekräftad."},
  "bollnas-simhall":{name:"Bollnäs simhall",operator:"Bollnäs kommun",code:"2183",address:"Hedgatan 10",website:"https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall",source:"https://lunchidag.se/restaurang/sporthallscafet/",award:bollnasAward,label:"Sporthallscaféet – café i sim- och sporthallen",note:"Sporthallscaféet i Bollnäs sporthall välkomnar även badgäster. Caféet drivs separat av en hyresgäst; servering vid bassängen eller inkludering i badentrén är inte bekräftad."},
};
function fits(s,id,r){return s?.id===id&&s.name===r.name&&s.website===r.website&&s.environment==="indoor"&&s.address===r.address;}
export function sharedBuildingCafeRoute(f,s){const r=rules[f?.id];if(r&&f.name===r.name&&f.operator===r.operator&&(f.municipalityCode===r.code||r.municipality&&f.municipalityCode===undefined&&f.municipality===r.municipality)&&f.sections.length===1&&fits(s,f.id,r))return r.source;}
function fp(html,url,title,heading,parts){try{const a=nordicPageFingerprint(html,url);return a.canonical===url&&a.title===title&&a.headings.includes(heading)&&parts.every(p=>a.text.includes(p));}catch{return false;}}
function visiblePage(html){const $=load(html);$(hidden).remove();return $;}
export function verifySharedCafeBuilding(id,html){
  const r=rules[id];if(!r)return false;
  if(id==="medley-goco"){
    try{const a=nordicPageFingerprint(html,r.building);return a.canonical===""&&a.title==="Fuel for Thought | Goco"&&a.headings.includes("Fuel for Thought")&&a.text.includes("Flavour Market Located in GoCo Active Lab, this new restaurant offers five different kitchens under one roof")&&a.text.includes("Opening hours The café:")&&a.text.includes("The restaurant:");}catch{return false;}
  }
  if(id==="vansbro-simhall"){
    if(!fp(html,r.building,"Medborgarhuset - Vansbro kommun","Medborgarhuset",["Här hittar du bland annat kommunkontoret, biblioteket, teater och simhall.","I Medborgarhusets entréplan driver Aktivitetscentrum ett café där det på vardagar serveras hembakt fika samt dagens lunch."]))return false;
    const $=visiblePage(html),a=$('main a[href="/uppleva-och-gora/idrott-och-motion/simhall-och-gym.html"]');
    return a.length===1&&normal(a.text())==="Till Vansbro Simhall och gym";
  }
  if(id==="vilhelmina-simhall")return fp(html,r.website,"Simhallen","Simhallen på Folkets hus",["Vilhelmina simhall finns i Folkets hus."]);
  return fp(html,r.website,"Bollnäs simhall | Bollnäs kommun","Bollnäs simhall",["Besöksadress Hedgatan 10"]);
}
export function verifyGocoCompletedBuilding(html){
  try{const a=nordicPageFingerprint(html,gocoProof);return a.canonical===""&&a.title==="GoCo Active Lab | Projekt"&&a.text.includes("Status: Färdigställt")&&a.text.includes("byggnad där träning, hälsa, forskning, restaurang och kontor samlas under samma tak.")&&a.text.includes("I augusti öppnade restaurangen Flavour Market och Medleys träningsanläggning och den 24 augusti invigdes GoCo Active Lab.")&&a.text.includes("Färdigställande: Q2 2026");}catch{return false;}
}
export function verifyBollnasCafeAward(html){return fp(html,bollnasAward,"Ny hyresgäst klar för caféet i Bollnäs sporthall | Bollnäs kommun","Ny hyresgäst klar för caféet i Bollnäs sporthall",["3 november 2025","Nu är det klart vem som tar över verksamheten.","Caféet kommer att erbjuda ett enklare café- och matutbud"]);}
export function verifySharedCafeCurrent(id,html){
  const r=rules[id];if(!r)return false;
  if(id==="vansbro-simhall")return fp(html,r.source,"Café Unikum - Vansbro kommun","Café Unikum",["På Café Unikum kan du äta lunch, fika","Café Unikum finns i Medborgarhuset i Vansbro, Allégatan 30.","Café Unikum är kommunens caféverksamhet"]);
  const $=visiblePage(html);
  if(id==="medley-goco"){
    const b=normal($("body").text());
    return fp(html,r.source,"Frukost i Göteborg – Flavour Market","Fika i Göteborg – Flavour café",["Vi serverar frukost, lunch och mellanmål samt frallor, snacks, godis och ett varierat utbud av bakverk."])&&b.includes("Kärragatan 1C");
  }
  if(id==="vilhelmina-simhall"){
    const b=normal($("body").text()),a=$('a[href="'+r.website+'"]').toArray().some(x=>normal($(x).text())==="Simhallen");
    return normal($("title").text())==="Café - Vilhelmina Folkets Hus"&&a&&b.includes("Tingsgatan 8, 91232 Vilhelmina")&&
      b.includes("Cafeterian är öppen")&&b.includes("Varmt välkomna tillbaka till oss på Vilhelmina Folkets Hus!");
  }
  const header=$(".header-detail-top"),b=normal($("body").text());
  return $("link[rel=canonical]").length===1&&$("link[rel=canonical]").attr("href")===r.source&&
    normal($("title").text())==="Sporthallscaféet – Lunch Bollnäs & Dagens Lunch nära stan"&&
    header.length===1&&normal(header.find("h1").text())==="Sporthallscafet"&&normal(header.text()).includes("Hedgatan 10 82132, Bollnäs")&&
    b.includes("Välkommen till vårt café i hjärtat av Bollnäs sporthall och badhus!")&&b.includes("Här samlas badgäster, idrottare och besökare")&&b.includes("Vi erbjuder ett fräscht caféutbud");
}
function independent(s,r){const a=s?.amenities?.cafe;return a?.source?.url&&a.source.url!==r.source&&Number.isFinite(Date.parse(a.source.checkedAt));}
function owned(s,id,r,now){const a=fits(s,id,r)?s.amenities?.cafe:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===r.source&&Number.isFinite(t)&&t<=now?a:undefined;}
export async function collectSharedBuildingCafe(f,previous,stamp,fetchOfficial,trySource){
  const id=f.id,r=rules[id],s=f.sections?.[0],now=Date.parse(stamp);
  if(!sharedBuildingCafeRoute(f,s)||!Number.isFinite(now)||independent(s,r))return f;
  if(fits(previous,id,r)&&independent(previous,r))return {...f,sections:[{...s,amenities:{...s.amenities,cafe:previous.amenities.cafe}}]};
  const prior=[owned(s,id,r,now),owned(previous,id,r,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    const read=async(url,fn)=>{try{return await trySource(url,async()=>fn(await fetchOfficial(url)));}catch{return undefined;}};
    live=await read(r.building??r.website,h=>verifySharedCafeBuilding(id,h));
    if(live===true&&r.award&&!prior)live=await read(r.award,id==="medley-goco"?verifyGocoCompletedBuilding:verifyBollnasCafeAward);
    if(live===true)live=await read(r.source,h=>verifySharedCafeCurrent(id,h));
  }
  const value=live===true?{available:true,source:{url:r.source,checkedAt:stamp},guidance:r.note}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  if(!value&&!prior&&!s.visit?.notes.includes(r.note))return f;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==r.note);
  const links=[{title:r.label,url:r.source},...(r.award?[{title:r.awardLabel??"Kommunens besked om caféhyresgäst (2025)",url:r.award}]:[])];
  const vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(r.note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  return {...f,sections:[{...s,amenities:{...s.amenities,cafe:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
