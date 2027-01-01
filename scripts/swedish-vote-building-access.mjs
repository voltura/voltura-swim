import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// Valmyndigheten's completed 2026 election dataset is public open data.
// Keep only the reviewed physical row projection, not the nationwide CSV,
// district identifiers, election furnishings, voting facts or contacts.
// The current ordinary bath entry is independently rechecked every collection.
export const voteBuildingSource="https://data.val.se/filer/val2026/rostmottagning/vallokaler.csv";
const checkedAt="2027-01-01T15:47:19.384Z",validTo="2027-03-31";
const ruleList=[
 {id:"eksjo-simhall",name:"Eksjö simhall",operator:"Eksjö kommun",code:"0686",address:"Storegårdsgatan 3B",
  site:"https://eksjo.se/kultur-och-fritid/idrott-och-motion/simhall",
  observed:{code:"0686",venue:"Snäckans matsal",address:"Storegårdsgatan 3 B",parking:"Ja",wheelchair:"Ja",contrast:"Ja",entry:"Ingång till simhallen",physical:"",date:"2026-09-13"},
  digest:"8f05d57ae00847fcac1f5840b2759662a45a5832ab8b373c61b6ae6a7bac549d",rows:1,
  pages:[
   {url:"https://eksjo.se/kultur-och-fritid/idrott-och-motion/simhall",title:"Simhall - Eksjö kommun",headings:["Välkommen till Eksjö kommun","Simhall"],evidence:["Simhallen i Eksjö är en inomhusanläggning där allmänhet, skolor och föreningar erbjuds undervisning, avkoppling och träning i en trygg miljö.","Besök: Storegårdsgatan 3 B, Eksjö"]},
   {url:"https://eksjo.se/underwebbar/eksjo-kommunfastigheter/vara-fastigheter/vara-fastigheter",title:"Våra fastigheter - Eksjö kommun",headings:["Välkommen till Eksjö kommun","Våra fastigheter"],evidence:["Eksjö simhall är en inomhusanläggning för skolor, föreningar och allmänhet.","Centralköket ligger i direkt anslutning till simhallen och skolmatsalen Snäckan."]}
  ],
  guidance:"Eksjö kommun angav i Valmyndighetens tillgänglighetsunderlag för 13 september 2026 att Snäckans matsal nås via simhallens entré och att lokalen är tillgänglig för rullstolsanvändare. Kommunens aktuella bad- och fastighetsinformation bekräftar samma simhall och anknytningen till Snäckan. Uppgiften avser den gemensamma entrén, inte omklädning, bassäng, vatteninträde eller tillfälliga valanpassningar. Fråga personalen om aktuell tillgänglighet."},
 {id:"kockum-fritid-simhall",name:"Kockum Fritid simhall",operator:"Kockum Fritid",code:"1280",address:"Västra Varvsgatan 8",
  site:"https://kockumfritid.se/aktiviteter/simhall/",
  observed:{code:"1280",venue:"Kockum Fritid",address:"Västra Varvsgatan 8",parking:"Ja",wheelchair:"Ja",contrast:"Ja",entry:"",physical:"Parkeringsplats för rörelsehindrade finns i närheten av huvudentrén.",date:"2026-09-13"},
  digest:"407c969e788d1df1961437dedd077fa0422ec58b706256ee9bb57662c7a330dc",rows:3,
  pages:[
   {url:"https://kockumfritid.se/aktiviteter/simhall/",title:"Simhall - Kockumfritid",headings:["SIMHALL"],evidence:["Varje söndag kl 11 – 15 är ni välkomna med familjen för en rolig stund i vår simhall.","att köpa våra förmånliga värdekort till simhallen."]},
   {url:"https://kockumfritid.se/information/infor-ditt-besok/",title:"Inför ditt besök - Kockumfritid",headingPrefix:["Inför ditt besök"],evidence:["Om man har värdekort (klippkort) till simhallen har man förmodligen också ett giltigt förmånskort.","Köp annars enkelt ditt personliga Förmånskort i receptionen eller via vår webbokning."]},
   {url:"https://kockumfritid.se/aktiviteter/ishall/allman-skridskoakning/",title:"Allmän skridskoåkning - Kockumfritid",headings:["Allmän","skridskoåkning"],evidence:["Man betalar sitt inträde i receptionen (vid huvudentrén) före åkning."]},
   {url:"https://kockumfritid.se/ovrig-verksamhet/",title:"Övrig verksamhet - Kockumfritid",headings:["Övrig verksamhet"],evidence:["Intill receptionen har vi två ståsolarium. Ett för simhallsgäster och ett för övriga gäster."]}
  ],
  guidance:"Malmö stad angav i Valmyndighetens underlag för 13 september 2026 att Kockum Fritids lokal är tillgänglig för rullstolsanvändare och att reserverad parkering finns nära huvudentrén. Anläggningens aktuella besöksinformation knyter simhallen till receptionen vid huvudentrén. Uppgiften avser gemensam byggnadsentré och parkering; tillgänglig väg in i simhallen, omklädning och vatteninträde är inte verifierade. Fråga personalen före besök."}
];
export const voteBuildingRules=ruleList;
const byId=new Map(ruleList.map(r=>[r.id,r]));
const archiveTitle="Valmyndigheten – kommunens tillgänglighetsuppgift 13 september 2026";
export function verifyArchivedVoteBuilding(r){
 const x=r.observed;
 return x.code===r.code&&x.date==="2026-09-13"&&x.parking==="Ja"&&x.wheelchair==="Ja"&&
  (x.entry==="Ingång till simhallen"||x.physical==="Parkeringsplats för rörelsehindrade finns i närheten av huvudentrén.")&&
  createHash("sha256").update(JSON.stringify(x)).digest("hex")===r.digest;
}
export function verifyCurrentVoteBuilding(html,p){
 const a=nordicPageFingerprint(html,p.url),h=p.headings,prefix=p.headingPrefix;
 return a.canonical===p.url&&a.title===p.title&&(h?JSON.stringify(a.headings)===JSON.stringify(h):
  prefix?.every((v,i)=>a.headings[i]===v))&&p.evidence.every(v=>a.text.includes(v));
}
function fits(f,s,r){
 return f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.code&&f.sections?.length===1&&
  s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.site&&s.environment==="indoor";
}
const owned=(s,r)=>s?.id===r.id&&s.amenities?.accessible?.source?.url===voteBuildingSource&&s.amenities.accessible.guidance===r.guidance;
const independent=(s,r)=>s?.id===r.id&&s.amenities?.accessible&&!owned(s,r)&&
 (s.amenities.accessible.available===true||s.amenities.accessible.available===false||s.amenities.accessible.source);
const source={url:voteBuildingSource,checkedAt};
export async function collectVoteBuildingAccess(f,previous,stamp,fetchOfficial,trySource){
 const r=byId.get(f?.id),s=f?.sections?.[0],now=Date.parse(stamp);
 if(!r||!fits(f,s,r)||!Number.isFinite(now)||!verifyArchivedVoteBuilding(r)||independent(s,r)||independent(previous,r))return f;
 const visit={...(s.visit??{notes:[],links:[]})},amenities={...s.amenities},old=[s,previous].find(x=>owned(x,r));
 let verify=false;
 if(now>=Date.parse(checkedAt)&&stamp.slice(0,10)<=validTo){
  const checks=await Promise.all(r.pages.map(p=>trySource(p.url,async()=>verifyCurrentVoteBuilding(await fetchOfficial(p.url),p))));
  // A transient source absence cannot turn historic proof into current new proof.
  // Retain only the exact existing bounded attestation, never refresh its timestamp.
  verify=checks.every(v=>v===true)||checks.every(v=>v!==false)&&Boolean(old);
 }
 const links=[{title:archiveTitle,url:voteBuildingSource},{title:"Aktuell information om simhallen",url:r.pages[0].url},...r.pages.slice(1).map(p=>({title:"Aktuell byggnads- och besöksinformation",url:p.url}))];
 if(verify){
  amenities.accessible={available:true,source,validTo,guidance:r.guidance};
  visit.notes=[...new Set([...visit.notes,r.guidance])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(old){
  if(owned(s,r))delete amenities.accessible;
  visit.notes=visit.notes.filter(n=>n!==r.guidance);
  visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));
 }else return f;
 return {...f,sections:[{...s,amenities,visit}]};
}
