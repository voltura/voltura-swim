import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="nasakers-badhus",site="https://www.solleftea.se/uppleva--gora/fritid/bad#h-Nasakersbadhus";
const url="https://www.gosolleftea.se/Kommun--politik/medborgarkontor",canonical="https://www.solleftea.se/Kommun--politik/medborgarkontor";
const gymNote="Kraftkällarn, ÅSK Gym, finns i samma hus som Näsåkers badhus på Storgatan 4. Det är en separat föreningsverksamhet. Kontrollera tillträde, träningskort och öppettider hos föreningen; badbiljetten ger inte bekräftad gymtillgång.";
const visitorNote="Kommunen anger 15-årsgräns för måndagens kvällssim på Näsåkers badhus. Sista insläpp är en timme före badhusets stängning; kassan och simhallen stänger 30 minuter före badhuset.";
const link={title:"Sollefteå kommun – Näsåkers badhus och övriga verksamheter",url};
function fits(s){return s?.id===id&&s.name==="Näsåkers badhus"&&s.website===site&&s.address==="Storgatan 4"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Näsåkers badhus"&&f.operator==="Sollefteå kommun"&&f.municipalityCode==="2283"&&f.sections.length===1&&fits(s);}
export function verifyNasakerGymVisitor(html){
  const a=nordicPageFingerprint(html,url);
  if(a.canonical!==canonical||a.title!=="Medborgarkontor - Sollefteå kommun"||!a.headings.includes("Medborgarkontor"))return {gym:false,visitor:false};
  const start=a.text.indexOf("Näsåker Medborgarkontor Vi finns på Storgatan 4.");
  const end=a.text.indexOf("Ramsele Medborgarkontor Vi finns på Läkarvägen 2",start+1);
  if(start<0||end<=start||a.text.indexOf("Näsåker Medborgarkontor Vi finns på Storgatan 4.",start+1)!==-1)return {gym:false,visitor:false};
  const block=a.text.slice(start,end);
  if(!block.includes("Badhuset Ordinarie öppettider:"))return {gym:false,visitor:false};
  return {
    gym:block.includes("Övriga verksamheter i huset: Infopoint Destination Höga Kusten Kraftkällarn, ÅSK Gym")&&!/gym(?:met)? (?:är|har) stäng|gym(?:met)? är endast|gym(?:met)? enbart för/i.test(block),
    visitor:["Måndag Kvällssim 17.30-20. Åldersgräns från 15 år.","Kassan och simhallen stänger 30 minuter innan stängning.","Sista insläpp 1 timma före stängning."].every(p=>block.includes(p)),
  };
}
function priorGym(s,now){const a=fits(s)?s.amenities?.gym:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independentGym(s){const a=fits(s)?s.amenities?.gym:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
function priorVisitor(s,now){const a=fits(s)?s.sources?.visit:undefined,t=Date.parse(a?.checkedAt);return a?.url===url&&s.visit?.notes.includes(visitorNote)&&Number.isFinite(t)&&t<=now?a:undefined;}
const newest=values=>values.filter(Boolean).sort((a,b)=>Date.parse(b.source?.checkedAt??b.checkedAt)-Date.parse(a.source?.checkedAt??a.checkedAt))[0];
export async function collectNasakerGymVisitor(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now))return f;
  const g=independentGym(s)??independentGym(previous),pg=newest([priorGym(s,now),priorGym(previous,now)]),pv=newest([priorVisitor(s,now),priorVisitor(previous,now)]);
  const ageG=now-Date.parse(pg?.source.checkedAt),ageV=now-Date.parse(pv?.checkedAt);
  let live;
  if((!g&&!(ageG>=0&&ageG<23*3600000))||!(ageV>=0&&ageV<23*3600000)){
    live=await trySource(url,async()=>{const html=await fetchOfficial(url);try{return verifyNasakerGymVisitor(html)}catch{return {gym:false,visitor:false};}});
  }
  const gym=g??(live?.gym===true?{available:true,source:{url,checkedAt:stamp},guidance:gymNote}:live===undefined&&pg&&ageG>=0&&ageG<7*86400000?pg:undefined);
  const visitor=live?.visitor===true?{url,checkedAt:stamp}:live===undefined&&pv&&ageV>=0&&ageV<7*86400000?pv:undefined;
  const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>n!==gymNote&&n!==visitorNote),links=v.links.filter(l=>!(l.url===url&&l.title===link.title));
  if(gym?.source?.url===url)notes.push(gymNote);
  if(visitor)notes.push(visitorNote);
  if((gym?.source?.url===url||visitor)&&!links.some(l=>l.url===url))links.push(link);
  const sources={...s.sources};
  if(visitor&&(!sources.visit||sources.visit.url===url))sources.visit=visitor;
  else if(!visitor&&sources.visit?.url===url)delete sources.visit;
  if(!gym&&!visitor&&!priorGym(s,now)&&!v.notes.includes(gymNote)&&!v.notes.includes(visitorNote))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,gym:gym??{available:null}},visit:{...v,notes,links},sources}]};
}
