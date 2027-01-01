import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="soderkopings-friluftsbad",site="https://www.soderkoping.se/friluftsbadet";
const url="https://www.soderkoping.se/turism/barnens-soderkoping/badplatser/",season="https://www.soderkoping.se/kultur-fritid/natur-friluftsliv/bad/friluftsbadet/";
const familyNote="Vid Friluftsbadet finns en lekpark med gungor, rutschkana och sandlåda, beachvolleyplan och grönytor. Kommunen beskriver dessa som en del av sommarbadets område.";
const seasonNote="Kommunens säsongsbesked den 4 september 2026 anger planerad återkomst i maj 2027. Exakt öppningsdatum är inte bekräftat.";
const links=[{title:"Söderköpings kommun – Friluftsbadets familjeområde",url},{title:"Söderköpings kommun – säsongsbesked",url:season}];
function fits(s){return s?.id===id&&s.name==="Söderköpings friluftsbad"&&s.website===site&&s.address==="Storängsparken 2"&&s.environment==="outdoor";}
function identity(f,s){return f?.id===id&&f.name==="Söderköpings friluftsbad"&&f.operator==="Söderköpings kommun"&&f.municipalityCode==="0582"&&f.sections.length===1&&fits(s);}
export function verifySoderkopingFamily(html){
 const a=nordicPageFingerprint(html,url);
 if(a.canonical&&a.canonical!==url||a.title!=="Badplatser - Söderköpings kommun"||!a.headings.includes("Badplatser"))return false;
 const start=a.text.indexOf("Friluftsbadet Uppvärmda utomhusbassänger i centrala Söderköping"),end=a.text.indexOf("Klarsjön",start+1);
 if(start<0||end<=start)return false;
 const block=a.text.slice(start,end);
 return block.includes("50-metersbassäng, svalka dig i någon av de två mindre bassängerna där en av dem är anpassad för simskolan eller lek med barnen i den runda barnpoolen.")&&block.includes("lekpark med rutschkana, gungor, sandlåda med ett piratskepp och en beachvolleyplan samt stora grönytor.")&&!/lekpark(?:en)? (?:är|har) (?:stäng|avstäng|tagits bort)/iu.test(block);
}
export function verifySoderkopingSeason(html){
 const a=nordicPageFingerprint(html,season);
 return (!a.canonical||a.canonical===season)&&a.title==="Friluftsbadet - Söderköpings kommun"&&a.headings.includes("Friluftsbadet")&&a.text.includes("Friluftsbadet är stängt för säsongen. Välkomna åter i maj 2027!")&&a.text.includes("Sidan granskad 2026-09-04");
}
function owned(s,now){const a=fits(s)?s.sources?.visit:undefined,t=Date.parse(a?.checkedAt);return a?.url===url&&s.visit?.notes.includes(familyNote)&&Number.isFinite(t)&&t<=now?a:undefined;}
export async function collectSoderkopingVisitor(f,previous,stamp,fetchOfficial,trySource){
 const s=f.sections?.[0],now=Date.parse(stamp);
 if(!identity(f,s)||!Number.isFinite(now))return f;
 const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
 const recent=prior&&now-Date.parse(prior.checkedAt)<23*3600000;
 const priorSeason=[s,previous].filter(x=>fits(x)&&x.visit?.notes.includes(seasonNote)&&owned(x,now)).length>0;
 let family,seasonLive;
 if(!recent){
  family=await trySource(url,async()=>{const html=await fetchOfficial(url);try{return verifySoderkopingFamily(html)}catch{return false;}});
  if(now<Date.UTC(2027,4,1))seasonLive=await trySource(season,async()=>{const html=await fetchOfficial(season);try{return verifySoderkopingSeason(html)}catch{return false;}});
 }
 const value=family===true?{url,checkedAt:stamp}:family===undefined&&prior&&now-Date.parse(prior.checkedAt)<7*86400000?prior:undefined;
 const hasSeason=now<Date.UTC(2027,4,1)&&(seasonLive===true||seasonLive===undefined&&priorSeason&&value);
 const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>n!==familyNote&&n!==seasonNote),vlinks=v.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
 if(value){notes.push(familyNote);if(!vlinks.some(l=>l.url===url))vlinks.push(links[0]);}
 if(hasSeason){notes.push(seasonNote);if(!vlinks.some(l=>l.url===season))vlinks.push(links[1]);}
 const sources={...s.sources};
 if(value&&(!sources.visit||sources.visit.url===url))sources.visit=value;
 else if(!value&&sources.visit?.url===url)delete sources.visit;
 if(!value&&!hasSeason&&!v.notes.includes(familyNote)&&!v.notes.includes(seasonNote))return f;
 return {...f,sections:[{...s,visit:{...v,notes,links:vlinks},sources}]};
}
