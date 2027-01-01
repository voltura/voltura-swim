import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="vana-spa-saltsjoqvarn",name="Vana Spa Saltsjöqvarn",site="https://www.elite.se/vana-spa/stockholm/vana-spa-saltsjoqvarn/";
export const marinaAccessDeclaration="https://www.avropa.se/HotelConferenceAgreementPage/ShowAccessibility/1073882/false/";
export const marinaAccessContract="https://www.avropa.se/ramavtal/ramavtalsomraden/rese--och-motestjanster/hotelltjanster/stockholms-lan/nacka/nacka-zon-1---behovskategori-4/";
const url=marinaAccessDeclaration,regional=marinaAccessContract,hotel="Elite Hotel Marina Tower";
const note="Elite Hotel Marina Tower, som rymmer Vana Spa Saltsjöqvarn, har i sitt gällande statliga hotellavtal bekräftat tillgänglig väg från parkeringen till huvudentrén, automatisk entrédörr, passage med rullstol i allmänna hotellutrymmen och hiss med minst 90 cm dörrbredd. Uppgifterna avser hotellets byggnad och entré; tillgänglig väg till spaet, hissens aktuella drift, omklädningsrum och bassängernas vatteninträde är inte verifierade. Kontakta spaet inför besök.";
const links=[{title:"Avropa – hotellets tillgänglighetsdeklaration",url},{title:"Avropa – gällande hotellavtal i Nacka",url:regional}];
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Saltsjöqvarns kaj 25"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator==="Vana Spa by Elite Hotels"&&f.municipalityCode==="0182"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:hissen är|spaet är) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion)|saknar hiss/iu;
const normalize=s=>String(s??"").replace(/\s+/gu," ").trim();
const rows=[
 "att det finns gångväg från parkering fram till huvudentré som är framkomlig för person som använder rullstol eller rullator?",
 "att dörröppningen till hissen är minst 90 cm bred och hissknappar och knappanel sitter högst 120 cm från hissgolvet. Storleken på hissen är minst 1,1 x 1,4 m och utrymmet framför hissen är minst 1,5 x 1,5 m?",
 "att entrédörren är försedd med automatisk dörröppnare?",
 "att person som använder rullstol kan själv ta sig från entrédörren till allmänna utrymmen (inklusive entré/receptionsområde, lokal där frukost serveras, korridorer, kapprum, toaletter etc.)?"
];
export function verifyMarinaDeclaration(html){
  const $=load(html);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  if($("h1").length!==1||normalize($("h1").text())!==hotel||!normalize($("body").text()).includes("Ramavtalsleverantören har i sitt anbud, genom att svara JA eller NEJ på ställda tilldelningskriterier avseende Tillgänglighet bekräftat"))return false;
  return rows.every(label=>{
    const row=$("div").filter((_,e)=>$(e).children().length===0&&normalize($(e).text())===label);
    return row.length===1&&row.parent().children().length===2&&normalize(row.next().text())==="Ja";
  });
}
export function verifyMarinaContract(html){
  const a=nordicPageFingerprint(html,regional);
  if(a.canonical&&a.canonical!==regional||a.title!=="Stockholms län - Nacka - Zon 1 - Avropa.se"||a.headings.length!==1||a.headings[0]!=="Stockholms län - Nacka - Zon 1 Behovskategori 4"||
    !a.text.includes("Avtalsperiod 2026-07-01 - 2030-06-30")||!a.text.includes("Elite Hotel Marina Tower Avtal: 23.3-15031-2024-139 Saltsjöqvarns Kaj 25 131 71 Nacka"))return false;
  const $=load(html);
  $("script,style,noscript,template").remove();
  const link=$("a[href='/HotelConferenceAgreementPage/ShowAccessibility/1073882/false/']");
  if(link.length!==1)return false;
  // This public print link belongs to the exact Marina Tower accessibility tab, not another supplier.
  return link.parents().toArray().some(e=>{
    const t=normalize($(e).text());
    return t.startsWith("Tillgänglighet Elite Hotel Marina Tower Visa utskriftsvänlig version");
  });
}
export function verifyMarinaSpa(html){
  const a=nordicPageFingerprint(html,site);
  return a.canonical===site&&a.title==="Vana Spa i Saltsjöqvarn | Spahotell i Nacka | Elite Hotels"&&a.headings.length===1&&a.headings[0]===name&&a.text.includes("I hotellet hittar du VANA Spa Saltsjöqvarn i Nacka.")&&a.text.includes("Elite Hotel Marina Tower ligger vackert precis på kajkanten")&&a.text.includes("Spaentré – 2,5 timmars avkoppling med tillgång till")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectMarinaBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const active=now>=Date.parse("2026-07-01T00:00:00Z")&&now<Date.parse("2030-07-01T00:00:00Z");
  const recent=active&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000;
  let live=active?undefined:false;
  if(active&&!recent){
    for(const [u,verify] of [[regional,verifyMarinaContract],[url,verifyMarinaDeclaration],[site,verifyMarinaSpa]]){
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
