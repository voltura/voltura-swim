import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="sports-club-vallentuna",site="https://sportsclubvallentuna.se/vart-utbud/simhall/";
const url="https://sportsclubvallentuna.se/vart-utbud/",regional="https://www.sportsclubocr.se/sida/102069/indoor-ocr-open",publicPage="https://sportsclubvallentuna.se/bli-medlem/";
const note="Sports Club Vallentuna har en relaxavdelning i anläggningens utbud. Engångsentré erbjuds för besökare; tävlingsarrangören anger ordinarie dagspris för tillgång till simhall/relax. Kontrollera med receptionen vilket entréalternativ som gäller för relax; tillgång ingår inte nödvändigtvis i vanligt badkort.";
const links=[{title:"Sports Club Vallentuna – utbud med relax",url},{title:"Sports Club OCR – besöksinformation inför Indoor OCR Open 2027",url:regional},{title:"Sports Club Vallentuna – engångsentré",url:publicPage}];
function fits(s){return s?.id===id&&s.name==="Sports Club Vallentuna"&&s.website===site&&s.address==="Tellusvägen 21"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Sports Club Vallentuna"&&f.operator==="Sports Club Vallentuna"&&f.municipalityCode==="0115"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:relax(?:området|delen|avdelningen|en)) (?:är|har) (?:tillfälligt |permanent )?(?:stäng|avstäng|upphör|tagits bort)|(?:endast|bara) (?:för )?medlemmar (?:har tillgång till|får nyttja) relax/iu;
export function verifySportsClubRelax(html){
  const a=nordicPageFingerprint(html,url);
  return a.canonical===url&&a.title==="Vårt utbud - Sports Club Vallentuna"&&a.text.includes("NAPRAPATER & FYSIOTERAPEUTER RELAX GYM – STYRKA")&&a.text.includes("CAFÉ SIMHALL")&&!unavailable.test(a.text);
}
export function verifySportsClubEvent(html){
  const a=nordicPageFingerprint(html,regional);
  return a.canonical===regional&&a.title==="Sports Club OCR"&&a.headings.includes("Indoor OCR Open 2027")&&a.text.includes("Här hittar du viktig information inför tävlingen den 20 februari 2027:")&&a.text.includes("välkommen när som helst som besökare hos Sports Club Vallentuna.")&&a.text.includes("Om du också vill träna på anläggningen eller nyttja simhall/relax gäller vanligt dagspris.")&&!unavailable.test(a.text);
}
export function verifySportsClubPublic(html){
  const a=nordicPageFingerprint(html,publicPage);
  return a.canonical===publicPage&&a.title==="Bli medlem - Sports Club Vallentuna"&&a.text.includes("Hos Sports Club Vallentuna har vi koncentrerat oss")&&/Vill du testa vårt utbud innan du bestämmer dig så kan du alltid köpa en engångsentré för [0-9]+/u.test(a.text)&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.relaxArea:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.relaxArea:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectSportsClubRelax(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifySportsClubRelax],[regional,verifySportsClubEvent],[publicPage,verifySportsClubPublic]]){
      live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verify(html)}catch{return false;}});
      if(live!==true)break;
    }
  }
  const value=live===true?{available:true,source:{url,checkedAt:stamp},guidance:note}:live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
  if(value){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  if(!value&&!owned(s,now)&&!visit.notes.includes(note))return f;
  return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:value??{available:null}},visit:{...visit,notes,links:vlinks}}]};
}
