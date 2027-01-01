import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="sundstabadet-aktivitetsbassangen",name="Aktivitetsbassängen";
const mainSite="https://karlstad.se/sundstabadet";
const site=mainSite+"/oppettider/aktivitetsbassangen";
const rules=mainSite+"/sa-funkar-det-hos-oss";
const source=rules+"/poolklar",validTo="2027-06-30";
export const sundstaActivityPages=[
 {url:source,title:"Poolklar | Sundstabadet",h1:"Poolklar på Sundstabadet",evidence:[
  "Enskilda omklädningsrum med möjlighet att nyttja hjälpmedel finns att tillgå. Bokning krävs, kontakta Sundstabadets reception"]},
 {url:mainSite,title:"Sundstabadet",h1:"Välkommen till Sundstabadet",evidence:[
  "Med en entré får du tillgång till samtliga motionsbassänger, aktivitetsbassängen, upplevelsebadet och cafeterian."]},
 {url:site,title:"Aktivitetsbassängen | Sundstabadet",h1:name,evidence:[
  "Aktivitetsbassängen håller behagliga 32-33 grader och är placerad mitt emellan Stora bassängen och Motionsbassängen."]},
 {url:rules,title:"Så funkar det hos oss | Sundstabadet",h1:"Så funkar det hos oss",evidence:[
  "Inpasseringsbandet du får när du löser entré måste du ha på dig under ditt besök, då färgerna representerar vilken del av anläggningen du har tillträde till.",
  "Bastu finns i omklädningsrummen och ingår i entréavgiften.",
  "Nyttjande av medhavd utrustning/hjälpmedel är tillåten i hela anläggningen, under förutsättning att detta kan ske på ett tryggt och säkert sätt - både för dig och övriga gäster. Bedömningen om det är säkert och tryggt är alltid personalens ansvar."]}
];
const guidance="Aktivitetsbassängen ingår i Sundstabadets gemensamma badentré. Enskilda omklädningsrum där hjälpmedel kan användas går att förboka via receptionen. Medhavda hjälpmedel tillåts i hela anläggningen när personalen bedömer användningen som trygg och säker. Uppgiften avser gemensam omklädning och hjälpmedelsregler; särskild lift vid Aktivitetsbassängen, tillgänglig väg in i bassängrummet, vatteninträde och oberoende transfer är inte verifierade. Kontakta receptionen före besök.";
const links=[
 {title:"Sundstabadets bokningsbara omklädningsrum",url:source},
 {title:"Gemensam badentré",url:mainSite},
 {title:"Sundstabadets regler för hjälpmedel",url:rules},
 {title:"Aktivitetsbassängen",url:site}
];
export function verifySundstaActivityPage(html,p){
 const a=nordicPageFingerprint(html,p.url);
 return a.canonical===p.url&&a.title===p.title&&a.headings.length===1&&a.headings[0]===p.h1&&p.evidence.every(v=>a.text.includes(v));
}
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Drottning Kristinas väg 3"&&s.environment==="indoor"&&!s.reservationOnly;
const fitsMain=s=>s?.id==="sundstabadet"&&s.name==="Sundstabadet"&&s.website===mainSite&&s.address==="Drottning Kristinas väg 3"&&s.environment==="indoor";
function targetIndex(f){
 if(f?.operator!=="Karlstads kommun"||f.municipalityCode!=="1780")return -1;
 if(f.id===id&&f.name===name&&f.sections?.length===1&&fits(f.sections[0]))return 0;
 if(f.id==="sundstabadet"&&f.name==="Sundstabadet"&&f.sections?.length===2&&fitsMain(f.sections[0])&&fits(f.sections[1]))return 1;
 return -1;
}
const owned=s=>fits(s)&&s.amenities?.accessible?.source?.url===source&&s.amenities.accessible.guidance===guidance;
const independent=s=>fits(s)&&!owned(s)&&(typeof s.amenities?.accessible?.available==="boolean"||s.amenities?.accessible?.source);
// The production registered stage sees the activity venue alone. The catalogue
// health replay sees it grouped with the parent. Neither route touches the main
// section or imports its amenity; the four public sources establish shared scope.
export async function collectSundstaActivityAccess(f,previous,stamp,fetchOfficial,trySource){
 const i=targetIndex(f),now=Date.parse(stamp);
 if(i<0||!Number.isFinite(now))return f;
 const s=f.sections[i];
 if(independent(s))return f;
 const prior=independent(previous)?previous.amenities.accessible:undefined;
 if(prior)return {...f,sections:f.sections.map((x,j)=>j===i?{...s,amenities:{...s.amenities,accessible:prior}}:x)};
 const old=[s,previous].filter(owned).filter(x=>{const t=Date.parse(x.amenities.accessible.source.checkedAt);return Number.isFinite(t)&&t<=now;}).sort((a,b)=>Date.parse(b.amenities.accessible.source.checkedAt)-Date.parse(a.amenities.accessible.source.checkedAt))[0];
 let proof;
 if(stamp.slice(0,10)<=validTo){
  const checks=await Promise.all(sundstaActivityPages.map(p=>trySource(p.url,async()=>verifySundstaActivityPage(await fetchOfficial(p.url),p))));
  if(checks.every(v=>v===true))proof={url:source,checkedAt:stamp};
  else if(old&&checks.every(v=>v!==false)&&now-Date.parse(old.amenities.accessible.source.checkedAt)<7*86400000)proof=old.amenities.accessible.source;
 }
 const amenities={...s.amenities},visit={...(s.visit??{notes:[],links:[]})};
 if(proof){
  amenities.accessible={available:true,source:proof,validTo,guidance};
  visit.notes=[...new Set([...visit.notes,guidance])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(old){
  if(owned(s))delete amenities.accessible;
  visit.notes=visit.notes.filter(n=>n!==guidance);
  visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));
 }else return f;
 return {...f,sections:f.sections.map((x,j)=>j===i?{...s,amenities,visit}:x)};
}
