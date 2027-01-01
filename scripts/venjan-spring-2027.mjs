import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const venjanSpringUrl="https://venjan.se/venjans-simhalls-oppettider-vt-2027/";
const ownerUrl="https://www.svenskalag.se/venjansaik/sida/103374/simhallen";
const from="2027-01-11",to="2027-06-10",reviewedAt="2027-01-01T17:43:00.682Z";
const digest="d9f51cf3ad506858f9a5c1982d2887d0fca32723044c2fda6aea6f002eb7defa";
const proof="Vårterminen pågår 11 januari- 10 juni. Ordinarie öppettider: (sista insläpp 30min innan stängning) Dambad torsdagar kl 17-20 Herrbad fredagar kl 17-20 Familjebad* kl 11-14 *Familjebad 1:a lördagen i månaden – 16 januari (v.2) – 6 februari (v.5) – 6 mars (v.9) – 3 april (v.13) – 8 maj (v.18) – 5 juni (v.22) Avvikande öppetider: v. 12 (Långfredagen) Herrbad istället ONSDAG 24 mars v. 18 (Kristhimmelsfärd) Dambad istället ONSDAG 5 maj Priser: Årskort Vuxen: 400kr Pensionär: 300kr Barn: 200kr Engångsbesök Vuxen: 30kr Barn: 15kr Barn upp till 7år badar gratis (i sällskap av vuxen)";
const title="Engångsentré och årskort – vårterminen 2027";
export function verifyVenjanSpring(html) {
  const x=nordicPageFingerprint(html,venjanSpringUrl);
  return x.digest===digest&&x.headings.length===1&&x.headings[0]==="Venjans simhalls öppettider VT-2027"&&x.text.includes(proof);
}
export function isVenjanSpringRule(facility,section,r) {
  return facility==="venjans-simhall"&&section===facility&&r.format==="venjanSpring2027"&&r.url===venjanSpringUrl&&
    r.title===title&&r.validFrom===from&&r.validTo===to;
}
export function parseVenjanSpringAdmission(html,r,today) {
  if(!isVenjanSpringRule("venjans-simhall","venjans-simhall",r)||today<from||today>to||!verifyVenjanSpring(html))
    throw Error("Missing current exact published Venjan spring price edition");
  return {prices:["Engångsbesök vuxen – 30 kr","Engångsbesök barn – 15 kr","Årskort vuxen – 400 kr","Årskort pensionär – 300 kr","Årskort barn – 200 kr"],
    terms:["Venjans publicerade vårtermin 11 januari–10 juni 2027.","Barn upp till 7 år badar gratis i sällskap av vuxen."]};
}
const oldGroup=g=>g.label==="Simhall"&&g.kind==="swim"&&g.source?.url===ownerUrl&&g.validFrom==="2026-09-01"&&g.validTo==="2027-05-31";
const ownGroup=g=>g.label==="Simhall"&&g.kind==="swim"&&g.source?.url===venjanSpringUrl&&g.validFrom===from&&g.validTo===to;
const dateRange=e=>e.kind==="swim"&&e.label==="Simhall"&&e.from>="2027-01-02"&&e.to<=to;
const knownOldFamily=new Set(["2027-01-02","2027-02-06","2027-03-06","2027-04-03","2027-05-01"]);
const oldFamily=e=>e.from===e.to&&knownOldFamily.has(e.from)&&e.intervals?.length===1&&e.intervals[0].note==="Familjebad"&&e.intervals[0].start===660&&e.intervals[0].end===840;
const oldHoliday=new Set(["2027-03-26","2027-05-06"]);
const familyDates=["2027-01-16","2027-02-06","2027-03-06","2027-04-03","2027-05-08","2027-06-05"];
const oldNote="Familjebad första lördagen i månaden. Engångsentré kan köpas på plats.";
const newNote="Engångsentré kan köpas på plats. Familjebad har särskilt annonserade datum.";
const planNote="Vårtermin 11 januari–10 juni 2027. Sista insläpp 30 minuter före stängning. Publicerade priser för vårterminen: engångsbesök vuxen 30 kr, barn 15 kr; årskort vuxen 400 kr, pensionär 300 kr, barn 200 kr. Barn upp till 7 år badar gratis i sällskap av vuxen.";
function plan(stamp) {
  const women=[{start:1020,end:1200,note:"Dambad"}],men=[{start:1020,end:1200,note:"Herrbad"}],family=[{start:660,end:840,note:"Familjebad"}];
  const group={label:"Simhall",kind:"swim",validFrom:from,validTo:to,source:{url:venjanSpringUrl,checkedAt:stamp},notes:["Sista insläpp 30 minuter före stängning. Familjebad endast annonserade datum."],week:[[],[],[],women,men,[],[]]};
  const exceptions=[...familyDates.map(date=>[date,family]),["2027-03-24",men],["2027-03-26",[]],["2027-05-05",women],["2027-05-06",[]]]
    .map(([date,intervals])=>({from:date,to:date,label:"Simhall",kind:"swim",intervals}));
  return {group,exceptions};
}
export function applyVenjanSpring(section,stamp,today,confirmed=true) {
  if(section.id!=="venjans-simhall"||section.name!=="Venjans simhall"||section.address!=="Limavägen 4"||section.website!==ownerUrl||
     today<"2027-01-01"||today>to||stamp<reviewedAt)return section;
  const hasLegacy=section.hours.some(oldGroup),hasOwn=section.hours.some(ownGroup);
  if(!hasLegacy&&!hasOwn)return section; // independent replacement schedule
  const p=plan(stamp),oldOwned=new Set(p.exceptions.map(e=>JSON.stringify(e)));
  const exceptions=section.exceptions.filter(e=>!(hasLegacy&&dateRange(e)&&(oldFamily(e)||oldHoliday.has(e.from)&&e.from===e.to&&e.unconfirmed))&&
    !(hasOwn&&oldOwned.has(JSON.stringify(e))));
  const occupied=new Set(exceptions.filter(dateRange).map(e=>e.from));
  const historical=section.hours.filter(g=>!ownGroup(g)).map(g=>oldGroup(g)?{...g,validTo:"2026-12-31"}:g);
  // Jan 1 and Jan 6 holiday caveats remain. Dates before the newly announced
  // term are unknown rather than asserted closed; old family inference removed.
  const source={url:venjanSpringUrl,checkedAt:stamp};
  const notes=(section.visit?.notes??[]).filter(n=>n!==oldNote&&n!==newNote);
  const links=(section.visit?.links??[]).filter(l=>l.url!==venjanSpringUrl);
  return {...section,hours:[...historical,...(confirmed?[p.group]:[])],
    exceptions:[...exceptions,...(confirmed?p.exceptions.filter(e=>!occupied.has(e.from)):[])],
    visit:{...section.visit,notes:[...notes,newNote],links:[...links,...(confirmed?[{title:"Venjans vårtermin 2027",url:venjanSpringUrl}]:[])]},
    notices:[...section.notices.filter(n=>n.url!==venjanSpringUrl),...(confirmed?[{from:"2027-01-01",to,text:planNote,url:venjanSpringUrl}]:[])],
    sources:{...section.sources,...(confirmed?{hours:source}:{hours:{url:venjanSpringUrl,checkedAt:""}})}};
}
export async function refreshVenjanSpring(section,prior,fetchOfficial,trySource,stamp,today) {
  if(today<"2027-01-01"||today>to||stamp<reviewedAt||section.id!=="venjans-simhall")return section;
  if(prior?.hours.some(g=>g.kind==="swim"&&g.source?.url!==ownerUrl&&g.source?.url!==venjanSpringUrl&&(!g.validTo||g.validTo>=from)))return section;
  const previous=prior?.hours.find(ownGroup)?.source.checkedAt;
  // The finite dated edition was read directly Jan 1. A transient read
  // never advances its original check time. A readable changed edition
  // withholds the plan rather than letting an old generic schedule win.
  const at=[previous,reviewedAt].filter(a=>a&&a<=stamp).sort().at(-1)??reviewedAt;
  const result=await trySource(venjanSpringUrl,async()=>verifyVenjanSpring(await fetchOfficial(venjanSpringUrl)));
  if(result===false||result===undefined&&prior?.sources?.hours?.url===venjanSpringUrl&&prior.sources.hours.checkedAt==="")
    return applyVenjanSpring(section,at,today,false);
  return applyVenjanSpring(section,result===true?stamp:at,today);
}
