import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="bosons-simbassang",site="https://www.boson.se/traning-och-tester/idrottsytor/pool/";
const url="https://www.boson.se/traning-och-tester/idrottsytor/framgangshallen/",regional="https://www.boson.se/traning-och-tester/traning/gym/";
const note="Bosön uppger att Framgångshallen, där pool och bastu finns, är anpassad för rullstolsburna och har hiss. Uppgiften avser byggnaden; tillgänglig väg till själva bassängen, anpassad dusch och hjälpmedel för att komma ner i vattnet är inte verifierade. Fråga idrottshallen innan besöket. Poolbesök för gymmedlem eller med dagsentré gäller när bassängen inte är bokad.";
const links=[{title:"Bosön – tillgänglighet i Framgångshallen",url},{title:"Bosön – villkor för poolbesök",url:regional}];
function fits(s){return s?.id===id&&s.name==="Bosöns simbassäng"&&s.website===site&&s.address==="Bosövägen 1–5"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Bosöns simbassäng"&&f.operator==="Bosön"&&f.municipalityCode==="0186"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:hissen är|framgångshallen är) (?:tillfälligt |permanent )?(?:avstäng|stäng|ur funktion)|inte (?:tillgänglig|anpassad) för rullstolsburna/iu;
export function verifyBosonBuilding(html){
  const a=nordicPageFingerprint(html,url);
  return a.canonical===url&&a.title==="Framgångshallen - Bosön"&&a.headings.includes("Framgångshallen")&&a.text.includes("Pool & Bastu")&&a.text.includes("Ja, Framgångshallen är öppen för allmänheten och erbjuder både dagsentré och träningskort.")&&a.text.includes("Jag är rullstolsburen, finns det hiss? Ja hiss finns och Framgångshallen är anpassad för rullstolsburna och större grupper.")&&!unavailable.test(a.text);
}
export function verifyBosonPool(html){
  const a=nordicPageFingerprint(html,regional);
  return a.canonical===regional&&a.title==="Gym på Bosön - Bosön"&&a.headings.includes("Gym på Bosön")&&a.text.includes("Pool & bastu")&&a.text.includes("Om du är gymmedlem eller betalat dagsentré kan du nyttja poolen under ditt besök om den inte är bokad.")&&a.text.includes("Betalar du för en yta i Framgångshallen så ingår inte entré till poolen.")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.accessible:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectBosonAccess(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifyBosonBuilding],[regional,verifyBosonPool]]){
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
