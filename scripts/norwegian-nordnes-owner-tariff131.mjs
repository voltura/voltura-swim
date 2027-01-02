import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordnes2027TariffUrl} from "./norwegian-nordnes-2027-tariff.mjs";
export const nordnesOwnerTariff131Url="https://nordnessjobad.no/billetter/";
const heading="Gjeldende priser for året 2027";
export const nordnesOwnerTariff131Tables=[
 [["Enkeltbilletter","Sommersesong","Vintersesong"],["Småbarn (0-3 år)","0,-","0,-"],["Barn (4-12 år)","50,-","105,-"],["Ungdom (13-19 år)","70,-","105,-"],["Honnør","70,-","105,-"],["Voksen","140,-","105,-"],["Familie (2+2)","320,-",""]],
 [["Klippekort","12 besøk (kun sommersesong)"],["Barn (4-12 år)","500,-"],["Ungdom (13-19 år)","700,-"],["Honnør","700,-"],["Voksen","1400,-"]],
 [["Periode","Sommersesong","Vintersesong (januar-april)"],["Barn (4-12 år)","600,-","1200,-"],["Ungdom (13-19 år)","880,-","1200,-"],["Honnør","880,-","1200,-"],["Voksen","1750,-","1200,-"]]
];
export const nordnesOwnerSeasonTerms="Nordnes Sjøbad er gratis for årskortgjester i AdO arena. NB! Gjelder kun for sommersesongen, og ikke vintersesongen.";
const norm=x=>x.replace(/\s+/gu," ").trim();
const visible=($,n)=>!$(n).closest("[hidden],[inert],[aria-hidden=true i],s,strike,del,template").length&&
 ![n,...$(n).parents().toArray()].some(x=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(x).attr("style")??""));
const fail=()=>{throw Error("Nordnes owner 2027 seasonal tariff changed");};
export const nordnesOwnerTariff131Bytes=Buffer.from(JSON.stringify([heading,nordnesOwnerTariff131Tables,nordnesOwnerSeasonTerms]));
// Native current 2027 owner table, Jan2: reviewed article fingerprint
// removing only the mutable live temperature widget a8ad31395c65d13d874feb0bc034bdafba6ed0e9c280a71d549ab424685fb453.
// Exact visible table cells are the edition guard; unrelated temperatures
// and future late-season ticket changes are not inferred.
export function nordnesOwnerTariff131Projection(html,url){
 if(url!==nordnesOwnerTariff131Url)fail();
 const $=load(html),h=$("h1").filter((_,n)=>norm($(n).text())===heading);
 if(h.length!==1||!visible($,h[0])||$("base,meta[http-equiv=refresh i]").length)fail();
 const all=$("table").toArray(),tables=[];
 const entries=t=>$(t).find("tr").toArray().map(n=>$(n).children("th,td").toArray().map(c=>norm($(c).text())));
 for(const expected of nordnesOwnerTariff131Tables){
   const matched=all.filter(n=>norm($(n).find("tr").first().children("th,td").first().text())===expected[0][0]);
   if(matched.length!==1||!visible($,matched[0])||$(matched[0]).find("tr,th,td").toArray().some(n=>!visible($,n)))fail();
   const rows=entries(matched[0]);if(!same(rows,expected))fail();tables.push(rows);
 }
 if(all.length!==4||!all.some(n=>same(entries(n),[["Bedriftstavtaler",""],["Spør om bedriftsmedlemsskap","Send en e-post"]])))fail();
 const termText=n=>{const clone=$(n).clone();clone.find("br").replaceWith(" ");return norm(clone.text());};
 const termVisible=n=>visible($,n)&&!$(n).find("*").toArray().some(x=>!visible($,x));
 const terms=$("p,div").filter((_,n)=>termText(n)===nordnesOwnerSeasonTerms&&termVisible(n));
 const statements=["Nordnes Sjøbad er gratis for årskortgjester i AdO arena.","NB! Gjelder kun for sommersesongen, og ikke vintersesongen."];
 if(!terms.length&&!statements.every(t=>$("p,div").toArray().some(n=>termText(n)===t&&termVisible(n))))fail();
 return Buffer.from(JSON.stringify([heading,tables,nordnesOwnerSeasonTerms]));
}
export async function readNordnesOwnerTariff131(url,fetchImpl=fetch){
 if(url!==nordnesOwnerTariff131Url)fail();
 return nordnesOwnerTariff131Projection(await fetchNordicSource(url,{fetchImpl,retries:0}),url);
}
export const nordnesOwnerTariff131Review={
 sectionId:"no-nordnes-sjobad",website:"https://nordnessjobad.no/",
 destination:["Nordnes sjøbad","Nordnes sjøbad","4601","Nordnes sjøbad","Nordnesparken 30, 5005 Bergen","outdoor",false],
 url:nordnesOwnerTariff131Url,checkedAt:"2027-01-02T00:51:30Z",until:"2027-12-31T23:00:00Z",
 nordnesOwnerTariff131:true,digest:createHash("sha256").update(nordnesOwnerTariff131Bytes).digest("hex"),
 proofs:[heading,"Småbarn (0-3 år) 0,- 0,-","Voksen 140,- 105,-","Vintersesong (januar-april)",nordnesOwnerSeasonTerms],
 offer:{title:"Billetter og priser 2027",scope:"Nordnes sjøbad · publiserte sommer- og vinterpriser 2027; vinterpass januar–april",prices:[
  "Vinter – enkeltbillett 105 kr, barn 0–3 år gratis",
  "Vinter – sesongkort januar–april 1 200 kr",
  "Sommer – voksen 140 kr, ungdom 13–19 år/honnør 70 kr, barn 4–12 år 50 kr, barn 0–3 år gratis, familie (2 voksne + 2 barn) 320 kr",
  "Sommer – 12 klipp: voksen 1 400 kr, ungdom/honnør 700 kr, barn 500 kr",
  "Sommer – sesongkort: voksen 1 750 kr, ungdom/honnør 880 kr, barn 600 kr"
 ],terms:[nordnesOwnerSeasonTerms,"Prisene er publisert for 2027; ulike sommer- og vintersesonger. Avklar aktuell åpning og eventuelle særpriser."]}
};
export const nordnesAdoptedAutumnOffer={
 title:"Vedtatt sesongkort oktober–desember 2027",scope:"Nordnes sjøbad · vintersesong oktober–desember",
 prices:["Vinter – sesongkort oktober–desember 1 000 kr"],
 terms:["Bergen bystyres vedtatte 2027-takst, 16. desember 2026. Denne særskilte høstperioden er ikke oppgitt på sjøbadets nåværende prisside; bekreft faktisk tilgang med operatøren."]
};
const exactSection=s=>s.id==="no-nordnes-sjobad"&&s.name==="Nordnes sjøbad"&&s.website==="https://nordnessjobad.no/"&&s.address==="Nordnesparken 30, 5005 Bergen"&&s.environment==="outdoor"&&!s.reservationOnly&&!s.nonPublicAccess;
const validDate=(x,r)=>Date.parse(x)>=Date.parse(r.checkedAt)&&Date.parse(x)<Date.parse(r.until);
function exactOld(r){return r?.sectionId==="no-nordnes-sjobad"&&r.url===nordnes2027TariffUrl&&r.nordnes2027Tariff===true;}
function ownerOffer(checkedAt){return {url:nordnesOwnerTariff131Url,checkedAt,...structuredClone(nordnesOwnerTariff131Review.offer)};}
function autumnOffer(checkedAt){return {url:nordnes2027TariffUrl,checkedAt,...structuredClone(nordnesAdoptedAutumnOffer)};}
export function isNordnesTariff131Split(section,adopted){
 if(!exactSection(section)||!exactOld(adopted)||section.admission?.length!==2)return false;
 const [owner,autumn]=section.admission;
 return validDate(owner.checkedAt,nordnesOwnerTariff131Review)&&validDate(autumn.checkedAt,adopted)&&same(owner,ownerOffer(owner.checkedAt))&&same(autumn,autumnOffer(autumn.checkedAt));
}
export function recordNordnesOwnerTariff131(section,review,source,adopted,rechecked=false){
 if(!exactSection(section)||!same(review,nordnesOwnerTariff131Review)||!exactOld(adopted)||source.url!==review.url||!validDate(source.checkedAt,review))return false;
 if(isNordnesTariff131Split(section,adopted)){
   const active=section.admission[0];
   if(!rechecked||!(Date.parse(source.checkedAt)>Date.parse(active.checkedAt)))return false;
   section.admission=[ownerOffer(source.checkedAt),section.admission[1]];return true;
 }
 if(section.admission?.length!==1)return false;
 const [active]=section.admission;
 if(!validDate(active.checkedAt,adopted)||Date.parse(active.checkedAt)>Date.parse(source.checkedAt)||
   !same(active,{...adopted.offer,url:adopted.url,checkedAt:active.checkedAt}))return false;
 section.admission=[ownerOffer(source.checkedAt),autumnOffer(active.checkedAt)];return true;
}
export function recordNordnesRetainedAutumn131(section,adopted,source,rechecked){
 if(!isNordnesTariff131Split(section,adopted)||!rechecked||source.url!==adopted.url||!validDate(source.checkedAt,adopted)||!(Date.parse(source.checkedAt)>Date.parse(section.admission[1].checkedAt)))return false;
 section.admission=[section.admission[0],autumnOffer(source.checkedAt)];return true;
}
export function supersededNordnesTariff131(section,entry,adopted){
 if(!isNordnesTariff131Split(section,adopted))return false;
 return [adopted.previous,...(adopted.previousAlternatives??[])].some(x=>x&&same(entry,x))||
   validDate(entry?.checkedAt,adopted)&&same(entry,{...adopted.offer,url:adopted.url,checkedAt:entry.checkedAt});
}
