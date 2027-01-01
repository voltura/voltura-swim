import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="trampoolin-parkmollan",name="Trampoolin Parkmöllan",owner="https://trampoolin.com/malmo-friskis-svettis/";
const course="https://neuro.se/forening/foereningar-a-oe/malmoe/aktiviteter/bassaengtraening-i-malmoe-2027/";
const end="2027-06-06";
const note="Neuroförbundet Malmös bokade vårterminskurs 2027 (vecka 3–22, för medlemmar) anger hiss från Friisgatan 45, trappa eller lift till bassängen samt möjlighet att ta med egen rullstol in i simhallen och använda Trampoolins lånerollator. Fråga operatören om tillgång och assistans vid andra bokade pass; vägen via Barkgatan 24 är inte bekräftad.";
const link={url:course,title:"Neuro Malmö – tillgänglighet vid vårens bassängträning 2027"};
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript,script,style,[style*='display:none' i],[style*='display: none' i]";
const normal=x=>x.replace(/\s+/gu," ").trim();
function fits(s){return s?.id===id&&s.name===name&&s.website===owner&&s.environment==="indoor"&&s.address==="Barkgatan 24";}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator==="Trampoolin"&&f.municipalityCode==="1280"&&f.sections.length===1&&fits(s);}
function rows(html){const $=load(html);$(hidden).remove();return $("p,li").toArray().map(e=>normal($(e).text()));}
export function verifyParkmollanOwner(html){
  const a=nordicPageFingerprint(html,owner),r=rows(html);
  return a.canonical===owner&&a.title==="Simskola i Malmö, Friskis & Svettis Parkmöllan - Trampoolin"&&a.headings.length===2&&a.headings.every(h=>h==="Simskola i Malmö, Friskis & Svettis Parkmöllan")&&
    r.some(t=>t.startsWith("Friskis & Svettis Parkmöllan, har en härlig stor pool där vi har småbarnssim och simskolegrupper. Bassängen är 12,5 * 6 meter och håller en temperatur på 32 grader."))&&
    r.includes("Friisgatan 45, Malmö (ingång för dig med barnvagn hiss en våning ner)")&&
    r.includes("Entré: Det finns två olika ingångar till anläggningen, en från Friisgatan 45 (om man har barnvagn med sig) och en från Barkgatan 24.");
}
export function verifyParkmollanCourse(html){
  const a=nordicPageFingerprint(html,course),r=rows(html);
  return a.canonical===course&&a.title==="Bassängträning i Malmö 2027 | Neuro"&&a.headings.length===1&&a.headings[0]==="Bassängträning i Malmö VT -27"&&
    r.includes("Vårens bassängträning börjar vecka 3 och pågår till och med vecka 22. Nu har vi tre pass per vecka :-)")&&
    r.some(t=>t.startsWith("Var: Varmvattenbassängen Trampoolin/Friskis & Svettis Parkmöllan, Barkgatan 24, Malmö (hiss Friisgatan 45).")&&t.includes("Perioden är mellan vecka 3 och vecka 22.")&&t.includes("måndagen den 18 januari")&&t.includes("onsdagen den 20 januari"))&&
    r.includes("I simhallen finns en trappa alternativt lift för att ta dig ner i bassängen. Egen rullstol får tas med in i simhallen men för att minimera smuts i bassängen så används lånerollator från Trampoolin inne i simhallen.")&&
    r.includes("Denna aktivitet erbjuds endast medlemmar i Neuroförbundet Malmö.");
}
function owned(s,now){const v=fits(s)?s.amenities?.accessible:undefined,t=Date.parse(v?.source?.checkedAt);return v?.available===true&&v.source?.url===course&&v.validTo===end&&Number.isFinite(t)&&t<=now?v:undefined;}
function independent(s){const v=s?.amenities?.accessible;return typeof v?.available==="boolean"&&v.source?.url&&v.source.url!==course&&Number.isFinite(Date.parse(v.source.checkedAt));}
export async function collectParkmollanCourseAccess(f,previous,stamp,today,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now)||!/^20\d{2}-\d{2}-\d{2}$/u.test(today))return f;
  if(independent(s))return f;
  if(fits(previous)&&independent(previous))return {...f,sections:[{...s,amenities:{...s.amenities,accessible:previous.amenities.accessible}}]};
  const prior=[owned(s,now),owned(previous,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
  const current=today>="2027-01-01"&&today<=end,recent=prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
  let live;
  const read=async(url,fn)=>{try{return await trySource(url,async()=>{const h=await fetchOfficial(url);try{return fn(h);}catch{return false;}});}catch{return undefined;}};
  if(current&&!recent){live=await read(owner,verifyParkmollanOwner);if(live===true)live=await read(course,verifyParkmollanCourse);}
  const value=current&&(live===true?{available:true,source:{url:course,checkedAt:stamp},guidance:note,validTo:end}:
    live===undefined&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined);
  if(!value&&!prior&&!s.visit?.notes.includes(note))return f;
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),links=visit.links.filter(l=>!(l.url===link.url&&l.title===link.title));
  if(value){notes.push(note);if(!links.some(l=>l.url===course))links.push(link);}
  return {...f,sections:[{...s,amenities:{...s.amenities,accessible:value||{available:null}},visit:{...visit,notes,links}}]};
}
