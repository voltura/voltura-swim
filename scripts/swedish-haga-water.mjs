import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="hagabadet-haga",name="Hagabadet Haga",poolName="Ägget";
export const hagaSpa="https://www.hagabadet.se/utbud/spa/spa-haga/";
export const hagaWaterTraining="https://www.hagabadet.se/utbud/grupptraning/vattentraning/";
const note="Hagabadet anger 31 °C för den varma historiska träningspoolen Ägget i sitt stående vattenträningsutbud. Det är en annonserad temperatur, inte en aktuell mätning eller en uppgift om Curmans pool.";
const link={title:"Ägget – angiven temperatur vid vattenträning",url:hagaWaterTraining};
const sourceKeys=["temperature","temperatureApproximate","temperatureRangeApproximate","temperatureMinimum","temperatureSource","temperatureMinimumSource"];
const once=(text,part)=>text.split(part).length===2;
const targetPool=p=>p?.name===poolName&&p.kind==="leisure"&&(p.quantity??1)===1;
const otherPool=p=>p?.name==="Curmans varma pool"&&p.kind==="leisure"&&(p.quantity??1)===1;
function fits(s){return s?.id===id&&s.name===name&&s.website===hagaSpa&&s.environment==="indoor"&&s.address==="Haga Östergata 6"&&s.reservationOnly===true&&s.pools?.length===2&&s.pools.filter(targetPool).length===1&&s.pools.filter(otherPool).length===1;}
function route(f,s){return f?.id===id&&f.name===name&&f.operator==="Hagabadet"&&f.municipalityCode==="1480"&&f.sections.length===1&&fits(s);}
export function verifyHagaSpa(html){
  const a=nordicPageFingerprint(html,hagaSpa);
  return a.canonical===hagaSpa&&a.title==="Hagabadet i Haga | Upplev vårt spa i centrala Göteborg"&&a.headings.length===1&&a.headings[0]==="Spadag på Hagabadet i Haga"&&
    once(a.text,"Ta några simtag i historiska ”Ägget” Upplev den ikoniska äggformade poolen. Under vackra tack- och väggmålningar kan du njuta av några simtag. Plats: Ägget")&&
    once(a.text,"Curmans lugna gungor & varma bad Koppla av och vila en stund i omfamnande gungor och njut av ett dopp i den varma poolen. Plats: Curmans");
}
export function verifyHagaWaterTraining(html){
  const a=nordicPageFingerprint(html,hagaWaterTraining);
  if(a.canonical!==hagaWaterTraining||a.title!=="Vattengymnastik i Göteborg | Rolig vattenträning – Hagabadet"||a.headings.length!==1||a.headings[0]!=="Vattenträning på Hagabadet")return false;
  const p="Göteborgs vackraste vattenträning Vattengymnastik i en vacker kulturhistorisk badmiljö från 1906. Med 31 grader varmt vatten och flest vattenklasser i Göteborg gör att du kan träna när du vill i varmt vatten.";
  const q="Vattenträning i historisk miljö Vårt bad stod klar 1906. Vår bassäng Ägget är byggd i klassisk jugendstil.";
  const i=a.text.indexOf(p),j=a.text.indexOf(q);
  return once(a.text,p)&&once(a.text,q)&&j>i+p.length&&j-i<700&&!/31 grader (?:endast|bara)|(?:endast|bara) (?:vid|under) [^.]+31 grader/iu.test(a.text);
}
function owns(p){return p?.temperatureSource?.url===hagaWaterTraining;}
function usable(p,now){const t=Date.parse(p?.temperatureSource?.checkedAt);return owns(p)&&Number.isFinite(t)&&t<=now&&
  p.temperature?.length===2&&p.temperature[0]===31&&p.temperature[1]===31&&
  !p.temperatureApproximate&&!p.temperatureRangeApproximate&&!p.temperatureMinimum&&!p.temperatureMinimumSource;}
function independent(p,now){return p&&(p.temperatureSource&&!owns(p)||!p.temperatureSource&&sourceKeys.some(k=>p[k]!==undefined)||owns(p)&&!usable(p,now));}
export async function collectHagaWater(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!route(f,s)||!Number.isFinite(now))return f;
  const target=s.pools.find(targetPool),prior=fits(previous)?previous.pools.find(targetPool):undefined;
  if(independent(target,now))return f;
  if(independent(prior,now)){
    if(prior.temperatureSource&&!owns(prior)&&Number.isFinite(Date.parse(prior.temperatureSource.checkedAt))&&Date.parse(prior.temperatureSource.checkedAt)<=now&&!target.temperatureSource){
      const updated={...target};for(const k of sourceKeys)if(prior[k]!==undefined)updated[k]=prior[k];
      return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?updated:p)}]};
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
    live=await read(hagaSpa,verifyHagaSpa);
    if(live===true)live=await read(hagaWaterTraining,verifyHagaWaterTraining);
  }
  const source=live===true?{url:hagaWaterTraining,checkedAt:stamp}:
    live===undefined&&old&&now-Date.parse(old.temperatureSource.checkedAt)<14*86400000?old.temperatureSource:undefined;
  const visit=s.visit??{notes:[],links:[]};
  if(!source){
    const updated={...target};if(owns(target)){delete updated.temperature;delete updated.temperatureSource;}
    const notes=visit.notes.filter(n=>n!==note),links=visit.links.filter(l=>!(l.url===link.url&&l.title===link.title));
    if(!owns(target)&&notes.length===visit.notes.length&&links.length===visit.links.length)return f;
    return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?updated:p),visit:{...visit,notes,links}}]};
  }
  const notes=visit.notes.includes(note)?visit.notes:[...visit.notes,note],links=visit.links.some(l=>l.url===link.url)?visit.links:[...visit.links,link];
  return {...f,sections:[{...s,pools:s.pools.map(p=>p===target?{...target,temperature:[31,31],temperatureSource:source}:p),visit:{...visit,notes,links}}]};
}
