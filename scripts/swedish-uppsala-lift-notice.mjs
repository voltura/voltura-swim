import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const id="uppsala-simarena",name="Uppsala simarena",owner="https://www.uppsala.se/kultur-idrott-fritid/plats/simhallar-och-badhus/uppsala-simarena/";
const url=owner+"arkiv-till-aktuellt/aktuelltposter/begransad-tillgang-till-bassanglyft-i-multibassangen/";
const title="Begränsad tillgång till bassänglyft i multibassängen",date="2026-12-21";
const lead="Lyftplanet som används för att hjälpa personer i rullstol ner i bassängen fungerar inte just nu. Även lyften med sele har driftproblem. Endast mobila lyften fungerar.";
const notice={from:date,url,text:"Uppsala kommun uppger den 21 december 2026 att multibassängens lyftplan och lift med sele har driftproblem. Endast den mobila liften fungerar enligt driftmeddelandet. Kontrollera aktuellt läge inför besöket; reparationsdatum är inte bekräftat."};
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript,script,style,[style*='display:none' i],[style*='display: none' i]";
const normal=x=>x.replace(/\s+/gu," ").trim();
function visible(h){const $=load(h);$(hidden).remove();return $;}
function pageIdentity(h,u,t){
  const a=nordicPageFingerprint(h,u),$=visible(h);
  return a.canonical===""&&a.title===t+" - Uppsala kommun"&&a.headings.length===1&&a.headings[0]===t&&$("meta[property='og:url']").length===1&&$("meta[property='og:url']").attr("content")===u&&$("main").length===1?$:undefined;
}
export function verifyUppsalaLiftListing(h){
  const $=pageIdentity(h,owner,name);if(!$)return undefined;
  if(!$("main h2").toArray().some(e=>normal($(e).text())==="Aktuellt"))return undefined;
  const links=$("main a[href]").toArray().filter(e=>normal($(e).text())===title&&new URL($(e).attr("href"),owner).href===url);
  if(!links.length)return false;
  if(links.length!==1)return undefined;
  const card=$(links[0]).parent().parent().parent();
  return card.find("p").toArray().filter(e=>normal($(e).text())===lead).length===1&&card.find("time[datetime='"+date+"']").length===1?true:false;
}
export function verifyUppsalaLiftArticle(h){
  const $=pageIdentity(h,url,title);if(!$)return undefined;
  const rows=$("main p").toArray().map(e=>normal($(e).text()));
  return $("main time[datetime^='"+date+"']").length===2&&[lead,"För närvarande är den mobila lyften det enda alternativet för att ta sig ner i bassängen med hjälp av lyft.","Vi har felanmält och hoppas att båda lyftarna kan åtgärdas så snart som möjligt."].every(p=>rows.filter(r=>r===p).length===1);
}
function fits(s){return s?.id===id&&s.name===name&&s.website===owner&&s.environment==="indoor"&&s.address==="Edith Södergrans gata 12";}
function owned(n){return n.from===date&&n.url===url&&n.text===notice.text&&!n.to;}
export async function collectUppsalaLiftNotice(f,previous,stamp,today,fetchOfficial,trySource){
  const s=f.sections?.[0];
  if(f?.id!==id||f.name!==name||f.operator!=="Uppsala kommun"||f.municipalityCode!=="0380"||f.sections.length!==1||!fits(s)||!Number.isFinite(Date.parse(stamp))||today<date)return f;
  const prior=[...(s.notices??[]),...(fits(previous)?previous.notices??[]:[])].find(owned);
  const read=async(u,fn)=>{try{return await trySource(u,async()=>{const h=await fetchOfficial(u);try{return fn(h);}catch{return undefined;}});}catch{return undefined;}};
  let live=await read(owner,verifyUppsalaLiftListing);
  if(live===true)live=await read(url,verifyUppsalaLiftArticle);
  const value=live===true?notice:live===undefined?prior:undefined;
  if(!value&&!prior)return f;
  return {...f,sections:[{...s,notices:[...(s.notices??[]).filter(n=>!owned(n)),...(value?[value]:[])]}]};
}
