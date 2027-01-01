import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const id="season-spa-ekero",name="Season Spa på Season Hotel",site="https://seasonhotel.se/spa";
const packageUrl="https://seasonhotel.se/en/spa",partner="https://www.malarotraningsverk.se/Kontakt",directory="https://jungfrusund.se/omradet/foretag/";
const oldNote="Season Spa anger gym i Spacation-paketet med övernattning. Gymtillträde vid enbart dagspa är inte bekräftat.";
const note="Gymtillträdet i Season Hotels Spacation-paket med övernattning avser det separata Mälarö Träningsverk på Riggvägen 1. Hotellet ligger på Ankarslingan 2. Enligt gymmet behöver Season-hotellgäster en underskriven kupong från hotellet och får träna under gymreceptionens öppettider. Gym i själva hotellet eller gymtillträde vid enbart dagspa är inte bekräftat.";
const links=[
 {title:"Season Spas Spacation-paket",url:packageUrl},
 {title:"Mälarö Träningsverks villkor för Season-hotellgäster",url:partner},
 {title:"Jungfrusunds separata verksamheter",url:directory}
];
export const seasonPartnerGymPages=[
 {url:packageUrl,canonical:packageUrl,title:"Spa nära Stockholm – dagspa på Ekerö | Season Spa",h1:"Season Spa",
  evidence:["Season Spa is located at Season Hotel, Ankarslingan 2, 178 51 Ekerö, in Jungfrusunds Marina"]},
 {url:partner,canonical:"https://www.malarotraningsverk.se/Kontaktm",title:"Mälarö Träningsverk",h1:"kontakta oss",
  evidence:["Hotellgäst Season: Välkommen att träna här under receptionens öppettider. Medtag underskriven kupong från hotellet för att komma in.","Mälarö Träningsverk Riggvägen 1 178 51 Ekerö"]},
 {url:directory,canonical:directory,title:"Företag - Jungfrusund",h1:"Företag",
  evidence:["Mälarö Träningsverk Träningsanläggning, gym, crossfit.","Season Hotel Hotell & Restaurang"]}
];
export function verifySeasonPartnerPage(html,p){
 const a=nordicPageFingerprint(html,p.url);
 if(a.title!==p.title||a.canonical!==p.canonical||a.headings.length!==1||a.headings[0]!==p.h1||!p.evidence.every(v=>a.text.includes(v)))return false;
 if(p.url!==packageUrl)return true;
 const $=load(html);
 $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
 $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(n).attr("style"))).remove();
 const card=$("#spacation");
 const h=card.find("h2,h3").map((_,n)=>$(n).text().trim()).get();
 const rows=card.find(".sp-inclusions li").map((_,n)=>$(n).text().trim()).get();
 return card.length===1&&h.length===1&&h[0]==="Spacation.More spa. More Season."&&
  ["Spa access throughout your stay*","Overnight stay","Gym access"].every(v=>rows.includes(v));
}
const fits=s=>s?.id===id&&s.name===name&&s.website===site&&s.address==="Ankarslingan 2"&&s.environment==="mixed";
const owned=v=>v?.available===true&&v.source?.url===packageUrl;
const independent=v=>typeof v?.available==="boolean"&&v.source?.url&&v.source.url!==packageUrl&&Number.isFinite(Date.parse(v.source.checkedAt));
export async function collectSeasonPartnerGym(f,previous,stamp,fetchOfficial,trySource){
 const s=f?.sections?.[0];
 if(f?.id!==id||f.name!==name||f.operator!=="Season Hotel"||f.municipalityCode!=="0125"||f.sections.length!==1||!fits(s))return f;
 const prior=fits(previous)?previous:undefined,current=s.amenities?.gym,old=prior?.amenities?.gym;
 const checks=await Promise.all(seasonPartnerGymPages.map(p=>trySource(p.url,async()=>verifySeasonPartnerPage(await fetchOfficial(p.url),p))));
 const confirmed=checks.every(v=>v===true);
 const visit={...(s.visit??{notes:[],links:[]})};
 // The old package never located a gym in the spa. Remove only its exact
 // affirmative, not separately verified building evidence or an explicit negative.
 const amenities={...s.amenities};
 if(confirmed&&owned(current))amenities.gym=independent(old)?old:{available:null};
 else if(current?.available==null&&independent(old))amenities.gym=old;
 const retain=prior?.visit?.notes.includes(note)&&prior.visit.links.some(l=>l.url===partner)&&checks.every(v=>v!==false);
 if(confirmed||retain){
  visit.notes=[...new Set([...visit.notes.filter(n=>n!==oldNote),note])];
  for(const l of links)if(!visit.links.some(x=>x.url===l.url))visit.links=[...visit.links,l];
 }else if(checks[0]===true||prior?.visit?.notes.includes(oldNote)){
  visit.notes=[...new Set([...visit.notes.filter(n=>n!==note),oldNote])];
  if(!visit.links.some(x=>x.url===packageUrl))visit.links=[...visit.links,links[0]];
  visit.links=visit.links.filter(l=>!links.slice(1).some(x=>x.title===l.title&&x.url===l.url));
 }
 // Never revive the old affirmative on a failed optional source.
 const sources=confirmed&&(!s.sources?.visit||s.sources.visit.url===packageUrl||s.sources.visit.url===partner)?
  {...s.sources,visit:{url:partner,checkedAt:stamp}}:s.sources;
 return {...f,sections:[{...s,amenities,visit,...(sources?{sources}:{})}]};
}
