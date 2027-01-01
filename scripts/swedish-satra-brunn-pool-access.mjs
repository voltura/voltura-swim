import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const id="satra-brunn-spa",name="Sätra Brunn",site="https://satrabrunn.se/spa/oppettider-i-badhuset/",spa="https://satrabrunn.se/spa/";
const measure="https://satrabrunn.se/cykelpaket/",access="https://satrabrunn.se/att-gora/guidade-visningar/";
const museum="https://brunnsmuseet.substack.com/p/nyhetsbrev-62",transfer="https://brunnsmuseet.substack.com/p/nyhetsbrev-82";
const geometryNote="Sätra Brunns publicerade beskrivning av den befintliga varmbassängen (2019) anger längden 15 meter. Brunnsmuseet dokumenterar att den 1994 invigda simbassängen fortfarande används 2024; operatören bekräftar samma stora varmbassäng och separat bubbelpool 2026. Längden är ett tidigare publicerat fysiskt mått, inte en ny mätning; bredd och djup är inte verifierade.";
const accessNote="Sätra Brunn anger att man kan ta sig runt i badhuset med rullstol eller rullator. Tillgängligheten är begränsad i områdets äldre hus. Det är inte bekräftat hur man kan komma ned i bassängen eller vilken förflyttningshjälp som finns; kontakta operatören inför besöket.";
const geometryLinks=[{title:"Sätra Brunns bassängbeskrivning (2019)",url:measure},{title:"Brunnsmuseet – kontinuitet för badhuset (2024)",url:museum},{title:"Brunnsmuseet – verksamhetens fortsättning (2026)",url:transfer}];
const accessLinks=[{title:"Sätra Brunns information om framkomlighet i badhuset",url:access}];
const normal=x=>x.replace(/\s+/gu," ").trim();
const hidden="template,noscript,script,style,[hidden],[inert],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]";
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Sätra Brunn"&&s.environment==="indoor"&&s.pools?.length===1&&s.pools[0].name==="Varmbassängen"&&s.pools[0].kind==="leisure"&&(s.pools[0].quantity??1)===1;}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator===name&&f.municipalityCode==="1981"&&f.sections.length===1&&fits(s);}
export function satraBrunnRoutes(f,s){return identity(f,s)?{measurement:measure,accessible:access}:undefined;}
function fingerprint(html,url,title,heading,parts){
  const a=nordicPageFingerprint(html,url);
  return a.canonical===url&&a.title===title&&a.headings.includes(heading)&&parts.every(p=>a.text.includes(p));
}
export function verifySatraPublicBath(html){
  return fingerprint(html,site,"Öppettider i badhuset - Sätra Brunn","Öppettider i badhuset",["Priser och öppettider nedan gäller för dig som vill ta ett dopp i poolen eller träna ett pass på gymmet, utan att vara hotellgäst eller bokat Spa över dagen.","Allmänbad i Pool & Bubbelpool","Entré gäller för pool, bubbelpool, dusch & bastu."]);
}
export function verifySatraCurrentSpa(html){
  return fingerprint(html,spa,"Spa | Sätra Brunn Sköna spabehandlingar och varma bad","Sätra Brunn Spa",["Stor pool med 34 grader varmt vatten, bubbelpool och bastu","Vår spaavdelning 34 gradig pool Bubbelpool"]);
}
export function verifySatraMeasurement(html){
  return fingerprint(html,measure,"Cykelpaket - Sätra Brunn","Cykelpaket",["Dag 2 fortsätter färden till oss på Sätra Brunn","Här kan man bada i vår 15 meter långa varma bassäng som håller 34 grader eller ta ett dopp i bubbelpoolen.","Sist ändrad: måndag 24 juni, 2019 Publicerad av: Sätra Brunn"]);
}
export function verifySatraAccess(html){
  return fingerprint(html,access,"Guidade visningar - Sätra Brunn","Guidade visningar",["Tillgängligheten för rörelsehindrade är mycket begränsad i våra 1700-tals hus, men på området i övrigt samt i vår matsal och badhus går det bra att ta sig runt med rullstol/rullator."]);
}
function museumPage(html,url,title,heading){
  const $=load(html);$(hidden).remove();
  return normal($("title").text())===title&&$("link[rel=canonical]").length===1&&$("link[rel=canonical]").attr("href")===url&&$("h1").toArray().some(x=>normal($(x).text())===heading)?normal($("body").text()):undefined;
}
export function verifySatraMuseumContinuity(html){
  const t=museumPage(html,museum,"30 år med friskvårdshuset på Sätra Brunn (#62)","30 år med friskvårdshuset på Sätra Brunn (#62)");
  return !!t&&t.includes("1994 invigdes det länge efterlängtade friskvårdshuset, även omnämnt som det nya badhuset, på Sätra Brunn.")&&t.includes("Den nya simbassängen med 34-gradigt vatten och anpassning för rörelsehindrade")&&t.includes("Idag är simbassängen fortsatt en stor tillgång för spagästerna");
}
export function verifySatraOwnershipContinuity(html){
  const t=museumPage(html,transfer,"Sätra Brunn har fått ny ägare (#82) - by Gustav Fröjdlund","Sätra Brunn har fått ny ägare (#82)");
  return !!t&&t.includes("Sätra Brunn Hälsobrunn Resort AB (556805-1022) har sålts via aktieöverlåtelse")&&t.includes("Tillträdet skedde den 21 maj 2026.")&&t.includes("verksamheten kommer att fortsätta utan några omedelbara förändringar.");
}
function geoOwned(s,now){const m=fits(s)?s.sources?.poolMeasurements:undefined,t=Date.parse(m?.checkedAt);return m?.url===measure&&s.pools[0].length===15&&s.pools[0].width===undefined&&s.pools[0].swimLength===undefined&&Number.isFinite(t)&&t<=now?s:undefined;}
function geoIndependent(s){return fits(s)&&(s.sources?.poolMeasurements&&s.sources.poolMeasurements.url!==measure||!s.sources?.poolMeasurements&&(s.pools[0].length!==undefined||s.pools[0].width!==undefined||s.pools[0].swimLength!==undefined));}
function accessIndependent(s){const a=fits(s)?s.amenities?.accessible:undefined;return a?.source?.url&&a.source.url!==access&&Number.isFinite(Date.parse(a.source.checkedAt));}
function accessOwned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source.url===access&&Number.isFinite(t)&&t<=now?a:undefined;}
function updateVisit(s,note,links,keep){const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>n!==note),vlinks=v.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));if(keep){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}return {...v,notes,links:vlinks};}
export async function collectSatraBrunnPoolAccess(f,previous,stamp,fetchOfficial,trySource){
  let s=f.sections?.[0];const now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now))return f;
  let changed=false,ownerRead=false,owner;
  const read=async(url,fn)=>{try{return await trySource(url,async()=>{const h=await fetchOfficial(url);try{return fn(h);}catch{return false;}});}catch{return undefined;}};
  async function current(){if(!ownerRead){ownerRead=true;owner=await read(site,verifySatraPublicBath);if(owner===true)owner=await read(spa,verifySatraCurrentSpa);}return owner;}
  if(!geoIndependent(s)&&geoIndependent(previous)&&!geoOwned(s,now)){
    const old=previous.pools[0],p={...s.pools[0]},sources={...s.sources};
    for(const k of ["length","width","swimLength"])if(old[k]!==undefined)p[k]=old[k];
    if(previous.sources?.poolMeasurements)sources.poolMeasurements=previous.sources.poolMeasurements;
    s={...s,pools:[p],sources};changed=true;
  }
  if(!geoIndependent(s)&&!geoIndependent(previous)){
    const prior=[geoOwned(s,now),geoOwned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.sources.poolMeasurements.checkedAt)-Date.parse(a.sources.poolMeasurements.checkedAt))[0];
    const recent=prior&&now-Date.parse(prior.sources.poolMeasurements.checkedAt)<7*86400000;
    let live;
    if(!recent){
      live=await current();
      // Earlier direct measurement is static and is published with its 2019
      // date. Check contemporaneous museum continuity and the 2026 ownership
      // transition once, then recheck the current operator's identity weekly.
      if(live===true&&!prior)live=await read(measure,verifySatraMeasurement);
      if(live===true&&!prior)live=await read(museum,verifySatraMuseumContinuity);
      if(live===true&&!prior)live=await read(transfer,verifySatraOwnershipContinuity);
    }
    const source=live===true?{url:measure,checkedAt:stamp}:live===undefined&&prior?prior.sources.poolMeasurements:undefined;
    if(source){s={...s,pools:[{...s.pools[0],length:15}],sources:{...s.sources,poolMeasurements:source},visit:updateVisit(s,geometryNote,geometryLinks,true)};changed=true;}
    else if(geoOwned(s,now)){const p={...s.pools[0]},sources={...s.sources};delete p.length;delete sources.poolMeasurements;s={...s,pools:[p],sources,visit:updateVisit(s,geometryNote,geometryLinks,false)};changed=true;}
  }
  if(!accessIndependent(s)){
    if(accessIndependent(previous)){s={...s,amenities:{...s.amenities,accessible:previous.amenities.accessible}};changed=true;}
    else {
      const prior=[accessOwned(s,now),accessOwned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
      const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
      let live;
      if(!recent){live=await current();if(live===true)live=await read(access,verifySatraAccess);}
      const value=live===true?{available:true,source:{url:access,checkedAt:stamp},guidance:accessNote}:
        live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
      if(value||prior||s.visit?.notes.includes(accessNote)){s={...s,amenities:{...s.amenities,accessible:value??{available:null}},visit:updateVisit(s,accessNote,accessLinks,!!value)};changed=true;}
    }
  }
  return changed?{...f,sections:[s]}:f;
}
