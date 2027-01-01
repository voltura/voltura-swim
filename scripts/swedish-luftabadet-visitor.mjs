import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="luftabadet",name="Luftabadet",url="https://www.luftacamping.se/-/poolomradet/";
const end="2027-12-31",closedText="Stängt enligt operatören under 2027";
const note="Poolområdet är stängt under 2027 enligt Lufta Camping. Campingens separata vedeldade bastu och badtunna nere vid ån är endast för incheckade campinggäster, högst sex personer, och bokas i restaurangen i god tid. De är inte ett publikt alternativ till det stängda poolområdet.";
const link={title:"Lufta Camping – poolområdet och separata gästbokningar",url};
function fits(s){return s?.id===id&&s.name===name&&s.website===url&&s.address==="Galgbacken 1"&&s.environment==="outdoor";}
export function verifyLuftaGuestScope(html){
  const a=nordicPageFingerprint(html,url);
  if(a.canonical!==url||a.title!=="Poolområdet – Lufta Camping"||a.headings.length)return false;
  const exact="POOLOMRÅDET hålls tyvärr stängt 2027. För våra incheckade gäster finns tillgång till en härlig vedeldad badtunna och bastu att hyra nere vid ån samt fler bastur på området. Vedeldad bastu: 500 kr/3 timmar Vedeldad bastu + vedeldad badtunna: 1200 kr/3 timmar. Max 6 pers. Bokas i restaurangen i god tid.";
  return a.text.includes(exact)&&a.text.indexOf(exact)===a.text.lastIndexOf(exact)&&a.text.match(/POOLOMRÅDET hålls tyvärr stängt/gu)?.length===1;
}
function owned(s,now){
  const a=fits(s)?s.sources?.visit:undefined,t=Date.parse(a?.checkedAt);
  return a?.url===url&&s.visit?.notes.includes(note)&&Number.isFinite(t)&&t<=now?a:undefined;
}
// Reuse the registered pool-area HTML already fetched for closure status.
// The campsite-only offer does not modify any public pool amenity or price.
export function refreshLuftaVisitor(f,previous,stamp,today,openingHtml){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(f?.id!==id||f.name!==name||f.operator!=="Lufta Camping"||f.municipalityCode!=="2409"||f.sections.length!==1||!fits(s)||!Number.isFinite(now))return f;
  let live;
  if(typeof openingHtml==="string"){
    try{live=verifyLuftaGuestScope(openingHtml);}catch{live=false;}
  }
  const eligible=today>="2027-01-01"&&today<=end&&s.closure?.url===url&&s.closure.to===end&&s.closure.text===closedText;
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
  const value=eligible&&(live===true&&s.sources?.hours?.url===url&&s.sources.hours.checkedAt===stamp?{url,checkedAt:stamp}:
    live===undefined&&prior&&now-Date.parse(prior.checkedAt)<7*86400000?prior:undefined);
  const old=s.visit??{notes:[],links:[]},notes=old.notes.filter(n=>n!==note),links=old.links.filter(l=>l.url!==link.url||l.title!==link.title);
  if(value){notes.push(note);if(!links.some(l=>l.url===url))links.push(link);}
  if(!value&&!old.notes.includes(note))return f;
  const sources={...s.sources};
  if(value&&(!sources.visit||sources.visit.url===url))sources.visit=value;
  else if(!value&&sources.visit?.url===url&&old.notes.includes(note))delete sources.visit;
  return {...f,sections:[{...s,visit:{...old,notes,links},sources}]};
}
