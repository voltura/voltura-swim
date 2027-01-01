import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="hotell-ostersund-cloud-spa",site="https://www.hotellostersund.se/spa",name="Cloud Spa – Hotell Östersund";
const url="https://visitostersund.se/hotell-ostersund/";
const note="Visit Östersund uppger att Hotell Östersunds byggnad är tillgänglig med rullstol, utan trösklar, med anpassad parkering och hiss. Restaurangen har ramp och anpassad toalett. Cloud Spa ligger på hotellets tak. Uppgifterna avser hotellets byggnad och restaurang; tillgänglig väg till spaet, hissens aktuella drift, omklädningsrum och bassängernas vatteninträde är inte verifierade. Kontakta spaet inför besök.";
const links=[{title:"Visit Östersund – hotellets tillgänglighet",url},{title:"Hotell Östersund – Cloud Spa på taket",url:site}];
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Kyrkgatan 70"&&s.environment==="mixed";}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator==="Hotell Östersund"&&f.municipalityCode==="2380"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:hissen är|spaet är) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion)|saknar hiss/iu;
export function verifyCloudBuildingDeclaration(html){
  const a=nordicPageFingerprint(html,url);
  return a.canonical===url&&a.title==="Hotell Östersund | Visit Östersund"&&a.headings.length===1&&a.headings[0]==="Hotell Östersund"&&a.text.includes("Vårt nytillskott Cloud spa är något du inte får missa vid ett besök hos oss.")&&a.text.includes("Tillgänglighet: Tillgängligt med rullstol Framkomligt för synskadade Hörselslinga Finns några större rum Inga trösklar på hela hotellet Anpassad parkeringsplats Restaurangen har ramp Restaurang har anpassad toalett Hiss")&&a.text.includes("Kontakt: Kyrkgatan 70, Östersund")&&!unavailable.test(a.text);
}
export function verifyCloudBuildingPool(html){
  const a=nordicPageFingerprint(html,site);
  return a.canonical===site&&a.title==="Spa i Östersund – Cloud Spa på taket | Hotell Östersund"&&a.headings.length===1&&a.headings[0]==="Cloud Spa"&&a.text.includes("På toppen av taket med vyerna av Östersund och vackra Storsjön ligger Cloud Spa.")&&a.text.includes("Boka dagspa")&&a.text.includes("Dagspa & öppettider")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectCloudBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifyCloudBuildingDeclaration],[site,verifyCloudBuildingPool]]){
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
