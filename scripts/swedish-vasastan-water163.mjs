import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Completed water-treatment supplier project, corroborated by the current
// operator and exact hotel. These are stated basin temperatures, not real-time readings.
const id="vana-spa-vasastan", name="Vana Spa Vasastan";
const source="https://poolwater.se/spa-och-hotell/elite-palace-hotel/";
const owner="https://www.elite.se/vana-spa/stockholm/vana-spa-vasastan/";
const hotel="https://www.elite.se/hotell/stockholm/elite-palace-hotel-stockholm/";
const checkedAt="2027-01-02T15:15:00.000Z",validTo="2027-06-30";
const note="Vattenreningsleverantören Poolwater anger 28 °C för den större inomhuspoolen med grundare och djupare del och 37 °C för hydromassagebadet på Vana Spa i Vasastan. Elite Palace Hotel och spaet beskriver fortfarande båda poolerna. Uppgifterna är dokumenterade bassängtemperaturer, inte aktuella mätningar. Djup och längd är inte angivna.";
const links=[{title:"Poolwater – vattenrening och bassängtemperaturer",url:source},{title:"Vana Spa Vasastan – aktuellt spautbud",url:owner},{title:"Elite Palace Hotel – aktuellt hotellspa",url:hotel}];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function page(html,url,title,heading,proof){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||a.canonical!==url||$("base,meta[http-equiv=refresh i]").length||
 $("h1").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).text())===heading).length!==1||
 $("p").filter((_,e)=>!$(e).closest(hidden).length&&norm($(e).clone().find(hidden).remove().end().text()).includes(proof)).length!==1)throw Error("Changed Vana Spa Vasastan source");
 return a;
}
export function verifyVasastanWater163(a,b,c){
 page(a,source,"Elite Palace Hotel - Poolwater","Elite Palace Hotel","På Vana Spa på Elite Palace Hotel i Stockholm har Poolwater levererat vattenrening till två fina pooler. En större lappool med både en grundare och en djupare del och 28 grader i vattnet. Samt en varmare hydromassagepool på 37 grader, med sköna sittplatser som masserar olika delar av kroppen.");
 const x=page(b,owner,"Vana Spa i Vasastan | Spahotell & Avkoppling | Elite Hotels","Vana Spa i Vasastan","Här kan du koppla av i en elegant miljö med tillgång till pool, jacuzzi, ång- och torrbastu, aromarum och ett 300 kvm stort gym.");
 const y=page(c,hotel,"Elite Palace Hotel, Stockholm | Hotell i Vasastan","Elite Palace Hotel, Stockholm","Vana spa är en fridfull oas med pool, jacuzzi, ång- och torrbastu, aromarum, spa-lounge med öppen spis och hela 300 kvm gym.");
 // A new operator numerical temperature statement requires independent review.
 if(/[0-9]{2}\s*(?:grader|°\s*C)/iu.test(x.text+y.text))throw Error("New numerical operator temperature statement");
 return true;
}
const matches=(f,s)=>f?.id===id&&s?.id===id&&f.name===name&&f.operator==="Vana Spa by Elite Hotels"&&f.municipalityCode==="0180"&&f.sections?.length===1&&s.name===name&&s.website===owner&&s.address==="S:t Eriksgatan 115"&&s.environment==="indoor"&&JSON.stringify(s.location)===JSON.stringify([59.34682,18.03954])&&JSON.stringify(s.pools?.map(p=>[p.name,p.kind]))===JSON.stringify([["Inomhuspool","leisure"],["Hydromassagebad","leisure"]])&&s.pools.every(p=>(p.quantity??1)===1);
const keys=["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureApproximate","temperatureRangeApproximate"];
const value=i=>i===0?28:37;
const owns=(p,i)=>p?.temperatureSource?.url===source&&Object.keys(p.temperatureSource).sort().join("|")==="checkedAt|url"&&Date.parse(p.temperatureSource.checkedAt)>=Date.parse(checkedAt)&&JSON.stringify(p.temperature)===JSON.stringify([value(i),value(i)])&&keys.slice(2).every(k=>p[k]===undefined);
const independent=(p,i)=>p&&keys.some(k=>p[k]!==undefined)&&!owns(p,i);
export function vasastanWaterRoute163(f,s,today){return matches(f,s)&&today>=checkedAt.slice(0,10)&&today<=validTo?source:undefined}
export async function refreshVasastanWater163(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!matches(f,s))return false;
 const p=previous?.get(s.id),old=matches(f,p)?p:undefined;
 const remove=()=>{let changed=false;for(const [i,p] of s.pools.entries())if(owns(p,i)){delete p.temperature;delete p.temperatureSource;changed=true;}if(changed&&s.visit){s.visit.notes=s.visit.notes.filter(x=>x!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>k.title===l.title&&k.url===l.url));}return changed;};
 if(today>validTo)return remove();
 if([s,old].some(x=>x?.pools?.some((p,i)=>independent(p,i)||owns(p,i)&&Date.parse(p.temperatureSource.checkedAt)>now)))return false;
 const at=[s,old].filter(x=>x?.pools?.every(owns)).map(x=>x.pools.map(p=>p.temperatureSource.checkedAt).sort()[0]).sort().at(-1);
 let verified=at;
 if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(source,async()=>{const [a,b,c]=await Promise.all([fetchOfficial(source),fetchOfficial(owner),fetchOfficial(hotel)]);try{return verifyVasastanWater163(a,b,c);}catch{mismatch=true;throw Error("Changed Vana Spa Vasastan water or inventory");}});
   if(mismatch)return remove();
   if(result===true)verified=stamp;else if(!at||now-Date.parse(at)>14*86400000)return remove();
 }
 for(const [i,p] of s.pools.entries()){p.temperature=[value(i),value(i)];p.temperatureSource={url:source,checkedAt:verified};}
 const visit=s.visit??={notes:[],links:[]};if(!visit.notes.includes(note))visit.notes.push(note);
 for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links.push({...l});
 return true;
}
export const vasastanWaterReceipt163={source,owner,hotel,checkedAt,validTo,note};
