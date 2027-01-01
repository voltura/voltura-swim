import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="klaralvsbadet",site="https://www.forshaga.se/upplevaochgora/idrottmotionochfriluftsliv/klaralvsbadet.4.2125f62918bcc1d23309fa6.html";
const url="https://t3group.se/projekt/klaravlsbadet",regional="https://www.forshaga.se/upplevaochgora/idrottmotionochfriluftsliv/klaralvsbadet/motioneralekochrelaxapaklaralvsbadet.4.1a345d4018bcc05b9a9213c4.html";
const note="Byggentreprenören T3 beskriver den mindre relaxavdelningen i färdigställda Klarälvsbadet. Kommunen erbjuder tider för relax och bad, och beskriver bland annat bastun, upplevelseduschen och utomhusbubbelpoolen. Fråga badet om tillträde, tider och eventuella särskilda villkor.";
const links=[{title:"T3 – färdigställd relaxavdelning på Klarälvsbadet",url},{title:"Forshaga kommun – träning, bad och relax på Klarälvsbadet",url:regional}];
function fits(s){return s?.id===id&&s.name==="Klarälvsbadet"&&s.website===site&&s.address==="Bruksvägen 1 I"&&s.environment==="indoor";}
function identity(f,s){return f?.id===id&&f.name==="Klarälvsbadet"&&f.operator==="Forshaga kommun"&&f.municipalityCode==="1763"&&f.sections.length===1&&fits(s);}
const unavailable=/(?:relax(?:området|delen|avdelningen|en)) (?:är|har) (?:tillfälligt |permanent )?(?:stäng|avstäng|upphör|tagits bort)|(?:inget|ingen) relax(?:område|avdelning)/iu;
export function verifyKlaralvenBuilt(html){
  const a=nordicPageFingerprint(html,url);
  return (!a.canonical||a.canonical===url)&&a.title==="T3group – Bygg, anläggning och fastighetsutveckling."&&a.headings.includes("Klarälvsbadet")&&a.text.includes("Klarälvsbadet i Deje, Forshaga kommun")&&a.text.includes("en 25-metersbassäng, en höj & sänkbar undervisningsbassäng och en mindre relaxavdelning, har blivit en central mötesplats för alla åldrar.")&&a.text.includes("År 2021-2024 Ort Deje, Forshaga Uppdragsgivare Forshaga kommun")&&a.text.includes("drift & förvaltnings samt driftoptimerings uppföljningsmöten på plats i Klarälvsbadet")&&!unavailable.test(a.text);
}
export function verifyKlaralvenPublic(html){
  const a=nordicPageFingerprint(html,regional);
  return a.canonical===regional&&a.title==="Motionera, lek och relaxa på Klarälvsbadet - Forshaga"&&a.headings.includes("Motionera, lek och relaxa på Klarälvsbadet")&&a.text.includes("Vi erbjuder både organiserade aktiviteter som babysim, rehabträning och motionssim men också tider för egen träning, relax och lek.")&&a.text.includes("Bastun är öppen för alla, med stora glasfönster ut mot bassängen.")&&a.text.includes("Utanför bastun hittar du en upplevelsedusch med ljus, ljud och vatten som skiftar karaktär.")&&!unavailable.test(a.text);
}
function owned(s,now){const a=fits(s)?s.amenities?.relaxArea:undefined,t=Date.parse(a?.source?.checkedAt);return a?.available===true&&a.source?.url===url&&Number.isFinite(t)&&t<=now?a:undefined;}
function independent(s){const a=fits(s)?s.amenities?.relaxArea:undefined;return typeof a?.available==="boolean"&&a.source?.url&&a.source.url!==url&&Number.isFinite(Date.parse(a.source.checkedAt))?a:undefined;}
export async function collectKlaralvenRelax(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||independent(s))return f;
  if(independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,relaxArea:independent(previous)}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  if(!recent){
    for(const [u,verify] of [[url,verifyKlaralvenBuilt],[regional,verifyKlaralvenPublic]]){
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
