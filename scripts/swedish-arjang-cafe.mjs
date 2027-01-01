import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="arjangs-bad-och-friskvardscenter",site="https://www.arjang.se/kommunalservice/startsida/upplevaochgora/arjangsbadochfriskvardscenter.8550.html";
const cafe="https://www.visitvarmland.com/arjang/aktiviteter/bada/arjangs-bad-and-friskvardscenter/",property=site;
const historical="https://www.arjang.se/download/18.7aa928c019367d93bca644f/1732789145344/Inbjudan%20till%20leverant%C3%B6rsdialog.pdf";
const note="Cafeteria finns på Årjängs bad- och friskvårdscenter enligt anläggningens presentation hos Visit Värmland. Kommunens verksamhetsbeskrivning från november 2024 dokumenterar café med sittplatser och redan bedriven kioskförsäljning. Kontrollera aktuellt utbud och öppettider på plats; servering ingår inte automatiskt i badbiljetten.";
const links=[{title:"Visit Värmland – anläggningens cafeteria",url:cafe},{title:"Årjängs kommun – verksamhetsbeskrivning 29 november 2024, sida 2",url:historical},{title:"Årjängs bad- och friskvårdscenter",url:property}];
function fits(s){return s?.id===id&&s.name==="Årjängs bad- och friskvårdscenter"&&s.website===site&&s.address==="Kvarnåsgatan 10"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Årjängs bad- och friskvårdscenter"&&f.operator==="Årjängs kommun"&&f.municipalityCode==="1765"&&f.sections.length===1&&fits(s);}
export function verifyArjangDmo(html){
  const a=nordicPageFingerprint(html,cafe),$=load(html);
  if(a.canonical!==cafe||a.title!=="Årjängs bad & friskvårdscenter – Årjäng – Visit Värmland"||!a.headings.includes("Årjängs bad & friskvårdscenter"))return false;
  // The documented public Information panel is first, visible after ordinary
  // page JavaScript. Only this one panel's initial display:none is expected.
  // Never treat arbitrary hidden text, other tabs, or scripts as evidence.
  const tabs=$(".single-turid__tabs .a-tab");
  if(tabs.length!==1||tabs.find("h4").slice(0,3).map((_,n)=>$(n).text().trim()).get().join("|")!=="Information|Karta|Kontakt")return false;
  const panels=tabs.find(".a-tab__contents > .a-tab__content");
  if(panels.length!==3)return false;
  const first=panels.first();
  if(first.attr("style")!=="display: none;"||first.parents().add(first).is("[hidden],[inert],[aria-hidden=true i]")||first.parents("[style]").toArray().some(n=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(n).attr("style"))))return false;
  const body=load(first.html()??"");
  body("script,style,noscript,template,nav,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  body("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test(body(n).attr("style"))).remove();
  const text=body("body").text().replace(/\s+/gu," ").trim();
  return body("p").filter((_,n)=>body(n).text().trim()==="Vi har även en cafeteria.").length===1&&
    text.includes("Anläggningen invigdes den 16:e april 2024")&&
    body("a[href]").toArray().some(n=>body(n).attr("href")===site)&&
    !/cafeteria(?:n)? (?:är|har) stäng|cafeteria(?:n)? är endast|cafeteria(?:n)? enbart för/i.test(text);
}
export function verifyArjangBath(html){
  const a=nordicPageFingerprint(html,property);
  return a.canonical===property&&a.title==="Årjängs bad- och friskvårdscenter - Årjäng"&&a.headings.includes("Årjängs bad- och friskvårdscenter")&&
    a.text.includes("Öppettider Våra priser Bokning Kontakt")&&
    !/caf[eé](?:et|n)? (?:är|har) stäng|cafeteria(?:n)? (?:är|har) stäng/i.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.cafe:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===cafe&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.cafe:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==cafe&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectArjangCafe(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,cafe:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    live=await trySource(cafe,async()=>{const html=await fetchOfficial(cafe);try{return verifyArjangDmo(html)}catch{return false;}});
    if(live===true)live=await trySource(property,async()=>{const html=await fetchOfficial(property);try{return verifyArjangBath(html)}catch{return false;}});
  }
  const value=live===true?{available:true,source:{url:cafe,checkedAt:stamp},guidance:note}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,cafe:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
