import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="hogbo-brukshotell-spa",site="https://www.hogbobrukshotell.se/spa",name="Högbo Brukshotell & Spa";
const url="https://www.hogbobrukshotell.se/specifika-onskemal",regional="https://www.hogbobrukshotell.se/rum",day="https://www.hogbobrukshotell.se/paket/spaentre";
const note="Högbo uppger att huvudbyggnaden, som även rymmer spaet, har trappfri väg till entréplan och restaurang, inga höga trösklar på entréplan, anpassad toalett där och hiss till övriga plan. Uppgifterna avser huvudbyggnadens entréplan och hiss; tillgänglig väg in i spaet, hissens aktuella drift, omklädningsrum och bassängernas vatteninträde är inte verifierade. Kontakta spaet inför besök.";
const links=[{title:"Högbo – huvudbyggnadens tillgänglighet",url},{title:"Högbo – spa i huvudbyggnaden",url:regional}];
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Hans Hiertas väg 5"&&s.environment==="mixed";}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator===name&&f.municipalityCode==="2181"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:hissen är|spaet är) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion)|saknar hiss/iu;
export function verifyHogboBuilding(html){
  const a=nordicPageFingerprint(html,url);
  return a.canonical===url&&a.title==="Funktionsanpassade hotellrum | Högbo Brukshotell & Spa"&&a.headings.length===1&&a.headings[0]==="Här är alla välkomna"&&a.text.includes("Huvudbyggnaden på hotellet är tillgänglighetsanpassat. Vi har inga trappor till entréplan eller restaurangen och det finns hiss till övriga plan. På entréplan finns inga höga trösklar och det finns även en tillgänglighetsanpassad toalett.")&&!unavailable.test(a.text);
}
export function verifyHogboBuildingIdentity(html){
  const a=nordicPageFingerprint(html,regional);
  return a.canonical===regional&&a.title==="Hotellrum på Högbo Brukshotell & Spa | Se våra rum"&&a.headings.length===1&&a.headings[0]==="Våra rum"&&a.text.includes("Rummen ligger dessutom intill huvudbyggnaden där du hittar vårt spa, restaurangen, baren och frukosten.")&&!unavailable.test(a.text);
}
export function verifyHogboPool(html){
  const a=nordicPageFingerprint(html,day);
  return a.canonical===day&&a.title==="Spaentré Sandviken | Boka ditt spapaket i Sandviken nära Stockholm"&&a.headings.length===1&&a.headings[0]==="Boka spaentré"&&a.text.includes("Boka en spaupplevelse som en lyxig dagaktivitet eller till kvällens sköna lugn.")&&a.text.includes("pärlande utomhuspooler")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectHogboBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifyHogboBuilding],[regional,verifyHogboBuildingIdentity],[day,verifyHogboPool]]){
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
