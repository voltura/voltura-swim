import {createHash} from "node:crypto";
import {load} from "cheerio";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const id="fi-roiske-arctic-sauna-retreat-rovaniemi",name="Roiske – Arctic Sauna Retreat";
const website="https://roiskeelle.fi/products/sauna-and-ice-swimming-basic-rovaniemi";
const url="https://roiskeelle.fi/pages/contact";
const product="https://www.visitrovaniemi.fi/activity-product/sauna-and-ice-swimming-comfort-level/";
const weeks=[
  {from:"2026-12-28",to:"2027-01-03",url:"https://www.visitrovaniemi.fi/wp-content/uploads/thisweek_englanti53_26-1.pdf",hash:"54362525eb68be7205df0b79f2b02aa1340ef97b7f0fb46150e8893f8000ea76"},
  {from:"2027-01-04",to:"2027-01-10",url:"https://www.visitrovaniemi.fi/wp-content/uploads/thisweek_englanti1_27.pdf",hash:"2e0e0c490f98ee066de89c42dc39d254668cae93d0ff32df815c517fdf0c8445"},
];
const checkedAt="2027-01-01T07:43:30.000Z",through="2027-01-10";
const prior="209f3b29cb29414fdaaa1912985eec48c97e607bcedc0bdca6ad60ca670686e9";
const proofs={contact:"9fa0fd840a22b8ee5a5d6d7773e8b3a675d2bff396e4cfc63cd2b47716c1484a",product:"1bd21592f00f59ec3ae71127d1cd564516d3c3ad1c786791a410d5e3e9823bf1",weeks:weeks.map(w=>w.hash)};
// Jan 2 operator contact and both dated calendar bytes are unchanged. The
// identified tourism product now lists January–May; re-reviewed full visitor
// terms preserve one-hour booking and capacity constraints. Do not extend
// the two exact published calendar weeks using the product's broader season.
const productEditionCheckedAt="2027-01-02T02:36:00.000Z";
const currentProductProof="56dc69c763d90ae47f6e4eeba7812697156f9e8980d5056b85e2f433d8db7c62";
export function roiskeReviewedProofs(at){
  return Date.parse(at)>=Date.parse(productEditionCheckedAt)?{...proofs,product:currentProductProof}:proofs;
}
const active=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(checkedAt)&&dateIn({checkedAt:at})<=through;
const coords=[66.5201508,25.7435263];
const label="Roiskeen sauna- ja avantokeskus";
const span=()=>Array.from({length:7},()=>[{start:840,end:1200}]);
const unknown=()=>Array(7).fill(null);
// The tourism product page appends a random set of unrelated activities.
// Restrict the evidence to its exact, identified product details; retain
// all headings, terms and provider information, and reject global alerts.
export function roiskeTourismProductDocument(html){
  winterDocument(html);
  const $=load(html);
  const card=$("main#content .product_card__wrapper .product_card__column.-product-details");
  const owner=card.find(".company_card__container");
  const title=card.find("h1.product_card__header");
  const headings=card.find("h2,h3").toArray().map(e=>$(e).text().trim());
  if($("body.single-activity-product.postid-94431").length!==1||$("main#content").length!==1||card.length!==1||
    owner.length!==1||title.length!==1||title.text().trim()!=="Sauna and Ice Swimming – Comfort Ticket"||
    !["About","What's included","Requirements","Meeting point","Availability","Attention","Provided by:"].every((v,i)=>headings[i]===v)||
    headings.length!==7||card.closest("[hidden],[inert],[aria-hidden=true i],template").length)
    throw Error("Roiske tourism product structure changed");
  return winterDocument("<html>"+$("head").toString()+"<body><main>"+card.toString()+"</main></body></html>");
}
function programme(source){
  // The official operator advertises daily visitor hours. The city's
  // published week-specific tourist information identifies this attraction
  // and confirms 14–20 for New Year and Epiphany weeks. These are venue
  // opening hours, NOT a schedule of guaranteed sauna/ice-swim tickets.
  const groups=weeks.map(w=>({...hoursEntry(label,"swim",span(),w.from,w.to,{url:w.url,checkedAt:source.checkedAt}),facilityOnly:true,
    notes:["Keskuksen aukiolo klo 14–20, ei takaa vapaata saunavuoroa tai viimeistä sisäänpääsyaikaa.","Sauna ja avantouinti: tunnin vuorot. Ennakkovaraukset etusijalla; ilman varausta vain vapaan kapasiteetin mukaan."]}));
  groups.push(hoursEntry("Viimeistä sisäänpääsyä ei ole vahvistettu","entry",unknown(),weeks[0].from,through,source));
  const exceptions=[["2026-12-31",0],["2027-01-01",0],["2027-01-06",1]].flatMap(([from,n])=>[
    {from,to:from,kind:"swim",label,intervals:[{start:840,end:1200}],source:{url:weeks[n].url,checkedAt:source.checkedAt}},
    {from,to:from,kind:"entry",unconfirmed:true}]);
  return {hours:groups,exceptions,hoursSupplement:{url:product,checkedAt:source.checkedAt}};
}
function identity(f,s){
  return f?.id===id&&f.name===name&&f.operator===""&&f.municipalityCode==="698"&&f.sections.length===1&&f.sections[0]===s&&
    s.id===id&&s.name===name&&s.website===website&&s.environment==="mixed"&&s.address==="Ounasjoen itäpuolentie 21, 96900 Rovaniemi"&&
    s.sources?.facts?.url===website&&s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-coords[i])<0.000001)&&
    !f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure;
}
function owns(s,at){
  const old=s.sources?.hours,supp=s.sources?.hoursSupplement;
  if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(at)||
    s.closure||s.holidays?.length||s.sources.specialHours||s.sources.hoursExceptions)return false;
  const key=saunaTimetableKey(s);
  // The historical catalogue had an entry-only estimate from an older
  // contact source, not a swim programme or any independently confirmed gate.
  if(!supp)return key===prior&&old.checkedAt==="2026-12-12T05:10:00.000Z"&&s.hours.length===1&&
    s.hours[0].source?.url===url&&s.hours[0].source.checkedAt==="2026-12-12T04:50:00.000Z";
  const expected=programme(old);
  return supp.url===product&&supp.checkedAt===old.checkedAt&&key===saunaTimetableKey(expected)&&
    s.hours.every(h=>h.source.checkedAt===old.checkedAt)&&s.exceptions.filter(e=>e.source).every(e=>e.source.checkedAt===old.checkedAt);
}
export function roiskeVisitorProgramme(facility,now,reviewed=roiskeReviewedProofs(new Date(now).toISOString())){
  if(facility?.id!==id||!active(new Date(now).toISOString()))return undefined;
  return {id,url,through,reviewedFrom:"2027-01-01",matches:identity,
    async readPages({fetchImpl,canStartSource,priorPage}){
      const read=async address=>{const cache=await priorPage?.(address);if(typeof cache==="string")return cache;
        if(!canStartSource())throw Error("Roiske corroborating source budget");return fetchNordicSource(address,{fetchImpl,retries:0});};
      const h=await read(url),offered=await read(product),documents=[];
      for(const w of weeks){if(!canStartSource())throw Error("Roiske dated calendar budget");documents.push(await readNordicVisitorDocument(w.url,fetchImpl,{label:"Rovaniemi tourism calendar"}));}
      return [h,{offered,documents}];
    },
    parse(html,source,key,other){
      if(key!==id||source.url!==url||!active(source.checkedAt))throw Error("Roiske public calendar edition expired");
      const p=winterDocument(html),offer=roiskeTourismProductDocument(other?.offered??"");
      if(p.canonical!==url||p.title!=="Contact us | Roiske Rovaniemi – Roiske - Arctic Sauna Retreat / Summer Adventure Center"||p.digest!==reviewed.contact||
        !p.text.includes("Open daily from 2:00 PM to 8:00 PM.")||
        offer.canonical!==product||offer.title!=="Sauna And Ice Swimming - Comfort Ticket - Visit Rovaniemi"||offer.digest!==reviewed.product||
        !offer.text.includes("Advance bookings are prioritized – walk-in guests are welcome, but entry is not guaranteed without a reservation.")||
        !offer.text.includes("Ounasjoen itäpuolentie 21, 96900 Rovaniemi")||!offer.text.includes("Provided by Roiske – Arctic Sauna Retreat Duration: 1 hour")||
        !offer.text.includes("Riverside saunas Ice swimming area")||other.documents?.length!==weeks.length||
        !other.documents.every((b,i)=>b instanceof Uint8Array&&createHash("sha256").update(b).digest("hex")===reviewed.weeks[i]))
        throw Error("Roiske public facility and holiday calendar proofs changed");
      return programme(source);
    },
    ownsPrevious(s,_result,now){return owns(s,new Date(now).toISOString());}};
}
export function applyRoiskeVisitorProgramme(candidate,at){
  if(candidate.market!=="fi"||!active(at)||Date.parse(at)-Date.parse(checkedAt)>86_400_000)return false;
  const f=candidate.facilities.find(f=>f.id===id),s=f?.sections[0];
  if(!identity(f,s)||s.sources.hoursSupplement||!owns(s,checkedAt))return false;
  const source={url,checkedAt},p=programme(source);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
  return true;
}
