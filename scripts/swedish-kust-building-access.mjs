import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="kust-hotell-spa",name="KUST Hotell & Spa",site="https://www.hotellkust.se/spa/";
export const kustAccessDeclaration="https://www.avropa.se/HotelConferenceAgreementPage/ShowAccessibility/1073898/false/";
export const kustAccessContract="https://www.avropa.se/ramavtal/ramavtalsomraden/rese--och-motestjanster/hotelltjanster/norrbottens-lan/pitea2/pitea---behovskategori-4/";
export const kustAccessFacilities="https://www.hotellkust.se/om-kust/faciliteter/";
export const kustAccessDay="https://www.hotellkust.se/spa/oppettider/";
const url=kustAccessDeclaration,regional=kustAccessContract,facilities=kustAccessFacilities,day=kustAccessDay;
const note="KUST Hotell & Spa har i sitt gällande statliga hotellavtal bekräftat tillgänglig väg från parkeringen till huvudentrén, automatisk entrédörr, passage med rullstol i allmänna hotellutrymmen och hiss med minst 90 cm dörrbredd. Spaet ligger på våning åtta i hotellet. Uppgifterna avser hotellets byggnad och entré; tillgänglig väg till spaet, hissens aktuella drift, omklädningsrum och bassängernas vatteninträde är inte verifierade. Kontakta spaet inför besök.";
const links=[{title:"Avropa – hotellets tillgänglighetsdeklaration",url},{title:"Avropa – gällande hotellavtal i Piteå",url:regional}];
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Hamngatan 60"&&s.environment==="outdoor";}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator===name&&f.municipalityCode==="2581"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:hissen är|spaet är) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion)|saknar hiss/iu;
const normalize=s=>String(s??"").replace(/\s+/gu," ").trim();
const rows=[
 "att det finns gångväg från parkering fram till huvudentré som är framkomlig för person som använder rullstol eller rullator?",
 "att dörröppningen till hissen är minst 90 cm bred och hissknappar och knappanel sitter högst 120 cm från hissgolvet. Storleken på hissen är minst 1,1 x 1,4 m och utrymmet framför hissen är minst 1,5 x 1,5 m?",
 "att entrédörren är försedd med automatisk dörröppnare?",
 "att person som använder rullstol kan själv ta sig från entrédörren till allmänna utrymmen (inklusive entré/receptionsområde, lokal där frukost serveras, korridorer, kapprum, toaletter etc.)?"
];
export function verifyKustDeclaration(html){
  const $=load(html);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  if($("h1").length!==1||normalize($("h1").text())!==name||!normalize($("body").text()).includes("Ramavtalsleverantören har i sitt anbud, genom att svara JA eller NEJ på ställda tilldelningskriterier avseende Tillgänglighet bekräftat"))return false;
  return rows.every(label=>{
    const row=$("div").filter((_,e)=>$(e).children().length===0&&normalize($(e).text())===label);
    return row.length===1&&row.parent().children().length===2&&normalize(row.next().text())==="Ja";
  });
}
export function verifyKustContract(html){
  const a=nordicPageFingerprint(html,regional);
  if(a.canonical&&a.canonical!==regional||a.title!=="Norrbottens län - Piteå - Avropa.se"||a.headings.length!==1||a.headings[0]!=="Norrbottens län - Piteå Behovskategori 4"||
    !a.text.includes("Avtalsperiod 2026-07-01 - 2030-06-30")||!a.text.includes("KUST Hotell & Spa Avtal: 23.3-15031-2024-154 Hamngatan 60 941 32 Piteå"))return false;
  const $=load(html);
  $("script,style,noscript,template").remove();
  const link=$("a[href='/HotelConferenceAgreementPage/ShowAccessibility/1073898/false/']");
  if(link.length!==1)return false;
  // This public print link belongs to the exact KUST accessibility tab, not another supplier.
  return link.parents().toArray().some(e=>{
    const t=normalize($(e).text());
    return t.startsWith("Tillgänglighet KUST Hotell & Spa")&&!t.includes("Pite Havsbad");
  });
}
export function verifyKustBuilding(html){
  const a=nordicPageFingerprint(html,facilities);
  return a.canonical===facilities&&a.title==="Faciliteter | KUST Hotell & Spa"&&a.headings.length===1&&a.headings[0]==="Faciliteter"&&
    a.text.includes("På åttonde våningen hittar du vårt 500 kvadratmeter stora spa.")&&a.text.includes("Hamngatan, precis utanför hotellets huvudentré.")&&!unavailable.test(a.text);
}
export function verifyKustSpa(html){
  const a=nordicPageFingerprint(html,site);
  return a.canonical===site&&a.title==="Vårt spa | KUST Hotell & Spa"&&a.headings.length===1&&a.headings[0]==="SPA"&&a.text.includes("På åttonde våningen hittar du vårt spa.")&&a.text.includes("relaxpooler ute på spaterrassen")&&!unavailable.test(a.text);
}
export function verifyKustDay(html){
  const a=nordicPageFingerprint(html,day);
  return a.canonical===day&&a.title==="Öppettider &amp; priser | Kust Hotell"&&a.headings.length===1&&a.headings[0]==="Öppettider & priser"&&a.text.includes("Boka online under dagspa/kvällsspa")&&a.text.includes("Vi tillämpar drop-in i mån av plats.")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectKustBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const active=now>=Date.parse("2026-07-01T00:00:00Z")&&now<Date.parse("2030-07-01T00:00:00Z");
  const recent=active&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000;
  let live=active?undefined:false;
  if(active&&!recent){
    for(const [u,verify] of [[regional,verifyKustContract],[url,verifyKustDeclaration],[facilities,verifyKustBuilding],[site,verifyKustSpa],[day,verifyKustDay]]){
      live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verify(html)}catch{return false;}});
      if(live!==true)break;
    }
  }
  const value=live===true?{available:true,source:{url,checkedAt:stamp},guidance:note}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<14*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,accessible:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
