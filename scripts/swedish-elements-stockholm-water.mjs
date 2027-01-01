import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="elements-spa-stockholm",name="Elements Spa Stockholm",poolName="Relaxpool med inne- och utomhusdel";
export const elementsStockholmOwner="https://elementsspa.co/stockholm/om-oss/";
export const elementsStockholmTerms="https://elementsspastockholm.try.be/legal/terms";
const booking="https://elementsspastockholm.try.be/";
const note="Elements Spa anger 32–35 °C året om för den sammanhängande relaxpoolen med inne- och utomhusdel. Det är ett angivet temperaturintervall, inte en aktuell mätning.";
const link={title:"Spaets villkor och pooltemperatur",url:elementsStockholmTerms};
const sourceKeys=["temperature","temperatureApproximate","temperatureRangeApproximate","temperatureMinimum","temperatureSource","temperatureMinimumSource"];
const once=(text,part)=>text.split(part).length===2;
const targetPool=p=>p?.name===poolName&&p.kind==="leisure"&&p.length===10&&(p.quantity??1)===1;
function fits(s){return s?.id===id&&s.name===name&&s.website===elementsStockholmOwner&&s.environment==="mixed"&&s.address==="Ringvägen 98"&&s.pools?.length===1&&targetPool(s.pools[0]);}
function route(f,s){return f?.id===id&&f.name===name&&f.operator==="Clarion Hotel Stockholm"&&f.municipalityCode==="0180"&&f.sections.length===1&&fits(s);}
export function verifyElementsStockholmOwner(html){
  const a=nordicPageFingerprint(html,elementsStockholmOwner);
  if(a.canonical!==elementsStockholmOwner||a.title!=="Öppettider & Kontakt - Elements Spa Stockholm"||
     a.headings.length!==1||a.headings[0]!=="Öppettider & Kontakt"||
     !once(a.text,"Poolen är 10 meter lång och 1,2 m djup.")||
     !once(a.text,"En uppvärmd relax-pool med en inne och utomhusdel, ångbastu, torrbastu, relaxrum, tillgång till hotellets gym, servering av mat och dryck."))return false;
  const $=load(html);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  return $("a[href]").toArray().some(e=>{
    const v=$(e).attr("href");
    if(!v||!URL.canParse(v,elementsStockholmOwner))return false;
    return new URL(v,elementsStockholmOwner).href===booking;
  });
}
export function verifyElementsStockholmTerms(html){
  const a=nordicPageFingerprint(html,elementsStockholmTerms);
  return (!a.canonical||a.canonical===elementsStockholmTerms)&&a.title==="Clarion Hotel Stockholm"&&
    a.headings.length===1&&a.headings[0]==="Terms & Conditions"&&
    once(a.text,"I din spaentré ingår tillgång till in- och utomhuspool, ång- och torrbastu, gym, lån av morgonrock, handduk och tofflor.")&&
    once(a.text,"Poolen är 32-35 grader varmt året om, 10 meter lång och 1,2 m djup.");
}
function owns(p){return p?.temperatureSource?.url===elementsStockholmTerms;}
function usable(p,now){const t=Date.parse(p?.temperatureSource?.checkedAt);return owns(p)&&Number.isFinite(t)&&t<=now&&
  p.temperature?.length===2&&p.temperature[0]===32&&p.temperature[1]===35&&
  !p.temperatureApproximate&&!p.temperatureRangeApproximate&&!p.temperatureMinimum&&!p.temperatureMinimumSource;}
function independent(p,now){return p&&(p.temperatureSource&&!owns(p)||!p.temperatureSource&&sourceKeys.some(k=>p[k]!==undefined)||owns(p)&&!usable(p,now));}
export async function collectElementsStockholmWater(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!route(f,s)||!Number.isFinite(now))return f;
  const target=s.pools[0],prior=fits(previous)?previous.pools[0]:undefined;
  if(independent(target,now))return f;
  if(independent(prior,now)){
    if(prior.temperatureSource&&!owns(prior)&&Number.isFinite(Date.parse(prior.temperatureSource.checkedAt))&&Date.parse(prior.temperatureSource.checkedAt)<=now&&!target.temperatureSource){
      const updated={...target};for(const k of sourceKeys)if(prior[k]!==undefined)updated[k]=prior[k];
      return {...f,sections:[{...s,pools:[updated]}]};
    }
    return f;
  }
  const old=[target,prior].filter(p=>usable(p,now)).sort((a,b)=>Date.parse(b.temperatureSource.checkedAt)-Date.parse(a.temperatureSource.checkedAt))[0];
  const recent=old&&now-Date.parse(old.temperatureSource.checkedAt)<7*86400000;
  let live;
  if(!recent){
    const read=async(url,verify)=>{try{return await trySource(url,async()=>{
      const html=await fetchOfficial(url);
      try{return verify(html);}catch{return false;}
    });}catch{return undefined;}};
    live=await read(elementsStockholmOwner,verifyElementsStockholmOwner);
    if(live===true)live=await read(elementsStockholmTerms,verifyElementsStockholmTerms);
  }
  const source=live===true?{url:elementsStockholmTerms,checkedAt:stamp}:
    live===undefined&&old&&now-Date.parse(old.temperatureSource.checkedAt)<14*86400000?old.temperatureSource:undefined;
  const visit=s.visit??{notes:[],links:[]};
  if(!source){
    const updated={...target};if(owns(target)){delete updated.temperature;delete updated.temperatureSource;}
    const notes=visit.notes.filter(n=>n!==note),links=visit.links.filter(l=>!(l.url===link.url&&l.title===link.title));
    if(!owns(target)&&notes.length===visit.notes.length&&links.length===visit.links.length)return f;
    return {...f,sections:[{...s,pools:[updated],visit:{...visit,notes,links}}]};
  }
  const notes=visit.notes.includes(note)?visit.notes:[...visit.notes,note],links=visit.links.some(l=>l.url===link.url)?visit.links:[...visit.links,link];
  return {...f,sections:[{...s,pools:[{...target,temperature:[32,35],temperatureSource:source}],visit:{...visit,notes,links}}]};
}
