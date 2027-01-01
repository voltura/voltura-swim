import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="elisefarm-spa",name="Elisefarm Spa",site="https://elisefarm.se/dagspa/";
const source="https://www.countrysidehotels.se/handikappanpassade-hotell/";
const member="https://www.countrysidehotels.se/hotell/elisefarm/";
const reception="https://elisefarm.se/greenfee/";
const validTo="2027-06-30";
export const elisefarmAccessPages=[
 {url:source,title:"Tillgänglighetsanpassade hotell & rum | Countryside Hotels",h1:"Tillgänglighetsanpassade hotell och rum i Sverige",evidence:[]},
 {url:reception,title:"Greenfee på Elisefarm - Spela golf på en av Skånes bästa Golfbanor",h1:"Greenfee",evidence:[
  "Vi har en gemensam reception för samtliga av våra tjänster, såsom golf, spa, restaurang, hotell, konferens och aktiviteter.",
  "receptionen, som ligger i den västra flygeln, till höger om herrgården.",
  "Vår restaurang, Orangeriet, är belägen i samma byggnad som receptionen, i den västra flygeln."]},
 {url:site,title:"Dagspa på Elisefarm - Avkoppling i Herrgårdsmiljö mitt i Skåne",h1:"Dagspa",evidence:[
  "Vill du njuta av en avkopplande stund utan att övernatta på hotellet? Då är dagspa perfekta valet för dig!"]},
 {url:member,title:"Elisefarm - Spahotell i Skåne | Countryside Hotels",h1:"Elisefarm",evidence:[
  "Tillgängligheten i spa är mer begränsad, och baden har räcke för i- och urstigning. Kontakta oss före bokning"]}
];
export const elisefarmCardEvidence=[
 "Trappfri väg till rummen och hiss från receptionen. Restaurang och sällskapsrum kan nås med rullstol.",
 "Reserverad tillgänglighetsparkering finns nära entrén."
];
const guidance="Hotellets hotellnätverk anger tillgänglighetsparkering nära entrén, hiss från receptionen och rullstolsframkomlig restaurang och sällskapsrum. Elisefarm anger att spaet använder samma gemensamma reception i västra flygeln som restaurangen. Själva spaets tillgänglighet är mer begränsad enligt hotellnätverket; räcken finns vid baden, men vatteninträde, omklädningsrum och oberoende transfer är inte bekräftade. Kontakta spaet inför besök.";
const links=[
 {title:"Countryside Hotels tillgänglighetsuppgifter",url:source},
 {title:"Elisefarms gemensamma reception",url:reception},
 {title:"Elisefarms dagspa",url:site},
 {title:"Elisefarms tillgänglighetsbegränsningar",url:member}
];
export function verifyElisefarmAccessPage(html,p){
 const a=nordicPageFingerprint(html,p.url);
 if(a.title!==p.title||a.canonical!==p.url||a.headings.length!==1||a.headings[0]!==p.h1||!p.evidence.every(v=>a.text.includes(v)))return false;
 if(p.url!==source)return true;
 const $=load(html);
 $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
 $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(n).attr("style"))).remove();
 const headings=$("h2").filter((_,n)=>$(n).text().trim()==="Elisefarm");
 if(headings.length!==1)return false;
 const card=headings.parent("div.brxe-div.hotellista__div");
 if(card.length!==1||card.find("h2").length!==1)return false;
 const link=card.find("a").filter((_,n)=>$(n).text().trim()==="Om hotellet"&&$(n).attr("href")===member);
 const t=card.text().replace(/\s+/gu," ").trim();
 return link.length===1&&elisefarmCardEvidence.every(v=>t.includes(v));
}
const fits=f=>f?.id===id&&f.name===name&&f.operator==="Elisefarm"&&f.municipalityCode==="1267"&&f.sections?.length===1&&fitsSection(f.sections[0]);
const fitsSection=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Elisefarm"&&s.environment==="outdoor";
const owned=s=>fitsSection(s)&&s.amenities?.accessible?.source?.url===source&&s.amenities.accessible.guidance===guidance;
const independent=s=>fitsSection(s)&&!owned(s)&&(typeof s.amenities?.accessible?.available==="boolean"||s.amenities?.accessible?.source);
export async function collectElisefarmAccess(f,previous,stamp,fetchOfficial,trySource){
 if(!fits(f)||!Number.isFinite(Date.parse(stamp)))return f;
 const s=f.sections[0];
 if(independent(s))return f;
 if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:previous.amenities.accessible}}]};
 const old=[s,previous].find(owned),amenities={...s.amenities},visit={...(s.visit??{notes:[],links:[]})};
 let proof;
 if(stamp.slice(0,10)<=validTo){
  const checks=await Promise.all(elisefarmAccessPages.map(p=>trySource(p.url,async()=>verifyElisefarmAccessPage(await fetchOfficial(p.url),p))));
  if(checks.every(v=>v===true))proof={url:source,checkedAt:stamp};
  else if(old&&checks.every(v=>v!==false)){
   const age=Date.parse(stamp)-Date.parse(old.amenities.accessible.source.checkedAt);
   if(age>=0&&age<7*86400000)proof=old.amenities.accessible.source;
  }
 }
 if(proof){
  amenities.accessible={available:true,source:proof,validTo,guidance};
  visit.notes=[...new Set([...visit.notes,guidance])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(old){
  if(owned(s))delete amenities.accessible;
  visit.notes=visit.notes.filter(n=>n!==guidance);
  // Only remove links belonging to this specific review; do not remove preexisting same-URL links.
  visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));
 }else return f;
 return {...f,sections:[{...s,amenities,visit}]};
}
