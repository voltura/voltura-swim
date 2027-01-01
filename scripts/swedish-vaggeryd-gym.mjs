import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="vaggeryds-simhall",site="https://www.vaggeryd.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallen-vaggeryd.html";
const gym="https://www.waggerydsatletklubb.se/",property=site;
const note="Waggeryds Atletklubb driver ett separat gym i sim- och sporthallen på Sveavägen 2. Klubben erbjuder egna träningskort och engångsträning. Gymmet är obemannat; vid engångsträning behöver besökaren ordna insläpp och visa betalning enligt klubbens villkor. Badentrén är inte en bekräftad kombinerad bad- och gymbiljett.";
const links=[{title:"Waggeryds Atletklubb – gym och tillträdesvillkor",url:gym},{title:"Vaggeryds sim- och sporthall",url:property}];
function fits(s){return s?.id===id&&s.name==="Vaggeryds simhall"&&s.website===site&&s.address==="Sveavägen 2"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Vaggeryds simhall"&&f.operator==="Vaggeryds kommun"&&f.municipalityCode==="0665"&&f.sections.length===1&&fits(s);}
export function verifyVaggerydGymTenant(html){
  const a=nordicPageFingerprint(html,gym),$=load(html);
  $("script,style,noscript,template,nav,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(n).attr("style"))).remove();
  const address=$("footer").length===1&&$("footer").text().replace(/\s+/gu," ").includes("Sveavägen 2, 567 32 Vaggeryd, Sweden");
  return a.canonical===gym&&a.title==="Startsida - Waggerydsatletklubb"&&a.headings.includes("VÄLKOMMEN TILL WAK!")&&address&&
    ["Bli medlem i WAK och därefter kan du köpa ditt träningskort.","Finns QR- vid ytter dörr till sporthallen och vid 2 entré dörrar till gymmet.","Engångsträning Vid engångsavgift fortsätter man att betala med swish.","Eftersom vi är en ideell förening så är gymmet obemannat så för att komma in i lokalerna så får man antingen knacka på dörren och bli insläppt genom att visa upp betalning eller känna någon som kan låsa upp dörren."].every(p=>a.text.includes(p))&&
    !/gym(?:met)? (?:är|har) stäng|gym(?:met)? är endast|gym(?:met)? enbart för/i.test(a.text);
}
export function verifyVaggerydBath(html){
  const a=nordicPageFingerprint(html,property);
  return a.canonical===property&&a.title.startsWith("Simhallen Vaggeryd - Välkommen till Vaggeryds kommuns officiella webbplats!")&&a.headings.includes("Välkommen till Vaggeryds simhall")&&
    a.text.includes("Kontakt Vaggeryds sim- och sporthall Sveavägen 2, 677 32 Vaggeryd");
}
function owned(s,now){const a=fits(s)?s.amenities?.gym:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===gym&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.gym:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==gym&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectVaggerydGym(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,gym:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    live=await trySource(gym,async()=>{const html=await fetchOfficial(gym);try{return verifyVaggerydGymTenant(html)}catch{return false;}});
    if(live===true)live=await trySource(property,async()=>{const html=await fetchOfficial(property);try{return verifyVaggerydBath(html)}catch{return false;}});
  }
  const value=live===true?{available:true,source:{url:gym,checkedAt:stamp},guidance:note}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,gym:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
