import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="hotell-ostersund-cloud-spa",name="Cloud Spa – Hotell Östersund",operator="Hotell Östersund";
const site="https://www.hotellostersund.se/spa",faq="https://www.hotellostersund.se/information",directory="https://visitostersund.se/hotell-ostersund/";
const checkedAt="2027-01-01T18:27:00Z",validTo="2027-06-30";
// Reviewed ordinary public FAQ: the visible gym question was expanded, and its
// answer explicitly states no hotel-owned gym and an external STC arrangement.
// Keep only this normalized observation, not the rendered page, cookies or JS.
// The native HTTP page is a shell: it proves identity only, not the answer.
export const cloudGymObservation={url:faq,question:"Har ni gym?",absence:"Vi har inget eget gym på hotellet",partner:"STC",hotelGuestAccess:true,reception:true,checkedAt};
const digest="287f4b7c34ddbdae1aa0fcbd5889928303f7674e61142180f54b8e2fbd181624";
const guidance="Hotell Östersund uppger uttryckligen i sin FAQ att hotellet inte har ett eget gym. Hotellgäster kan i stället använda det externa samarbetspartnergymmet STC och dess pass; fråga receptionen vid ankomst. Tillträde för enbart dagspagäster, vilken STC-anläggning som omfattas och aktuella villkor är inte bekräftade.";
const links=[{title:"Hotell Östersunds FAQ om gym",url:faq},{title:"Hotell Östersund och Cloud Spa",url:directory}];
const title="Hotell Östersund | Spahotellet mitt i city";
export const cloudGymIdentityPages=[{url:faq,title},{url:directory,title:"Hotell Östersund | Visit Östersund",heading:"Hotell Östersund",evidence:["Vårt nytillskott Cloud spa är något du inte får missa vid ett besök hos oss.","Kontakt: Kyrkgatan 70, Östersund","Hemsida: www.hotellostersund.se"]}];
export function verifyCloudGymObservation(){
 const x=cloudGymObservation;
 return x.url===faq&&x.question==="Har ni gym?"&&x.absence==="Vi har inget eget gym på hotellet"&&x.partner==="STC"&&x.hotelGuestAccess===true&&x.reception===true&&x.checkedAt===checkedAt&&createHash("sha256").update(JSON.stringify(x)).digest("hex")===digest;
}
export function verifyCloudGymIdentity(html,p){
 if(p.url===faq){
  const $=load(html);
  if($("title").length!==1||$("title").text().trim()!==title||$("meta[property='og:site_name']").length!==1||$("meta[property='og:site_name']").attr("content")!==operator||$("meta[property='og:title']").length!==1||$("meta[property='og:title']").attr("content")!==title)return false;
  const canonical=$("link[rel=canonical]").map((_,x)=>$(x).attr("href")).get();
  if(canonical.length>1||canonical.some(x=>x!==faq))return false;
  // A changed rendered FAQ must be reviewed, not interpreted as the old answer.
  // The exact reviewed shell is the sole current identity-only configuration.
  return $("body > #root").length===1&&$("body > #root").children().length===0&&!$("body").text().trim();
 }
 const a=nordicPageFingerprint(html,p.url);
 return a.canonical===p.url&&a.title===p.title&&JSON.stringify(a.headings)===JSON.stringify([p.heading])&&p.evidence.every(v=>a.text.includes(v))&&!/Faciliteter:[^:]{0,300}\b(?:Gym|Fitnesscenter|Träningsgym)\b/iu.test(a.text);
}
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Kyrkgatan 70"&&s.environment==="mixed";
const owned=s=>fits(s)&&s.amenities?.gym?.source?.url===faq&&s.amenities.gym.guidance===guidance;
const independent=s=>fits(s)&&!owned(s)&&(typeof s.amenities?.gym?.available==="boolean"||Boolean(s.amenities?.gym?.source));
export async function collectCloudSpaGym(f,previous,stamp,fetchOfficial,trySource){
 const s=f?.sections?.[0],now=Date.parse(stamp);
 if(f?.id!==id||f.name!==name||f.operator!==operator||f.municipalityCode!=="2380"||f.sections?.length!==1||!fits(s)||!Number.isFinite(now)||!verifyCloudGymObservation())return f;
 const visit={...(s.visit??{notes:[],links:[]})},amenities={...s.amenities};
 const removeOwnNote=()=>{visit.notes=visit.notes.filter(n=>n!==guidance);visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));};
 if(independent(s)||independent(previous)){
  const current=independent(s)?s.amenities.gym:previous.amenities.gym;
  if(independent(s)&&!visit.notes.includes(guidance))return f;
  removeOwnNote();
  return {...f,sections:[{...s,amenities:{...amenities,gym:current},visit}]};
 }
 const old=[s,previous].find(x=>owned(x)&&x.amenities.gym.available===false&&x.amenities.gym.validTo===validTo&&x.amenities.gym.source.checkedAt===checkedAt);
 let verify=false;
 if(now>=Date.parse(checkedAt)&&stamp.slice(0,10)<=validTo){
  const checks=await Promise.all(cloudGymIdentityPages.map(p=>trySource(p.url,async()=>verifyCloudGymIdentity(await fetchOfficial(p.url),p))));
  // Transport failure may retain an already established finite observation;
  // explicit mismatch or expiry invalidates it. Never renew the timestamp.
  verify=checks.every(v=>v===true)||checks.every(v=>v!==false)&&Boolean(old);
 }
 if(verify){
  amenities.gym={available:false,source:{url:faq,checkedAt},validTo,guidance};
  visit.notes=[...new Set([...visit.notes,guidance])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(old||owned(s)||visit.notes.includes(guidance)){
  if(owned(s))amenities.gym={available:null};
  visit.notes=visit.notes.filter(n=>n!==guidance);
  visit.links=visit.links.filter(l=>!links.some(x=>x.title===l.title&&x.url===l.url));
 }else return f;
 return {...f,sections:[{...s,amenities,visit}]};
}
