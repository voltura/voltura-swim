import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="lundsbrunn-nova-spa",site="https://www.lundsbrunn.se/spa";
const url="https://www.lundsbrunn.se/hotell",regional="https://www.lundsbrunn.se/aktiviteter/traning",day="https://www.lundsbrunn.se/paket/spaentre";
const name="Nova Spa – Lundsbrunn Resort & Spa";
const note="Lundsbrunn uppger att hotellbyggnaden Hedvigsdal, som också rymmer spaet, har hiss. Uppgiften avser byggnaden; hissens aktuella drift, tillgänglig väg till spaet, omklädningsrum och bassänger eller hjälpmedel för vatteninträde är inte verifierade. Kontakta spaet inför besöket.";
const links=[{title:"Lundsbrunn – hiss i spabyggnaden Hedvigsdal",url},{title:"Lundsbrunn – spabyggnad Hedvigsdal",url:regional}];
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Brunnsvägen 32";}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator==="Lundsbrunn Resort & Spa"&&f.municipalityCode==="1471"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:hissen är|spaet är) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion)|saknar hiss/iu;
export function verifyLundsbrunnBuilding(html){
  const a=nordicPageFingerprint(html,url);
  if(a.canonical!==url||a.title!=="Hotell i Lundsbrunn | Bo bekvämt i hjärtat av Västergötland"||a.headings.length!==1||a.headings[0]!=="Om hotellet"||unavailable.test(a.text))return false;
  const $=load(html);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  const h=$("h2").filter((_,e)=>$(e).text().trim()==="Spahotell Hedvigsdal");
  if(h.length!==1)return false;
  const block=h.parent().parent(),plain=block.text().replace(/\s+/g," ").trim();
  return plain.includes("I samma byggnad som vårt spa finns det 25 dubbelrum och två familjerum.")&&block.find("*").filter((_,e)=>$(e).children().length===0&&$(e).text().trim()==="Hiss").length===1&&!plain.includes("Hotell Rosendal");
}
export function verifyLundsbrunnBuildingIdentity(html){
  const a=nordicPageFingerprint(html,regional);
  return a.canonical===regional&&a.title==="Träna vårt gym och på Gymanstalten | Lundsbrunn Resort & Spa"&&a.headings.length===1&&a.headings[0]==="Träning på gym"&&a.text.includes("Hedvigsdals gym & spa I vår spa-byggnad Hedvigsdal finns ett välutrustat gym för kondition och styrka")&&!unavailable.test(a.text);
}
export function verifyLundsbrunnPool(html){
  const a=nordicPageFingerprint(html,day);
  return a.canonical===day&&a.title==="Spaentré på Lundsbrunn Resort & Spa – Lyxigt Dagspa"&&a.headings.length===1&&a.headings[0]==="Spaentré"&&a.text.includes("Unna dig en stunds total avkoppling i vår harmoniska spaavdelning – utan krav på övernattning.")&&a.text.includes("varm pool, kallvattenbassäng och relaxavdelning")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectLundsbrunnBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifyLundsbrunnBuilding],[regional,verifyLundsbrunnBuildingIdentity],[day,verifyLundsbrunnPool]]){
      live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verify(html)}catch{return false;}});
      if(live!==true)break;
    }
  }
  const value=live===true?{available:true,source:{url,checkedAt:stamp},guidance:note}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,accessible:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
