import {load} from "cheerio";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";

export const lavikOrdinaryUrl="https://www.hoyanger.kommune.no/tenester/kultur-mangfald-og-fritid/lavik-symjehall-2/";
const event="https://hoyanger.friskus.com/events/c294b2c3-b7b9-481e-8ce9-cc380195e274";
const directory="https://www.hoyanger.kommune.no/tenester/helse-og-omsorg/frisklivssentralen-hoyanger/treningstilbod/";
const id="no-lavik-symjehall",reviewedAt="2027-01-02T00:30:58.675Z",end="2027-06-30";
const panelPrefix="faq_a78417fa-466a-437e-910d-ff96202e9d8b_svar_";
const amounts=[
 ["Gruppe","Billettpris","Klippekort (10 klipp)"],
 ["Barn 2 - 5 år","kr 40","kr 180"],["Barn 6 - 16 år","kr 65","kr 280"],
 ["Vaksne (frå 17 år)","kr 85","kr 460"],["Pensjonist/honnør/student","kr 75","kr 345"],
 ["Familie (2 vaksne og eigne barn under 16 år)","kr 270",""],
 ["Trening (lag/org. frå kommunen","kr 120 pr time",""],
 ["Trening for arrangement (lag/org. frå kommunen)","kr 185 pr time",""],
 ["Trening for dei som ikkje er heimehøyrande i Høyanger kommune","kr 895 pr time",""]
];
const clean=t=>t.replace(/\s+/gu," ").trim();
const normalized={title:"Lavik symjehall",updated:"18.12.2026 14:54",hours:"Måndag: kl. 16:00-20:00Onsdag: kl. 16:00-20:00",rows:amounts};
const digest=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
export const lavikOrdinaryEvidence130={url:lavikOrdinaryUrl,checkedAt:reviewedAt,digest:digest(normalized)};
// Two exact named accordion controls were opened in ordinary public
// browser flow on 2 Jan 2027. Only their controlled sibling answers
// are included; not the unrelated map, private content or generic
// hidden DOM. The article has no canonical link in the current template.
export function lavikOrdinaryProjection130(html,url=lavikOrdinaryUrl){
 if(url!==lavikOrdinaryUrl)throw Error("Wrong Lavik ordinary destination");
 const $=load(html),main=$("main"),article=main.find("article");
 const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template';
 const styleHidden=n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test(n.attr("style")??"");
 const canon=$("head link[rel=canonical]");
 if(main.length!==1||article.length!==1||$("head title").length!==1||clean($("head title").text())!=="Lavik symjehall - Høyanger"||
   main.find("h1").length!==1||clean(main.find("h1").text())!=="Lavik symjehall"||canon.length>1||canon.length===1&&canon.attr("href")!==url||
   article.closest(hidden).length)throw Error("Changed Lavik bath identity");
 function controlled(label,cardId,index){
  const card=article.find('.faqWrapper.js-faq > .faq[data-id="'+cardId+'"]');
  const control=card.children(".divFaqSporsmal").children("button.js-toggle-faq-button");
  const answer=card.children("div.divFaqSvar"),target=panelPrefix+index;
  if(card.length!==1||control.length!==1||clean(control.text())!==label||control.attr("aria-controls")!==target||
   control.attr("aria-expanded")!=="false"||answer.length!==1||answer.attr("id")!==target||answer.attr("aria-hidden")!=="true"||
   $("[id]").filter((_,n)=>$(n).attr("id")===target).length!==1||control.closest(hidden).length||answer.parent().closest(hidden).length||
   answer.is("[hidden],[inert],[disabled],template")||[control,...control.parents().toArray().map(n=>$(n)),answer].some(styleHidden))
     throw Error("Changed public Lavik control: "+label);
  return answer;
 }
 const hours=controlled("Opningstider","faqsporsmal-241",0),prices=controlled("Billettprisar","faqsporsmal-243",2);
 const update=clean(main.text()).match(/Sist endra (\d{2}\.\d{2}\.\d{4} \d{2}:\d{2})/gu);
 if(update?.length!==1||hours.children("p").length!==1||prices.find("table").length!==1)throw Error("Changed Lavik published table");
 const data={title:"Lavik symjehall",updated:update[0].slice("Sist endra ".length),hours:clean(hours.children("p").text()),
  rows:prices.find("tr").map((_,n)=>[$(n).children("th,td").map((_,x)=>clean($(x).text())).get()]).get()};
 return {data,digest:digest(data)};
}
const src=(at=reviewedAt)=>({url:lavikOrdinaryUrl,checkedAt:at});
export function lavikOrdinaryDue130(at){return Date.parse(at)>=Date.parse(reviewedAt)&&at.slice(0,10)<=end;}
const hours=at=>({label:"Ordinær publikumsbading",kind:"swim",facilityOnly:true,week:[[{start:960,end:1200}],[],[{start:960,end:1200}],[],[],[],[]],notes:["Kommunen si side, sist endra 18. desember 2026. Sjekk eventuelle ferieavvik hos kommunen. Den organiserte tysdagsgruppa har eige program."],source:src(at)});
const ordinaryTickets=at=>[
 {...src(at),title:"Enkeltbillettar – Lavik symjehall",scope:"Ordinær publikumsbading",prices:["Barn 2–5 år 40 kr","Barn 6–16 år 65 kr","Vaksne frå 17 år 85 kr","Pensjonist / honnør / student 75 kr","Familie (2 vaksne og eigne barn under 16 år) 270 kr"],terms:[]},
 {...src(at),title:"Klippekort – Lavik symjehall",scope:"10 klipp til ordinær publikumsbading",prices:["Barn 2–5 år 180 kr","Barn 6–16 år 280 kr","Vaksne frå 17 år 460 kr","Pensjonist / honnør / student 345 kr"],terms:[]},
 {...src(at),title:"Trening for lag og organisasjonar – Lavik symjehall",scope:"Eige timebasert gruppe-/arrangementstilbod, ikkje ordinær billett",prices:["Lag og organisasjonar frå kommunen 120 kr per time","Trening for arrangement, lag/organisasjonar frå kommunen 185 kr per time","Trening for dei som ikkje er heimehøyrande i Høyanger kommune 895 kr per time"],terms:[]}
];
const note="Kommunen si ordinære publikumsside vart sist endra 18. desember 2026 og oppgir måndag og onsdag kl. 16–20, med eigne billettar og klippekort. Den organiserte Frisklivsgruppa tysdag er eit separat tilbod. Sjekk ferieavvik med kommunen.";
const oldNotes=[
 "Frisklivssentralen Høyanger tilbyr organisert styrke- og kondisjonstrening i terapibassenget i Lavik. Vårprogrammet 2027 gjeld vaksne frå 18 år og kostar 50 kr per gong. Sjekk aktuell dato og eventuelle vilkår med arrangøren; ordinær publikumsbading utanom gruppa er ikkje stadfesta.",
 "Berre organisert bassengtrening i regi av Frisklivssentralen er stadfesta. Arrangøren oppgir tysdagar til 15. juni 2027 og at ein møter 12.30 for å vera klar i bassenget 12.45. Sjekk aktuell aktivitetskalender; dette er ikkje ordinær opningstid for fri bading."
];
const correctedNotes=[
 oldNotes[0].replace("; ordinær publikumsbading utanom gruppa er ikkje stadfesta.","."),
 oldNotes[1].replace("Berre organisert bassengtrening i regi av Frisklivssentralen er stadfesta. ","")
];
function exact(f){
 const s=f?.sections?.[0];
 return f?.id===id&&f.name==="Lavik symjehall"&&f.operator==="Høyanger kommune"&&f.municipality==="Høyanger"&&f.municipalityCode==="4638"&&
 f.directory===directory&&f.sections.length===1&&s.id===id&&s.name===f.name&&s.website===event&&s.address==="Kvamsvegen 7, 6947 Lavik"&&s.environment==="indoor"&&
 s.reservationOnly===undefined&&s.nonPublicAccess===undefined&&isDeepStrictEqual(s.location,[61.10380540342125,5.513848681240201]);
}
function apply(f,at,renew){
 if(!exact(f)||!lavikOrdinaryDue130(at))return false;
 const s=f.sections[0];let changed=false;
 // Do not overwrite any independent clock or later changed source fields.
 const priorHours=s.hours.find(x=>x.label==="Ordinær publikumsbading"&&x.source?.url===lavikOrdinaryUrl);
 if(s.hours.length===0&&s.sources.hours?.url===event&&!s.sources.hours.checkedAt){
  s.hours.push(hours(at));s.sources.hours=src(at);changed=true;
 }else if(renew&&priorHours&&Date.parse(priorHours.source.checkedAt)<=Date.parse(at)&&isDeepStrictEqual(priorHours,hours(priorHours.source.checkedAt))&&
   isDeepStrictEqual(s.sources.hours,priorHours.source)){
  s.hours=s.hours.map(x=>x===priorHours?hours(at):x);s.sources.hours=src(at);changed=true;
 }
 for(const item of ordinaryTickets(at)){
  const prior=s.admission?.find(x=>x.title===item.title&&x.url===item.url);
  if(!prior&&!s.admission?.some(x=>x.url!==event&&x.url!==lavikOrdinaryUrl)){s.admission??=[];s.admission.push(item);changed=true;}
  else if(prior&&renew&&Date.parse(prior.checkedAt)<=Date.parse(at)&&ordinaryTickets(prior.checkedAt).some(x=>isDeepStrictEqual(x,prior))){
   s.admission=s.admission.map(x=>x===prior?item:x);changed=true;
  }
 }
 if(changed){
  s.visit??={notes:[],links:[]};s.visit.notes=s.visit.notes.map(x=>{const i=oldNotes.indexOf(x);return i<0?x:correctedNotes[i];});
  if(!s.visit.notes.includes(note))s.visit.notes.push(note);
  if(!s.visit.links.some(x=>x.url===lavikOrdinaryUrl))s.visit.links.push({title:"Kommunens ordinære opningstider og billettar",url:lavikOrdinaryUrl});
  const cls=s.amenities.classes;
  if(cls?.source?.url===event&&cls.guidance===oldNotes[0])cls.guidance=correctedNotes[0];
  const group=s.admission.find(x=>x.url===event&&x.title==="Bassengtrening – Lavik");
  if(group?.terms?.length===1&&group.terms[0]==="Frå 18 år etter arrangementet. Sjekk dato og eventuelle vilkår hos Frisklivssentralen. Ingen ordinær badebillett eller utleige stadfesta.")
   group.terms=["Frå 18 år etter arrangementet. Sjekk dato og eventuelle vilkår hos Frisklivssentralen. Dette er betaling for den organiserte gruppa; ordinær badebillett og timebasert gruppetrening er separate tilbod."];
 }
 return changed;
}
export function recordLavikOrdinary130(f){return apply(f,reviewedAt,false);}
export function applyLavikOrdinary130(f,at,html){
 if(!exact(f)||!lavikOrdinaryDue130(at)||lavikOrdinaryProjection130(html).digest!==lavikOrdinaryEvidence130.digest)return false;
 return apply(f,at,true);
}
